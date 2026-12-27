<?php
// GET  bookings.php              my bookings (client or coach). Optional: ?status=booked
// GET  bookings.php?id=5         one booking
// POST action=create  coach, date, time    hold a slot for 15 minutes
// POST action=cancel  id, reason           cancel (and refund)
require_once __DIR__ . "/booking_rules.php";

$user = me($db);
$userId = $user["AccountID"];
refreshBookings($db);

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    if (isset($_GET["id"])) {
        answer(200, publicBooking(myBooking($db, (int) $_GET["id"], $userId)));
    }
    // the lists show paid bookings, not the unfinished holds
    $status = $_GET["status"] ?? "";
    $rows = many($db, BOOKING_SELECT . " WHERE (b.ClientID = ? OR c.AccountID = ?)
        AND b.Status NOT IN ('pending', 'expired') AND (? = '' OR b.Status = ?)
        ORDER BY b.StartsAt", "iiss", $userId, $userId, $status, $status);
    answer(200, array_map("publicBooking", $rows));
}

onlyMethod("POST");
$action = field("action");

/* ---------- create a hold ---------- */
if ($action === "create") {
    $clientId = requireClient($db);
    $coach = findCoach($db, (int) field("coach"));
    $date = field("date");
    $time = field("time");
    $check = DateTime::createFromFormat("!Y-m-d H:i", "$date $time");
    if ($check === false || $check->format("Y-m-d H:i") !== "$date $time") fail(400, "Wrong date or time");

    // lock both accounts (smallest id first) so two requests cannot book at the same moment
    $ids = [$clientId, $coach["AccountID"]];
    sort($ids);
    $db->begin_transaction();
    foreach ($ids as $id) run($db, "SELECT AccountID FROM ACCOUNT WHERE AccountID = ? FOR UPDATE", "i", $id);

    // the same client confirms the same slot again: give back his hold
    $same = one($db, "SELECT BookingID FROM BOOKING WHERE ClientID = ? AND CoachID = ?
        AND StartsAt = ? AND Status = 'pending'", "iis", $clientId, $coach["CoachID"], "$date $time:00");
    if ($same !== null) {
        $db->commit();
        answer(200, publicBooking(myBooking($db, $same["BookingID"], $clientId)));
    }
    // one unpaid hold at a time
    run($db, "UPDATE BOOKING SET Status = 'expired' WHERE ClientID = ? AND Status = 'pending'", "i", $clientId);

    // the price, the length and the title come from the database, never from the page
    $slot = null;
    foreach (slotsForDay($db, $coach, $date) as $s) {
        if ($s["time"] === $time) $slot = $s;
    }
    if ($slot === null || !$slot["free"]) fail(409, "This slot is not free");

    $startsAt = "$date $time:00";
    $endsAt = date("Y-m-d H:i:s", strtotime($startsAt) + $slot["minutes"] * 60);
    $clash = one($db, "SELECT BookingID FROM BOOKING WHERE ClientID = ? AND Status NOT IN ('cancelled', 'expired')
        AND StartsAt < ? AND StartsAt + INTERVAL Minutes MINUTE > ?", "iss", $clientId, $endsAt, $startsAt);
    if ($clash !== null) fail(409, "You already have a session at this time");

    $hold = date("Y-m-d H:i:s", min(time() + HOLD_MINUTES * 60, strtotime($startsAt)));
    run($db, "INSERT INTO BOOKING (ClientID, CoachID, OfferID, Title, SessionDate, StartTime, Minutes, Price, HoldUntil)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", "iiisssids",
        $clientId, $coach["CoachID"], $slot["offerId"], $slot["title"], $date, "$time:00",
        $slot["minutes"], $slot["price"], $hold);
    $bookingId = $db->insert_id;
    $db->commit();
    answer(201, publicBooking(myBooking($db, $bookingId, $clientId)));
}

/* ---------- cancel ---------- */
if ($action === "cancel") {
    $id = (int) field("id");
    $reason = mb_substr(field("reason"), 0, 500);
    myBooking($db, $id, $userId);   // 404 if it is not mine

    $db->begin_transaction();
    run($db, "SELECT BookingID FROM BOOKING WHERE BookingID = ? FOR UPDATE", "i", $id);
    $b = myBooking($db, $id, $userId);
    $isClient = $b["ClientID"] === $userId;
    $start = strtotime($b["SessionDate"] . " " . $b["StartTime"]);

    if ($b["Status"] === "pending" && $isClient) {
        // nothing was paid: the hold just ends
        run($db, "UPDATE BOOKING SET Status = 'expired' WHERE BookingID = ?", "i", $id);
    } else {
        if ($b["Status"] !== "booked") fail(409, "This booking cannot be cancelled");
        if ($start <= time()) fail(409, "The session has already started");
        if ($isClient && $start < time() + CANCEL_HOURS * 3600) {
            fail(409, "You can cancel only 24 hours or more before the session");
        }
        run($db, "UPDATE BOOKING SET Status = 'cancelled', CancelledBy = ?, CancelledAt = NOW(),
            CancellationReason = ? WHERE BookingID = ?", "isi", $userId, $reason, $id);
        refund($db, $id);
        $other = $isClient ? $b["coachAccount"] : $b["ClientID"];
        $when = $b["SessionDate"] . " at " . substr($b["StartTime"], 0, 5);
        notify($db, $other, $id, "Session cancelled", "The session of $when was cancelled.");
    }
    $db->commit();
    answer(200, publicBooking(myBooking($db, $id, $userId)));
}

fail(400, "Unknown action");
