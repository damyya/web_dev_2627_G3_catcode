<?php
// GET availability.php?coach=2&week=2026-12-28   (public: no login needed)
require_once __DIR__ . "/booking_rules.php";

onlyMethod("GET");
refreshBookings($db);

$coach = findCoach($db, (int) ($_GET["coach"] ?? 0));

// the Monday of the asked week (this week when nothing is asked)
$asked = $_GET["week"] ?? date("Y-m-d");
$day = DateTime::createFromFormat("!Y-m-d", $asked);
if ($day === false || $day->format("Y-m-d") !== $asked) fail(400, "Wrong date");
$day->modify("-" . ($day->format("N") - 1) . " days");

$days = [];
for ($i = 0; $i < 7; $i++) {
    $date = $day->format("Y-m-d");
    $days[] = ["date" => $date, "slots" => slotsForDay($db, $coach, $date)];
    $day->modify("+1 day");
}

$rating = one($db, "SELECT COUNT(*) AS total, ROUND(AVG(r.Overall), 1) AS average
    FROM REVIEW r JOIN BOOKING b ON b.BookingID = r.BookingID
    WHERE b.CoachID = ? AND r.Published = 1", "i", $coach["CoachID"]);

answer(200, [
    "coach" => [
        "id" => $coach["CoachID"],
        "name" => $coach["name"],
        "specialty" => $coach["Specialty"],
        "rating" => $rating["average"] === null ? null : (float) $rating["average"],
        "reviews" => $rating["total"]
    ],
    "days" => $days
]);
