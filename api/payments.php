<?php
// POST booking, method (Edahabia | BNA | Visa), simulate (optional: "fail")
// SIMULATION: the card is checked by the page only. Card data is never sent here and never saved.
require_once __DIR__ . "/booking_rules.php";

onlyMethod("POST");
$clientId = requireClient($db);
refreshBookings($db);

$id = (int) field("booking");
$method = field("method");
if (!in_array($method, ["Edahabia", "BNA", "Visa"], true)) fail(400, "Unknown payment method");
myBooking($db, $id, $clientId);

$db->begin_transaction();
run($db, "SELECT BookingID FROM BOOKING WHERE BookingID = ? FOR UPDATE", "i", $id);
$b = myBooking($db, $id, $clientId);
if ($b["Status"] === "booked") fail(409, "This booking is already paid");
if ($b["Status"] !== "pending") fail(409, "Your 15 minutes are over. Please choose the slot again.");

$status = field("simulate") === "fail" ? "failed" : "paid";
$ref = "SIM-" . bin2hex(random_bytes(8));
$paidAt = $status === "paid" ? date("Y-m-d H:i:s") : null;

// one payment row per booking: a second try updates it
run($db, "INSERT INTO PAYMENT (BookingID, Amount, Method, ProviderRef, Status, PaidAt)
    VALUES (?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE Method = VALUES(Method), ProviderRef = VALUES(ProviderRef),
        Status = VALUES(Status), PaidAt = VALUES(PaidAt)",
    "isssss", $id, $b["Total"], $method, $ref, $status, $paidAt);

if ($status === "failed") {
    $db->commit();
    fail(402, "The payment was refused. Try again.");
}

run($db, "UPDATE BOOKING SET Status = 'booked', ConfirmedAt = NOW(), HoldUntil = NULL WHERE BookingID = ?", "i", $id);
run($db, "INSERT INTO SESSION_ROOM (BookingID, RoomKey) VALUES (?, ?)", "is", $id, bin2hex(random_bytes(32)));

// the client appears in the coach's client list
$link = one($db, "SELECT RelationshipID FROM COACH_CLIENT WHERE CoachID = ? AND ClientID = ?",
    "ii", $b["CoachID"], $clientId);
if ($link === null) {
    run($db, "INSERT INTO COACH_CLIENT (CoachID, ClientID, SinceDate) VALUES (?, ?, CURDATE())",
        "ii", $b["CoachID"], $clientId);
}

$when = $b["SessionDate"] . " at " . substr($b["StartTime"], 0, 5);
notify($db, $clientId, $id, "Booking confirmed", "Your session with " . $b["coachName"] . " on $when is confirmed.");
notify($db, $b["coachAccount"], $id, "New booking", $b["clientName"] . " booked $when.");
$db->commit();

answer(201, publicBooking(myBooking($db, $id, $clientId)));
