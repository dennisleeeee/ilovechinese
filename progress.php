<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_THROW_ON_ERROR);
    exit;
}

function progress(PDO $db, int $pair): array
{
    $weeks = $db->prepare("SELECT week FROM progress_events AS e WHERE pair_id = ? AND kind = 'week'
        AND value = 1 AND id = (SELECT MAX(id) FROM progress_events WHERE pair_id = e.pair_id
        AND kind = 'week' AND week = e.week) ORDER BY week");
    $weeks->execute([$pair]);
    $quizzes = $db->prepare("SELECT value AS score, created_at AS date FROM progress_events
        WHERE pair_id = ? AND kind = 'quiz' ORDER BY id DESC LIMIT 10");
    $quizzes->execute([$pair]);
    $activity = $db->prepare('SELECT created_at FROM progress_events WHERE pair_id = ? ORDER BY id DESC LIMIT 1');
    $activity->execute([$pair]);

    return [
        'weeks' => array_map('intval', $weeks->fetchAll(PDO::FETCH_COLUMN)),
        'quizzes' => $quizzes->fetchAll(PDO::FETCH_ASSOC),
        'lastActivity' => $activity->fetchColumn() ?: null,
    ];
}

$method = $_SERVER['REQUEST_METHOD'];
if ($method !== 'GET' && $method !== 'POST') {
    header('Allow: GET, POST');
    respond(405, ['error' => 'This request method is unsupported.']);
}

$body = null;
if ($method === 'POST') {
    if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
        respond(415, ['error' => 'Send JSON for progress updates.']);
    }
    $raw = file_get_contents('php://input', false, null, 0, 4097);
    if ($raw === false || strlen($raw) > 4096) {
        respond(413, ['error' => 'The progress update was too large.']);
    }
    $body = json_decode($raw, true);
    if (!is_array($body)) {
        respond(400, ['error' => 'The progress update was invalid.']);
    }
}

$create = $method === 'POST' && ($body['type'] ?? null) === 'create';
$authorization = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
if (!$create && !preg_match('/\ABearer ([a-f0-9]{64})\z/', $authorization, $match)) {
    respond(401, ['error' => 'Open a valid progress link first.']);
}

try {
    $filename = getenv('ILOVECHINESE_PROGRESS_DB');
    if (!$filename) {
        $directory = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'ilovechinese-' . substr(hash('sha256', __DIR__), 0, 16);
        if (!is_dir($directory) && !@mkdir($directory, 0700) && !is_dir($directory)) {
            throw new RuntimeException('Unable to create the progress directory.');
        }
        $filename = $directory . DIRECTORY_SEPARATOR . 'progress.sqlite';
    }
    $db = new PDO('sqlite:' . $filename, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $db->exec('PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;');
    $db->exec('CREATE TABLE IF NOT EXISTS progress_pairs (
        id INTEGER PRIMARY KEY,
        viewer_hash TEXT UNIQUE NOT NULL,
        learner_hash TEXT UNIQUE NOT NULL
    );
    CREATE TABLE IF NOT EXISTS progress_events (
        id INTEGER PRIMARY KEY,
        pair_id INTEGER NOT NULL REFERENCES progress_pairs(id),
        event_key TEXT NOT NULL,
        kind TEXT NOT NULL,
        week INTEGER,
        value INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE (pair_id, event_key)
    );
    CREATE INDEX IF NOT EXISTS progress_events_lookup ON progress_events (pair_id, kind, week, id);');

    if ($create) {
        $viewer = bin2hex(random_bytes(32));
        $learner = bin2hex(random_bytes(32));
        $insert = $db->prepare('INSERT INTO progress_pairs (viewer_hash, learner_hash) VALUES (?, ?)');
        $insert->execute([hash('sha256', $viewer), hash('sha256', $learner)]);
        respond(201, ['viewer' => $viewer, 'learner' => $learner]);
    }

    $hash = hash('sha256', $match[1]);
    $lookup = $db->prepare('SELECT id, learner_hash FROM progress_pairs WHERE viewer_hash = ? OR learner_hash = ?');
    $lookup->execute([$hash, $hash]);
    $pair = $lookup->fetch(PDO::FETCH_ASSOC);
    if (!$pair) {
        respond(404, ['error' => 'This progress link could not be found.']);
    }
    $isLearner = hash_equals($pair['learner_hash'], $hash);
    $role = $isLearner ? 'learner' : 'viewer';
    $pairId = (int) $pair['id'];

    if ($method === 'POST') {
        if (!$isLearner) {
            respond(403, ['error' => 'The dashboard link has read access only.']);
        }
        $kind = $body['type'] ?? null;
        $key = $body['key'] ?? null;
        $week = $body['week'] ?? null;
        $value = $body['value'] ?? null;
        $validWeek = $kind === 'week' && is_int($week) && $week >= 0 && $week < 8 && in_array($value, [0, 1], true);
        $validQuiz = $kind === 'quiz' && $week === null && is_int($value) && $value >= 0 && $value <= 5;
        if (!is_string($key) || !preg_match('/\A[a-f0-9]{32}\z/', $key) || (!$validWeek && !$validQuiz)) {
            respond(400, ['error' => 'The progress update was invalid.']);
        }
        $insert = $db->prepare('INSERT INTO progress_events (pair_id, event_key, kind, week, value, created_at)
            VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (pair_id, event_key) DO NOTHING');
        $insert->execute([$pairId, $key, $kind, $week, $value, gmdate('Y-m-d\TH:i:s\Z')]);
    }

    $db->beginTransaction();
    $snapshot = progress($db, $pairId);
    $db->commit();
    respond(200, ['role' => $role, ...$snapshot]);
} catch (Throwable $error) {
    error_log('ilovechinese progress: ' . $error->getMessage());
    respond(503, ['error' => 'Shared progress is temporarily unavailable.']);
}
