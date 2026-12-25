<?php
// GET : read the settings    POST (form) : save them (profile-settings.html)
require_once __DIR__ . "/db.php";
require_once __DIR__ . "/checks.php";
$id = requireLogin();
$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    $row = one($db, "SELECT a.Role AS role, a.FirstName AS first_name, a.LastName AS last_name,
            a.Email AS email, a.Phone AS phone, p.HeightCm AS height_cm, p.WeightKg AS weight_kg, p.Goal AS goal,
            s.ProfilePhoto AS photo, s.Units AS units, s.Language AS language, s.NotifyWorkout AS n_workout,
            s.NotifyWater AS n_water, s.NotifyCoach AS n_coach, s.NotifyShop AS n_shop
        FROM ACCOUNT a
        LEFT JOIN CLIENT_PROFILE p ON p.AccountID = a.AccountID
        LEFT JOIN ACCOUNT_SETTINGS s ON s.AccountID = a.AccountID
        WHERE a.AccountID = ?", "i", $id);
    answer(200, $row);
}
if ($method !== "POST") fail(405, "Method not allowed");

$first = field("first_name");
$last = field("last_name");
$email = strtolower(field("email"));
$phone = field("phone");
checkName($first, $last);
checkEmail($email);
checkPhone($phone, false);
if (one($db, "SELECT AccountID FROM ACCOUNT WHERE Email = ? AND AccountID <> ?", "si", $email, $id)) {
    fail(409, "This email is already used by another account");
}
$height = field("height_cm") === "" ? null : field("height_cm");
$weight = field("weight_kg") === "" ? null : field("weight_kg");
if ($height !== null) checkNumber($height, 100, 250, "Height");
if ($weight !== null) checkNumber($weight, 30, 300, "Weight");
$goal = in_array(field("goal"), ["lose_weight", "build_muscle", "stay_fit", "endurance"]) ? field("goal") : null;
$units = field("units") === "imperial" ? "imperial" : "metric";
$language = in_array(field("language"), ["ar", "fr", "en"]) ? field("language") : "en";
$workout = isset($_POST["n_workout"]) ? 1 : 0;
$water = isset($_POST["n_water"]) ? 1 : 0;
$coach = isset($_POST["n_coach"]) ? 1 : 0;
$shop = isset($_POST["n_shop"]) ? 1 : 0;

// Password: only if a new one is typed, and the current one is correct
$newHash = null;
$newPassword = $_POST["password_new"] ?? "";
if ($newPassword !== "") {
    $account = one($db, "SELECT PasswordHash FROM ACCOUNT WHERE AccountID = ?", "i", $id);
    if (!password_verify($_POST["password_old"] ?? "", $account["PasswordHash"])) fail(400, "Current password is wrong");
    checkPassword($newPassword, $newPassword);
    $newHash = password_hash($newPassword, PASSWORD_DEFAULT);
}

// Photo (optional)
$photo = one($db, "SELECT ProfilePhoto FROM ACCOUNT_SETTINGS WHERE AccountID = ?", "i", $id)["ProfilePhoto"] ?? null;
$oldPhoto = $photo;
$file = $_FILES["photo"] ?? null;
if ($file && $file["error"] !== UPLOAD_ERR_NO_FILE) {
    $types = ["image/jpeg" => "jpg", "image/png" => "png", "image/webp" => "webp"];
    if ($file["error"] !== UPLOAD_ERR_OK || $file["size"] > 5 * 1024 * 1024) fail(400, "The photo is larger than 5 MB");
    $type = mime_content_type($file["tmp_name"]);
    if (!isset($types[$type])) fail(400, "Only JPG, PNG or WEBP");
    $photo = "uploads/photos/" . bin2hex(random_bytes(8)) . "." . $types[$type];
    if (!move_uploaded_file($file["tmp_name"], __DIR__ . "/../" . $photo)) fail(500, "Cannot save the photo");
} elseif (field("remove_photo") === "1") {
    $photo = null;
}

run($db, "UPDATE ACCOUNT SET FirstName = ?, LastName = ?, Email = ?, Phone = NULLIF(?, '') WHERE AccountID = ?",
    "ssssi", $first, $last, $email, $phone, $id);
if ($newHash !== null) {
    run($db, "UPDATE ACCOUNT SET PasswordHash = ?, PasswordChangedAt = NOW() WHERE AccountID = ?", "si", $newHash, $id);
}
// Only athletes have a CLIENT_PROFILE row: for a coach this changes nothing
run($db, "UPDATE CLIENT_PROFILE SET HeightCm = ?, WeightKg = ?, Goal = ? WHERE AccountID = ?",
    "ddsi", $height, $weight, $goal, $id);
run($db, "INSERT INTO ACCOUNT_SETTINGS (AccountID, ProfilePhoto, Units, Language, NotifyWorkout, NotifyWater,
        NotifyCoach, NotifyShop) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE ProfilePhoto = VALUES(ProfilePhoto), Units = VALUES(Units), Language = VALUES(Language),
        NotifyWorkout = VALUES(NotifyWorkout), NotifyWater = VALUES(NotifyWater),
        NotifyCoach = VALUES(NotifyCoach), NotifyShop = VALUES(NotifyShop)",
    "isssiiii", $id, $photo, $units, $language, $workout, $water, $coach, $shop);
if ($oldPhoto && $oldPhoto !== $photo && is_file(__DIR__ . "/../" . $oldPhoto)) unlink(__DIR__ . "/../" . $oldPhoto);

answer(200, ["photo" => $photo, "user" => publicUser($db, $id)]);
