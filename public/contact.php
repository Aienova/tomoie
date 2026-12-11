<?php
declare(strict_types=1);

/**
 * Receives the /contact page's form submissions and writes each one to a plain .txt file, as a
 * stand-in until a real email pipeline is built. Deployed as a static file alongside the Next.js
 * export (this whole site has no other server-side code) — see docs/tomoe-backend-contract.md for
 * the same "static export needs a small PHP endpoint" reasoning applied to Tomoe.
 */

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'method_not_allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$payload = json_decode($raw, true);

if (!is_array($payload)) {
    http_response_code(400);
    echo json_encode(['error' => 'invalid_json']);
    exit;
}

function contactField(array $payload, string $key, int $maxLength): string
{
    $value = $payload[$key] ?? '';
    if (!is_string($value)) {
        return '';
    }
    return mb_substr(trim($value), 0, $maxLength);
}

$lastName = contactField($payload, 'lastName', 100);
$firstName = contactField($payload, 'firstName', 100);
$email = contactField($payload, 'email', 200);
$phone = contactField($payload, 'phone', 50);
$sector = contactField($payload, 'sector', 100);
$subject = contactField($payload, 'subject', 100);
$message = contactField($payload, 'message', 5000);
$wantsVideoCall = !empty($payload['wantsVideoCall']);
$videoTool = $wantsVideoCall ? contactField($payload, 'videoTool', 50) : '';
$appointment = $wantsVideoCall ? contactField($payload, 'appointment', 50) : '';
$language = contactField($payload, 'language', 5);

$allowedLanguages = ['fr', 'en', 'es', 'de', 'it', 'pt', 'nl'];
if (!in_array($language, $allowedLanguages, true)) {
    $language = 'fr';
}

if ($lastName === '' || $firstName === '' || $email === '' || $phone === '' || $sector === '' || $subject === '' || $message === '') {
    http_response_code(400);
    echo json_encode(['error' => 'missing_fields']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['error' => 'invalid_email']);
    exit;
}

// Named "contact-submissions", not "contact" — a folder matching a page's own URL would collide
// with the RSC payload files Next.js's static export generates for that route.
$contactDir = __DIR__ . '/contact-submissions';
if (!is_dir($contactDir) && !mkdir($contactDir, 0755, true) && !is_dir($contactDir)) {
    http_response_code(500);
    echo json_encode(['error' => 'storage_unavailable']);
    exit;
}

// Keeps the email readable in the filename while stripping anything unsafe for a path (slashes, "..", etc.).
$safeEmail = preg_replace('/[^A-Za-z0-9._@-]/', '_', $email);
$datetime = date('Y-m-d_H-i-s');
$filePath = $contactDir . '/' . $safeEmail . '-' . $datetime . '.txt';

$lines = [
    'Date de réception : ' . date('d/m/Y H:i:s'),
    'Nom : ' . $lastName,
    'Prénom : ' . $firstName,
    'Email : ' . $email,
    'Téléphone : ' . $phone,
    "Secteur d'activité : " . $sector,
    'Sujet : ' . $subject,
    'Langue du visiteur : ' . $language,
    '',
    'Message :',
    $message,
    '',
    'Échange en visio souhaité : ' . ($wantsVideoCall ? 'Oui' : 'Non')
];

if ($wantsVideoCall) {
    $lines[] = 'Outil de téléconférence : ' . $videoTool;
    $lines[] = 'Créneau demandé : ' . $appointment;
}

file_put_contents($filePath, implode("\n", $lines) . "\n");

echo json_encode(['success' => true]);
