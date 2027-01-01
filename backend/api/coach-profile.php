<?php
// Coach profile (page: coach-profile)
//   GET : my profile (name, phone, email, specialty, years, languages, link, reference, bio)
//   PUT : change one card of the page. The keys you send choose the card:
//         {"bio": "..."}                                                      -> About you
//         {"specialty", "experienceYears", "languages", "workLink", "reference"} -> Coaching details
//         {"firstName", "lastName", "phone"}                                  -> Contact
require_once __DIR__ . "/coach-common.php";

$coachId = requireCoach($db);

// The same list as the page (SPECIALTIES in coach-profile.js)
const SPECIALTIES = ["Fitness and conditioning", "Strength training", "Yoga", "Pilates", "Running and cardio", "Boxing and martial arts", "Nutrition", "Other"];

// The profile of this coach, with the same names as the page uses
function loadProfile($db, $coachId) {
    // One row: the coach (COACH) together with his account (ACCOUNT)
    $p = one($db, "SELECT a.FirstName, a.LastName, a.Phone, a.Email,
            c.Specialty, c.ExperienceYears, c.Bio, c.WorkLink, c.Reference
        FROM COACH c JOIN ACCOUNT a ON a.AccountID = c.AccountID
        WHERE c.CoachID = ?", "i", $coachId);

    // Languages: one row each in COACH_LANGUAGE, shown as "Arabic, French"
    $names = rows($db, "SELECT LanguageName FROM COACH_LANGUAGE WHERE CoachID = ? ORDER BY LanguageName", "i", $coachId);
    $languages = implode(", ", array_column($names, "LanguageName"));

    // A coach who just signed up has his languages in the application only
    if ($languages === "") {
        $application = one($db, "SELECT Languages FROM COACH_APPLICATION WHERE CoachID = ?
            ORDER BY ApplicationID DESC LIMIT 1", "i", $coachId);
        $languages = $application["Languages"] ?? "";
    }

    return [
        "firstName" => $p["FirstName"],
        "lastName" => $p["LastName"],
        "phone" => $p["Phone"] ?? "",
        "email" => $p["Email"],
        "specialty" => $p["Specialty"],
        "experienceYears" => (int) $p["ExperienceYears"],
        "languages" => $languages,
        "workLink" => $p["WorkLink"],
        "reference" => $p["Reference"] ?? "",
        "bio" => $p["Bio"]
    ];
}

// "Arabic, French, arabic" -> ["Arabic", "French"] (no empty name, no double)
function splitLanguages($text) {
    $list = [];
    foreach (explode(",", $text) as $name) {
        $name = trim($name);
        if ($name === "") continue;
        if (mb_strlen($name) > 80) fail(400, "A language name is too long");
        $key = mb_strtolower($name);                // the lower-case key removes the doubles
        if (!isset($list[$key])) $list[$key] = $name;
    }
    return array_values($list);
}

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    answer(200, loadProfile($db, $coachId));
}

if ($_SERVER["REQUEST_METHOD"] === "PUT") {
    $body = json_decode(file_get_contents("php://input"), true) ?? [];
    $done = [];          // the changes to run, each one is a small function, run together at the end

    // ---- Card "About you"
    if (array_key_exists("bio", $body)) {
        $bio = trim($body["bio"]);
        if (mb_strlen($bio) < 20) fail(400, "Write at least 20 characters about yourself");
        if (mb_strlen($bio) > 500) fail(400, "The bio is limited to 500 characters");
        $done[] = function () use ($db, $coachId, $bio) {
            run($db, "UPDATE COACH SET Bio = ? WHERE CoachID = ?", "si", $bio, $coachId);
        };
    }

    // ---- Card "Coaching details"
    if (array_key_exists("specialty", $body)) {
        $specialty = $body["specialty"];
        $years = $body["experienceYears"] ?? null;
        $languages = splitLanguages((string) ($body["languages"] ?? ""));
        $link = trim($body["workLink"] ?? "");
        $reference = trim($body["reference"] ?? "");

        if (!in_array($specialty, SPECIALTIES, true)) fail(400, "Choose a specialty");
        if (!is_numeric($years) || $years != (int) $years || $years < 0 || $years > 60) {
            fail(400, "Years of experience: a whole number between 0 and 60");
        }
        if (count($languages) === 0) fail(400, "Write at least one language");
        if (!preg_match('#^https?://\S+\.\S+#i', $link) || !filter_var($link, FILTER_VALIDATE_URL)) {
            fail(400, "The link to your work must start with http:// or https://");
        }
        $years = (int) $years;
        $reference = $reference === "" ? null : $reference;

        $done[] = function () use ($db, $coachId, $specialty, $years, $link, $reference, $languages) {
            run($db, "UPDATE COACH SET Specialty = ?, ExperienceYears = ?, WorkLink = ?, Reference = ? WHERE CoachID = ?",
                "sissi", $specialty, $years, $link, $reference, $coachId);
            // The new list replaces the old one
            run($db, "DELETE FROM COACH_LANGUAGE WHERE CoachID = ?", "i", $coachId);
            foreach ($languages as $name) {
                run($db, "INSERT INTO COACH_LANGUAGE (CoachID, LanguageName) VALUES (?, ?)", "is", $coachId, $name);
            }
        };
    }

    // ---- Card "Contact": these three values are in ACCOUNT, not in COACH
    if (array_key_exists("firstName", $body)) {
        $first = trim($body["firstName"]);
        $last = trim($body["lastName"] ?? "");
        $phone = trim($body["phone"] ?? "");

        if (mb_strlen($first) < 2 || mb_strlen($last) < 2) fail(400, "First name and last name need at least 2 letters");
        if (mb_strlen($first) > 127 || mb_strlen($last) > 127) fail(400, "The name is too long");
        if (!preg_match('/^\+?[0-9]{9,13}$/', str_replace(" ", "", $phone))) {
            fail(400, "Phone: 9 to 13 digits, for example +213 555 12 34 56");
        }
        $done[] = function () use ($db, $coachId, $first, $last, $phone) {
            run($db, "UPDATE ACCOUNT a JOIN COACH c ON c.AccountID = a.AccountID
                SET a.FirstName = ?, a.LastName = ?, a.Phone = ? WHERE c.CoachID = ?",
                "sssi", $first, $last, $phone, $coachId);
        };
    }

    if (count($done) === 0) fail(400, "Nothing to change");

    // All the checks passed: save everything together, or nothing
    $db->begin_transaction();
    try {
        foreach ($done as $change) $change();
        $db->commit();
    } catch (mysqli_sql_exception $e) {
        $db->rollback();
        fail(500, "The profile could not be saved");
    }
    answer(200, loadProfile($db, $coachId));
}

fail(405, "Method not allowed");