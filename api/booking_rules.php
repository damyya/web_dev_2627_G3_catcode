<?php
// Member 4: rules shared by availability.php, bookings.php, payments.php, room.php, payouts.php
require_once __DIR__ . "/db.php";

const HOLD_MINUTES = 15;    // an unpaid booking keeps the slot for 15 minutes
const JOIN_BEFORE  = 10;    // the room opens 10 minutes before the start
const CANCEL_HOURS = 24;    // team rule: a client cancels at least 24 h before
const DEFAULT_TIMES = ["08:00", "09:30", "11:00", "12:30", "14:00", "15:30", "17:00", "18:30", "19:30"];

// PHP and MySQL must use the same clock (see the comments of the .sql file)
date_default_timezone_set("Africa/Algiers");
$db->query("SET time_zone = '+01:00'");

// Any unexpected error is still answered in JSON. A failed transaction is rolled back by itself.
set_exception_handler(function ($e) {
    if ($e instanceof mysqli_sql_exception && $e->getCode() === 1062) {
        fail(409, "This slot was just taken");
    }
    error_log($e);
    fail(500, "Server error");
});

// Several rows
function many($db, $sql, $types = "", ...$values) {
    return run($db, $sql, $types, ...$values)->get_result()->fetch_all(MYSQLI_ASSOC);
}

// The signed-in account
function me($db) {
    $id = requireLogin();
    $user = one($db, "SELECT AccountID, Role, Status FROM ACCOUNT WHERE AccountID = ?", "i", $id);
    if ($user === null || $user["Status"] !== "active") fail(403, "This account is not active");
    return $user;
}

function requireClient($db) {
    $user = me($db);
    $profile = one($db, "SELECT AccountID FROM CLIENT_PROFILE WHERE AccountID = ?", "i", $user["AccountID"]);
    if ($user["Role"] !== "client" || $profile === null) fail(403, "Only a client can book");
    return $user["AccountID"];
}

