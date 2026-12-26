<?php
// Shared by all coach APIs: who is the logged-in coach?
require_once __DIR__ . "/db.php";

// Returns the CoachID of the logged-in, approved coach (or stops with an error)
function requireCoach($db) {
    $accountId = requireLogin();
    $coach = one($db, "SELECT CoachID, Verification FROM COACH WHERE AccountID = ?", "i", $accountId);
    if ($coach === null) fail(403, "Coaches only");
    if ($coach["Verification"] !== "active") fail(403, "Your application is not approved yet");
    return $coach["CoachID"];
}

// Many rows (db.php only has one() for a single row)
function rows($db, $sql, $types = "", ...$values) {
    return run($db, $sql, $types, ...$values)->get_result()->fetch_all(MYSQLI_ASSOC);
}