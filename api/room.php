<?php
// GET  room.php?id=5                  the session, my note, is the other person here?
// POST action=join | leave | end      attendance (end: coach only)
// POST action=note  body              my private note
require_once __DIR__ . "/booking_rules.php";

$user = me($db);
$userId = $user["AccountID"];
refreshBookings($db);

$id = (int) ($_SERVER["REQUEST_METHOD"] === "GET" ? ($_GET["id"] ?? 0) : field("id"));
$b = myBooking($db, $id, $userId);
$isCoach = $b["coachAccount"] === $userId;
$role = $isCoach ? "coach" : "client";
$otherId = $isCoach ? $b["ClientID"] : $b["coachAccount"];

$start = strtotime($b["SessionDate"] . " " . $b["StartTime"]);
$end = $start + $b["Minutes"] * 60;
$open = $b["Status"] === "booked" && time() >= $start - JOIN_BEFORE * 60 && time() < $end;

function isHere($db, $bookingId, $accountId) {
    return one($db, "SELECT AttendanceID FROM ATTENDANCE
        WHERE BookingID = ? AND AccountID = ? AND LeftAt IS NULL", "ii", $bookingId, $accountId) !== null;
}

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $note = one($db, "SELECT Body FROM SESSION_NOTE WHERE BookingID = ? AND AuthorRole = ?", "is", $id, $role);
    $data = [
        "booking" => publicBooking($b),
        "role" => $role,
        "open" => $open,
        "otherHere" => isHere($db, $id, $otherId),
        "secondsLeft" => max(0, $end - max(time(), $start)),
        "note" => $note["Body"] ?? ""
    ];
    if ($isCoach) {
        $fee = one($db, "SELECT FeePercent FROM BOOKING WHERE BookingID = ?", "i", $id);
        $data["coachGets"] = round($b["Total"] * (100 - $fee["FeePercent"]) / 100, 2);
    }
    answer(200, $data);
}

onlyMethod("POST");
$action = field("action");

if ($action === "join") {
    if (!$open) fail(409, "The room is not open. It opens " . JOIN_BEFORE . " minutes before the start.");
    $db->begin_transaction();
    run($db, "UPDATE SESSION_ROOM SET OpenedAt = COALESCE(OpenedAt, NOW()) WHERE BookingID = ?", "i", $id);
    if (!isHere($db, $id, $userId)) {
        run($db, "INSERT INTO ATTENDANCE (BookingID, AccountID) VALUES (?, ?)", "ii", $id, $userId);
    }
    $db->commit();
    answer(200, ["joined" => true]);
}

if ($action === "leave") {
    run($db, "UPDATE ATTENDANCE SET LeftAt = NOW()
        WHERE BookingID = ? AND AccountID = ? AND LeftAt IS NULL", "ii", $id, $userId);
    answer(200, ["joined" => false]);
}

if ($action === "end") {
    if (!$isCoach) fail(403, "Only the coach can end the session");
    $came = one($db, "SELECT COUNT(DISTINCT AccountID) AS n FROM ATTENDANCE WHERE BookingID = ?", "i", $id);
    $db->begin_transaction();
    if ($came["n"] === 2) {
        closeSession($db, $id);     // both came: completed now
    } else {
        // alone in the room: this is only leaving
        run($db, "UPDATE ATTENDANCE SET LeftAt = NOW()
            WHERE BookingID = ? AND AccountID = ? AND LeftAt IS NULL", "ii", $id, $userId);
    }
    $db->commit();
    answer(200, ["ended" => $came["n"] === 2]);
}

if ($action === "note") {
    $body = mb_substr(field("body"), 0, 5000);
    run($db, "INSERT INTO SESSION_NOTE (BookingID, AuthorRole, Body) VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE Body = VALUES(Body)", "iss", $id, $role, $body);
    answer(200, ["saved" => true]);
}

fail(400, "Unknown action");