// A coach that clients can see, or a 404
function findCoach($db, $coachId) {
    $coach = one($db, "SELECT c.CoachID, c.AccountID, c.PricePerSession, c.DayOff,
            CONCAT(a.FirstName, ' ', a.LastName) AS name, c.Specialty, s.Paused
        FROM COACH c
        JOIN ACCOUNT a ON a.AccountID = c.AccountID
        LEFT JOIN COACH_SETTING s ON s.CoachID = c.CoachID
        WHERE c.CoachID = ? AND c.Verification = 'active' AND a.Status = 'active'", "i", $coachId);
    if ($coach === null) fail(404, "Coach not found");
    return $coach;
}

// Every slot of one coach on one day ("2026-12-28"), with free = true or false
function slotsForDay($db, $coach, $date) {
    $dayStart = strtotime("$date 00:00");
    $weekday = (int) date("w", $dayStart);   // 0 = Sunday, like the database
    if ($coach["Paused"] || $coach["DayOff"] === $weekday) return [];

    $coachId = $coach["CoachID"];
    $hasSchedule = one($db, "SELECT SlotID FROM OFFER_SLOT WHERE CoachID = ? LIMIT 1", "i", $coachId);
    if ($hasSchedule !== null) {
        $rows = many($db, "SELECT s.StartTime, s.OfferID, o.Title, o.Minutes, o.Price
            FROM OFFER_SLOT s
            LEFT JOIN OFFER o ON o.OfferID = s.OfferID
            WHERE s.CoachID = ? AND s.Weekday = ?
              AND (s.OfferID IS NULL OR (o.Published = 1 AND o.ArchivedAt IS NULL))
            ORDER BY s.StartTime", "ii", $coachId, $weekday);
    } else {
        // the coach did not make a weekly schedule yet: the usual times of the site
        $rows = [];
        foreach (DEFAULT_TIMES as $time) {
            $rows[] = ["StartTime" => $time, "OfferID" => null, "Title" => null, "Minutes" => null, "Price" => null];
        }
    }

    // what already uses the coach's time around this day
    $from = date("Y-m-d H:i:s", $dayStart);
    $to = date("Y-m-d H:i:s", $dayStart + 2 * 86400);
    $busy = many($db, "SELECT StartsAt AS s, StartsAt + INTERVAL Minutes MINUTE AS e FROM BOOKING
        WHERE CoachID = ? AND Status NOT IN ('cancelled', 'expired')
          AND StartsAt < ? AND StartsAt + INTERVAL Minutes MINUTE > ?", "iss", $coachId, $to, $from);
    $blocks = many($db, "SELECT StartsAt AS s, EndsAt AS e FROM AVAILABILITY_BLOCK
        WHERE CoachID = ? AND StartsAt < ? AND EndsAt > ?", "iss", $coachId, $to, $from);
    $taken = array_merge($busy, $blocks);

    $slots = [];
    foreach ($rows as $row) {
        $time = substr($row["StartTime"], 0, 5);
        $minutes = (int) ($row["Minutes"] ?? 60);
        $start = strtotime("$date $time");
        $end = $start + $minutes * 60;
        $free = $start > time() + 300;
        foreach ($taken as $t) {
            if (strtotime($t["s"]) < $end && strtotime($t["e"]) > $start) $free = false;
        }
        $slots[] = [
            "time" => $time,
            "minutes" => $minutes,
            "title" => $row["Title"] ?? "One-to-one coaching session",
            "price" => (float) ($row["Price"] ?? $coach["PricePerSession"]),
            "offerId" => $row["OfferID"],
            "free" => $free
        ];
    }
    return $slots;
}

function notify($db, $accountId, $bookingId, $title, $text, $type = "booking") {
    run($db, "INSERT INTO NOTIFICATION (AccountID, BookingID, Type, Title, Text) VALUES (?, ?, ?, ?, ?)",
        "iisss", $accountId, $bookingId, $type, $title, $text);
}

function refund($db, $bookingId) {
    run($db, "UPDATE PAYMENT SET Status = 'refunded', RefundedAt = NOW()
        WHERE BookingID = ? AND Status = 'paid'", "i", $bookingId);
}

// A session is over: completed (the coach is paid) or not held (the client is refunded).
// Call it inside a transaction.
function closeSession($db, $bookingId) {
    $b = one($db, "SELECT b.BookingID, b.CoachID, b.ClientID, b.Status, b.Total, b.FeePercent, c.AccountID AS coachAccount
        FROM BOOKING b JOIN COACH c ON c.CoachID = b.CoachID
        WHERE b.BookingID = ? FOR UPDATE", "i", $bookingId);
    if ($b === null || $b["Status"] !== "booked") return;

    // the coach came -> completed (even if the client did not). The coach did not come -> not held.
    $coachCame = one($db, "SELECT AttendanceID FROM ATTENDANCE WHERE BookingID = ? AND AccountID = ? LIMIT 1",
        "ii", $bookingId, $b["coachAccount"]);
    run($db, "UPDATE ATTENDANCE SET LeftAt = NOW() WHERE BookingID = ? AND LeftAt IS NULL", "i", $bookingId);
    run($db, "UPDATE SESSION_ROOM SET EndedAt = NOW()
        WHERE BookingID = ? AND OpenedAt IS NOT NULL AND EndedAt IS NULL", "i", $bookingId);

    if ($coachCame === null) {
        run($db, "UPDATE BOOKING SET Status = 'not_held' WHERE BookingID = ?", "i", $bookingId);
        refund($db, $bookingId);
        notify($db, $b["ClientID"], $bookingId, "Session not held", "Your coach did not join. You are refunded.");
        return;
    }

    run($db, "UPDATE BOOKING SET Status = 'completed' WHERE BookingID = ?", "i", $bookingId);
    $paid = one($db, "SELECT PaymentID FROM PAYMENT WHERE BookingID = ? AND Status = 'paid'", "i", $bookingId);
    if ($paid === null) return;

    $amount = round($b["Total"] * (100 - $b["FeePercent"]) / 100, 2);
    $set = one($db, "SELECT PayoutMethod, PayoutLast4 FROM COACH_SETTING WHERE CoachID = ?", "i", $b["CoachID"]);
    run($db, "INSERT INTO PAYOUT (BookingID, CoachID, Amount, PayoutMethod, PayoutLast4) VALUES (?, ?, ?, ?, ?)",
        "iidss", $bookingId, $b["CoachID"], $amount, $set["PayoutMethod"] ?? null, $set["PayoutLast4"] ?? null);
}

// No cron job in XAMPP: each request first brings the old bookings up to date
function refreshBookings($db) {
    run($db, "UPDATE BOOKING SET Status = 'expired' WHERE Status = 'pending' AND HoldUntil <= NOW()");
    $over = many($db, "SELECT BookingID FROM BOOKING
        WHERE Status = 'booked' AND StartsAt + INTERVAL Minutes MINUTE <= NOW()");
    foreach ($over as $row) {
        $db->begin_transaction();
        closeSession($db, $row["BookingID"]);
        $db->commit();
    }
}

// SELECT used for one booking and for the lists
const BOOKING_SELECT = "SELECT b.BookingID, b.ClientID, b.CoachID, b.Title, b.SessionDate, b.StartTime,
        b.Minutes, b.Price, b.Discount, b.Total, b.Status, b.HoldUntil, b.CancellationReason,
        c.AccountID AS coachAccount, c.Specialty,
        CONCAT(ca.FirstName, ' ', ca.LastName) AS coachName,
        CONCAT(cl.FirstName, ' ', cl.LastName) AS clientName,
        p.Status AS paymentStatus
    FROM BOOKING b
    JOIN COACH c ON c.CoachID = b.CoachID
    JOIN ACCOUNT ca ON ca.AccountID = c.AccountID
    JOIN ACCOUNT cl ON cl.AccountID = b.ClientID
    LEFT JOIN PAYMENT p ON p.BookingID = b.BookingID";

// A database row -> the JSON sent to the page
function publicBooking($b) {
    return [
        "id" => $b["BookingID"],
        "coachId" => $b["CoachID"],
        "coachName" => $b["coachName"],
        "specialty" => $b["Specialty"],
        "clientId" => $b["ClientID"],
        "clientName" => $b["clientName"],
        "title" => $b["Title"],
        "date" => $b["SessionDate"],
        "time" => substr($b["StartTime"], 0, 5),
        "minutes" => $b["Minutes"],
        "price" => (float) $b["Price"],
        "discount" => (float) $b["Discount"],
        "total" => (float) $b["Total"],
        "status" => $b["Status"],
        "paymentStatus" => $b["paymentStatus"],
        "holdUntil" => $b["HoldUntil"],
        "reason" => $b["CancellationReason"]
    ];
}

// The booking, only for its client or its coach (404 for anybody else)
function myBooking($db, $id, $accountId) {
    $b = one($db, BOOKING_SELECT . " WHERE b.BookingID = ?", "i", $id);
    if ($b === null || ($b["ClientID"] !== $accountId && $b["coachAccount"] !== $accountId)) {
        fail(404, "Booking not found");
    }
    return $b;
}
