<?php
// Coach settings (page: coach-settings): notification switches, "pause new bookings", payout details
//   GET          : my settings
//   PUT {...}    : change one or several of them, for example {"paused": true}
//                  or the payout details {"payoutMethod": "CCP", "payoutHolder": "...", "payoutNumber": "..."}
require_once __DIR__ . "/coach-common.php";

$coachId = requireCoach($db);

// name used by the page => column of COACH_SETTING.
// Only these names are accepted, so a user can never choose which column is changed.
const SWITCHES = [
    "notifyBooking" => "NotifyBooking",
    "notifyReminder" => "NotifyReminder",
    "notifyPayout" => "NotifyPayout",
    "notifyNews" => "NotifyNews",
    "paused" => "Paused"
];

// The settings of this coach (the row is created if an old account does not have one)
function loadSettings($db, $coachId) {
    $row = one($db, "SELECT * FROM COACH_SETTING WHERE CoachID = ?", "i", $coachId);
    if ($row === null) {
        run($db, "INSERT INTO COACH_SETTING (CoachID) VALUES (?)", "i", $coachId);
        $row = one($db, "SELECT * FROM COACH_SETTING WHERE CoachID = ?", "i", $coachId);
    }
    return [
        "notifyBooking" => (bool) $row["NotifyBooking"],
        "notifyReminder" => (bool) $row["NotifyReminder"],
        "notifyPayout" => (bool) $row["NotifyPayout"],
        "notifyNews" => (bool) $row["NotifyNews"],
        "paused" => (bool) $row["Paused"],
        "payoutMethod" => $row["PayoutMethod"],
        "payoutHolder" => $row["PayoutHolder"],
        "payoutLast4" => $row["PayoutLast4"]
    ];
}

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    answer(200, loadSettings($db, $coachId));
}

if ($_SERVER["REQUEST_METHOD"] === "PUT") {
    $body = json_decode(file_get_contents("php://input"), true) ?? [];
    $current = loadSettings($db, $coachId);

    $sets = [];        // pieces of the UPDATE, for example "Paused = ?"
    $types = "";       // "i" for a number, "s" for a text, one letter per ?
    $values = [];

    // 1. The switches: each one must be true or false
    foreach (SWITCHES as $name => $column) {
        if (!array_key_exists($name, $body)) continue;
        if (!is_bool($body[$name])) fail(400, "$name must be true or false");
        $sets[] = "$column = ?";
        $types .= "i";
        $values[] = $body[$name] ? 1 : 0;
    }

    // 2. The payout details: method, holder and last 4 digits are saved together
    if (array_key_exists("payoutMethod", $body)) {
        $payMethod = $body["payoutMethod"];
        $holder = trim($body["payoutHolder"] ?? "");
        $number = preg_replace('/\s+/', '', (string) ($body["payoutNumber"] ?? ""));

        if (!in_array($payMethod, ["CCP", "Baridi Mob"], true)) fail(400, "Choose a payment method");
        if (mb_strlen($holder) < 3 || mb_strlen($holder) > 255) fail(400, "Write the name of the account holder");

        if ($number === "") {
            // The coach only changes the holder or the method: keep the digits we already have
            if ($current["payoutLast4"] === null) fail(400, "Write the account number");
            $last4 = $current["payoutLast4"];
        } else {
            if (!ctype_digit($number)) fail(400, "The account number contains digits only");
            if ($payMethod === "CCP" && (strlen($number) < 10 || strlen($number) > 12)) fail(400, "A CCP number has 10 to 12 digits");
            if ($payMethod === "Baridi Mob" && strlen($number) !== 20) fail(400, "A Baridi Mob RIP has 20 digits");
            $last4 = substr($number, -4);          // the full number is never saved
        }
        array_push($sets, "PayoutMethod = ?", "PayoutHolder = ?", "PayoutLast4 = ?");
        $types .= "sss";
        array_push($values, $payMethod, $holder, $last4);
    }

    if (count($sets) === 0) fail(400, "Nothing to change");

    $types .= "i";
    $values[] = $coachId;
    run($db, "UPDATE COACH_SETTING SET " . implode(", ", $sets) . " WHERE CoachID = ?", $types, ...$values);
    answer(200, loadSettings($db, $coachId));
}

fail(405, "Method not allowed");