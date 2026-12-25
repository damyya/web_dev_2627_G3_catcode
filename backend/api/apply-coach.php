<?php
// POST (form with files) : coach application (signup.html#coach)
require_once __DIR__ . "/db.php";
require_once __DIR__ . "/checks.php";
onlyMethod("POST");

// Check one uploaded file (Lecture 10): error, size, real type
function checkFile($name, $types, $maxMb, $label) {
    $file = $_FILES[$name] ?? null;
    if ($file === null || $file["error"] !== UPLOAD_ERR_OK) fail(400, "Missing or too large file: $label");
    if ($file["size"] > $maxMb * 1024 * 1024) fail(400, "$label is larger than $maxMb MB");
    $type = mime_content_type($file["tmp_name"]);
    if (!isset($types[$type])) fail(400, "Wrong file type: $label");
    $file["mime"] = $type;
    $file["newName"] = bin2hex(random_bytes(16)) . "." . $types[$type];
    return $file;
}

$docTypes = ["application/pdf" => "pdf", "image/jpeg" => "jpg", "image/png" => "png"];
$videoTypes = ["video/mp4" => "mp4", "video/quicktime" => "mov", "video/webm" => "webm"];

$specialty = field("specialty");
$years = field("experience_years");
$languages = field("languages");
$price = field("price_per_session");
$bio = field("bio");
$link = field("work_link");
$reference = field("reference");
$duration = field("video_duration");   // measured by the browser: the admin still watches the video

if ($specialty === "" || $languages === "" || $bio === "") fail(400, "Please complete your profile");
if (strlen($bio) > 500) fail(400, "The bio is too long");
checkNumber($years, 0, 60, "Experience");
checkNumber($price, 500, 100000, "Price");
checkNumber($duration, 30, 60, "Video length in seconds");
if (!filter_var($link, FILTER_VALIDATE_URL) || !preg_match('#^https?://#i', $link)) fail(400, "Invalid link");
if (!isset($_POST["confirm"])) fail(400, "Please confirm your documents");
$years = (int) $years;
$price = (int) $price;

$docs = [
    "certificate" => checkFile("certificate", $docTypes, 10, "Coaching certificate"),
    "id" => checkFile("national_id", $docTypes, 10, "National ID"),
    "video" => checkFile("intro_video", $videoTypes, 50, "Intro video"),
];
$folder = __DIR__ . "/../private/documents/";
$saved = [];

$db->begin_transaction();
try {
    $id = createAccount($db, "coach");
    run($db, "INSERT INTO COACH (AccountID, Specialty, ExperienceYears, Bio, WorkLink, Reference, PricePerSession)
        VALUES (?, ?, ?, ?, ?, ?, ?)", "isisssi", $id, $specialty, $years, $bio, $link, $reference, $price);
    $coachId = $db->insert_id;
    run($db, "INSERT INTO COACH_SETTING (CoachID) VALUES (?)", "i", $coachId);
    run($db, "INSERT INTO ACCOUNT_SETTINGS (AccountID) VALUES (?)", "i", $id);
    run($db, "INSERT INTO COACH_APPLICATION (CoachID, Specialty, ExperienceYears, Languages, PricePerSession,
            Bio, WorkLink, Reference, AuthenticityConfirmedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())",
        "isisisss", $coachId, $specialty, $years, $languages, $price, $bio, $link, $reference);
    $applicationId = $db->insert_id;

    foreach ($docs as $kind => $file) {
        $path = $folder . $file["newName"];
        if (!move_uploaded_file($file["tmp_name"], $path)) throw new Exception("move failed");
        $saved[] = $path;
        $title = ["certificate" => "Coaching certificate", "id" => "National ID", "video" => "Intro video"][$kind];
        $stored = "private/documents/" . $file["newName"];
        $seconds = $kind === "video" ? (float) $duration : null;
        run($db, "INSERT INTO COACH_DOCUMENT (ApplicationID, Kind, Title, FileName, FilePath, MimeType,
                SizeBytes, DurationSeconds) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            "isssssid", $applicationId, $kind, $title, $file["newName"], $stored, $file["mime"], $file["size"], $seconds);
    }
    $db->commit();
} catch (Exception $e) {
    $db->rollback();
    foreach ($saved as $path) unlink($path);
    fail(500, "The application could not be saved");
}

signIn($id);
answer(201, publicUser($db, $id));
