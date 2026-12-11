<?php
declare(strict_types=1);

/**
 * Receives the "Devenir partenaire" page's applications and writes each one to a plain .txt file,
 * as a stand-in until a real pipeline exists. See public/contact.php for the same pattern.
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

function partnershipField(array $payload, string $key, int $maxLength): string
{
    $value = $payload[$key] ?? '';
    if (!is_string($value)) {
        return '';
    }
    return mb_substr(trim($value), 0, $maxLength);
}

$lastName = partnershipField($payload, 'lastName', 100);
$firstName = partnershipField($payload, 'firstName', 100);
$email = partnershipField($payload, 'email', 200);
$phone = partnershipField($payload, 'phone', 50);
$companyName = partnershipField($payload, 'companyName', 150);
$registrationNumber = partnershipField($payload, 'registrationNumber', 50);
$country = partnershipField($payload, 'country', 100);
$postalAddress = partnershipField($payload, 'postalAddress', 300);
$companySize = partnershipField($payload, 'companySize', 50);
$sector = partnershipField($payload, 'sector', 100);
$presentation = partnershipField($payload, 'presentation', 5000);
$videoTool = partnershipField($payload, 'videoTool', 50);
$appointment = partnershipField($payload, 'appointment', 50);
$language = partnershipField($payload, 'language', 5);

$allowedLanguages = ['fr', 'en', 'es', 'de', 'it', 'pt', 'nl'];
if (!in_array($language, $allowedLanguages, true)) {
    $language = 'fr';
}

$requiredFields = [$lastName, $firstName, $email, $phone, $companyName, $registrationNumber, $country, $postalAddress, $companySize, $sector, $presentation, $videoTool, $appointment];
foreach ($requiredFields as $field) {
    if ($field === '') {
        http_response_code(400);
        echo json_encode(['error' => 'missing_fields']);
        exit;
    }
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['error' => 'invalid_email']);
    exit;
}

// The presentation must be at least 500 characters — re-checked here since the front-end's
// minLength is only a UX nicety, never a guarantee against a direct API call.
if (mb_strlen($presentation) < 500) {
    http_response_code(400);
    echo json_encode(['error' => 'presentation_too_short']);
    exit;
}

$partnershipDir = __DIR__ . '/partnership-submissions';
if (!is_dir($partnershipDir) && !mkdir($partnershipDir, 0755, true) && !is_dir($partnershipDir)) {
    http_response_code(500);
    echo json_encode(['error' => 'storage_unavailable']);
    exit;
}

$safeCompanyName = preg_replace('/[^A-Za-z0-9._-]/', '_', $companyName);
$datetime = date('Y-m-d_H-i-s');
$filePath = $partnershipDir . '/' . $safeCompanyName . '-' . $datetime . '.txt';

$lines = [
    'Date de réception : ' . date('d/m/Y H:i:s'),
    'Nom : ' . $lastName,
    'Prénom : ' . $firstName,
    'Email : ' . $email,
    'Téléphone : ' . $phone,
    'Société : ' . $companyName,
    "Numéro d'immatriculation : " . $registrationNumber,
    'Pays : ' . $country,
    'Adresse postale : ' . $postalAddress,
    'Taille de la structure : ' . $companySize,
    "Secteur d'activité : " . $sector,
    'Langue du visiteur : ' . $language,
    '',
    'Présentation :',
    $presentation,
    '',
    'Outil de téléconférence : ' . $videoTool,
    'Créneau demandé : ' . $appointment
];

file_put_contents($filePath, implode("\n", $lines) . "\n");

echo json_encode(['success' => true]);
