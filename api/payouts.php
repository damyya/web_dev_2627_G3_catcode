<?php
// GET  payouts.php               coach: my payouts. admin: all payouts
// POST action=send  id           admin: simulate the transfer to the coach
require_once __DIR__ . "/booking_rules.php";

$user = me($db);
if ($user["Role"] === "client") fail(403, "Not allowed");
refreshBookings($db);

$sql = "SELECT p.PayoutID AS id, p.BookingID AS bookingId, p.Amount AS amount, p.Status AS status,
        p.PayoutMethod AS method, p.PayoutLast4 AS last4, p.SentAt AS sentAt,
        b.SessionDate AS date, CONCAT(a.FirstName, ' ', a.LastName) AS coachName
    FROM PAYOUT p
    JOIN BOOKING b ON b.BookingID = p.BookingID
    JOIN COACH c ON c.CoachID = p.CoachID
    JOIN ACCOUNT a ON a.AccountID = c.AccountID";

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    if ($user["Role"] === "admin") answer(200, many($db, $sql . " ORDER BY p.RequestedAt DESC"));
    answer(200, many($db, $sql . " WHERE c.AccountID = ? ORDER BY p.RequestedAt DESC", "i", $user["AccountID"]));
}

onlyMethod("POST");
if ($user["Role"] !== "admin") fail(403, "Only an admin can send a payout");
if (field("action") !== "send") fail(400, "Unknown action");

$ref = "SIM-OUT-" . bin2hex(random_bytes(8));
$stmt = run($db, "UPDATE PAYOUT SET Status = 'sent', SentAt = NOW(), ProviderRef = ?
    WHERE PayoutID = ? AND Status <> 'sent'", "si", $ref, $id = (int) field("id"));
if ($stmt->affected_rows === 0) fail(409, "Payout not found or already sent");
answer(200, ["id" => $id, "status" => "sent"]);
