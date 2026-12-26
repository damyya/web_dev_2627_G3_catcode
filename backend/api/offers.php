<?php
// Coach offers (pages: coach-create-session and coach-sessions)
//   GET              : my offers            GET ?id=5 : one offer
//   POST   {...}     : create an offer      PUT ?id=5 {...} : change it (or {"published": true/false})
//   DELETE ?id=5     : delete it, or archive it if clients already booked it
// Only an approved coach can use this file.
require_once __DIR__ . "/coach-common.php";

$coachId = requireCoach($db);
$method = $_SERVER["REQUEST_METHOD"];
$id = (int) ($_GET["id"] ?? 0);
$body = json_decode(file_get_contents("php://input"), true) ?? [];

// The page uses "mon", "tue"... The database uses numbers (0 is Sunday).
const DAY_KEYS = [0 => "sun", 1 => "mon", 2 => "tue", 3 => "wed", 4 => "thu", 5 => "fri", 6 => "sat"];

// ------------------------------------------------------------ READ
// Returns the offers of this coach in the same shape as the page already uses
function loadOffers($db, $coachId, $id = 0) {
    $sql = "SELECT o.OfferID, o.Title, c.Name AS Kind, o.Level, o.Description, o.Minutes, o.Price, o.Published,
            (SELECT COUNT(*) FROM BOOKING b WHERE b.OfferID = o.OfferID AND b.Status IN ('pending','booked','completed')) AS Booked
        FROM OFFER o JOIN CATEGORY c ON c.CategoryID = o.CategoryID
        WHERE o.CoachID = ? AND o.ArchivedAt IS NULL";
    $types = "i";
    $values = [$coachId];
    if ($id > 0) {
        $sql .= " AND o.OfferID = ?";
        $types .= "i";
        $values[] = $id;
    }
    $sql .= " ORDER BY o.CreatedAt DESC";

    $list = [];
    foreach (rows($db, $sql, $types, ...$values) as $o) {
        $schedule = [];
        $slots = rows($db, "SELECT Weekday, TIME_FORMAT(StartTime, '%H:%i') AS T FROM OFFER_SLOT
            WHERE OfferID = ? ORDER BY Weekday, StartTime", "i", $o["OfferID"]);
        foreach ($slots as $s) $schedule[DAY_KEYS[$s["Weekday"]]][] = $s["T"];
        $list[] = [
            "id" => (int) $o["OfferID"], "title" => $o["Title"], "kind" => $o["Kind"], "level" => $o["Level"],
            "description" => $o["Description"], "minutes" => (int) $o["Minutes"], "price" => (int) $o["Price"],
            "schedule" => $schedule, "booked" => (int) $o["Booked"], "published" => (bool) $o["Published"]
        ];
    }
    return $list;
}

// ------------------------------------------------------------ CHECK THE FORM
// Returns the clean data, or stops with a 400 message
function checkOffer($db, $body) {
    $title = trim($body["title"] ?? "");
    $level = $body["level"] ?? "";
    $description = trim($body["description"] ?? "");
    $minutes = (int) ($body["minutes"] ?? 0);
    $price = $body["price"] ?? null;
    $schedule = $body["schedule"] ?? [];

    if (strlen($title) < 3 || strlen($title) > 60) fail(400, "The title must have 3 to 60 characters");
    if (!in_array($level, ["Beginner", "All levels", "Advanced"], true)) fail(400, "Choose a level");
    if (strlen($description) < 15 || strlen($description) > 400) fail(400, "The description must have 15 to 400 characters");
    if (!in_array($minutes, [30, 45, 60, 90], true)) fail(400, "The duration must be 30, 45, 60 or 90 minutes");
    if (!is_numeric($price) || $price != (int) $price || $price < 500 || $price > 100000) {
        fail(400, "The price must be a whole number between 500 and 100000 DA");
    }

    $category = one($db, "SELECT CategoryID FROM CATEGORY WHERE Name = ?", "s", $body["kind"] ?? "");
    if ($category === null) fail(400, "Choose a type");

    // Turn {"mon": ["18:00"], ...} into a list of [weekday number, minutes since midnight, "HH:MM"]
    $slots = [];
    $days = array_flip(DAY_KEYS);
    foreach ($schedule as $dayKey => $times) {
        if (!isset($days[$dayKey]) || !is_array($times)) fail(400, "Invalid schedule");
        foreach ($times as $t) {
            if (!preg_match('/^([01][0-9]|2[0-3]):[0-5][0-9]$/', $t)) fail(400, "Invalid time: $t");
            $slots[] = [$days[$dayKey], (int) substr($t, 0, 2) * 60 + (int) substr($t, 3, 2), $t];
        }
    }
    if (count($slots) === 0) fail(400, "Add at least one time in your weekly schedule");

    // Two times of the same day must be at least "minutes" apart
    usort($slots, fn($a, $b) => [$a[0], $a[1]] <=> [$b[0], $b[1]]);
    for ($i = 1; $i < count($slots); $i++) {
        if ($slots[$i][0] === $slots[$i - 1][0] && $slots[$i][1] - $slots[$i - 1][1] < $minutes) {
            fail(400, "Two times of the same day must be at least $minutes minutes apart");
        }
    }

    return ["title" => $title, "level" => $level, "description" => $description, "minutes" => $minutes,
        "price" => (int) $price, "categoryId" => $category["CategoryID"], "slots" => $slots];
}

// A coach cannot give two sessions at the same time, even in two different offers
function checkNoClash($db, $coachId, $offerId, $minutes, $slots) {
    $others = rows($db, "SELECT s.Weekday, HOUR(s.StartTime) * 60 + MINUTE(s.StartTime) AS Start, o.Title, o.Minutes
        FROM OFFER_SLOT s JOIN OFFER o ON o.OfferID = s.OfferID
        WHERE s.CoachID = ? AND o.ArchivedAt IS NULL AND s.OfferID <> ?", "ii", $coachId, $offerId);
    foreach ($slots as $new) {
        foreach ($others as $old) {
            if ((int) $old["Weekday"] !== $new[0]) continue;
            // overlap: old starts before the new one ends AND old ends after the new one starts
            if ($old["Start"] < $new[1] + $minutes && $old["Start"] + $old["Minutes"] > $new[1]) {
                fail(409, "At " . $new[2] . " you already have \"" . $old["Title"] . "\" on that day");
            }
        }
    }
}

function saveSlots($db, $coachId, $offerId, $slots) {
    foreach ($slots as $s) {
        run($db, "INSERT INTO OFFER_SLOT (CoachID, OfferID, Weekday, StartTime) VALUES (?, ?, ?, ?)",
            "iiis", $coachId, $offerId, $s[0], $s[2] . ":00");
    }
}

// An offer of ANOTHER coach must look like it does not exist
function requireMyOffer($db, $coachId, $id) {
    if ($id <= 0) fail(400, "Missing offer id");
    $offer = one($db, "SELECT OfferID FROM OFFER WHERE OfferID = ? AND CoachID = ? AND ArchivedAt IS NULL", "ii", $id, $coachId);
    if ($offer === null) fail(404, "Offer not found");
}

// ------------------------------------------------------------ ONE ACTION PER METHOD
if ($method === "GET") {
    if ($id > 0) {
        $list = loadOffers($db, $coachId, $id);
        if (count($list) === 0) fail(404, "Offer not found");
        answer(200, $list[0]);
    }
    answer(200, loadOffers($db, $coachId));
}

if ($method === "POST") {
    $d = checkOffer($db, $body);
    checkNoClash($db, $coachId, 0, $d["minutes"], $d["slots"]);
    $db->begin_transaction();
    try {
        run($db, "INSERT INTO OFFER (CoachID, Title, CategoryID, Level, Description, Minutes, Price, Published)
            VALUES (?, ?, ?, ?, ?, ?, ?, 1)", "isissii",
            $coachId, $d["title"], $d["categoryId"], $d["level"], $d["description"], $d["minutes"], $d["price"]);
        $newId = $db->insert_id;
        saveSlots($db, $coachId, $newId, $d["slots"]);
        $db->commit();
    } catch (mysqli_sql_exception $e) {
        $db->rollback();
        if ($e->getCode() === 1062) fail(409, "One of these times is already used in another session");
        fail(500, "The session could not be saved");
    }
    answer(201, loadOffers($db, $coachId, $newId)[0]);
}

if ($method === "PUT") {
    requireMyOffer($db, $coachId, $id);

    // Only the publish switch: {"published": true}
    if (array_keys($body) === ["published"]) {
        run($db, "UPDATE OFFER SET Published = ? WHERE OfferID = ?", "ii", $body["published"] ? 1 : 0, $id);
        answer(200, loadOffers($db, $coachId, $id)[0]);
    }

    $d = checkOffer($db, $body);
    checkNoClash($db, $coachId, $id, $d["minutes"], $d["slots"]);
    $db->begin_transaction();
    try {
        run($db, "UPDATE OFFER SET Title = ?, CategoryID = ?, Level = ?, Description = ?, Minutes = ?, Price = ?
            WHERE OfferID = ?", "sissiii",
            $d["title"], $d["categoryId"], $d["level"], $d["description"], $d["minutes"], $d["price"], $id);
        run($db, "DELETE FROM OFFER_SLOT WHERE OfferID = ?", "i", $id);   // the new schedule replaces the old one
        saveSlots($db, $coachId, $id, $d["slots"]);
        $db->commit();
    } catch (mysqli_sql_exception $e) {
        $db->rollback();
        if ($e->getCode() === 1062) fail(409, "One of these times is already used in another session");
        fail(500, "The changes could not be saved");
    }
    answer(200, loadOffers($db, $coachId, $id)[0]);
}

if ($method === "DELETE") {
    requireMyOffer($db, $coachId, $id);
    $used = one($db, "SELECT COUNT(*) AS n FROM BOOKING WHERE OfferID = ?", "i", $id);
    if ($used["n"] > 0) {
        // Clients booked it once: keep it for their history, but hide it and stop new bookings
        run($db, "UPDATE OFFER SET Published = 0, ArchivedAt = NOW() WHERE OfferID = ?", "i", $id);
        answer(200, ["archived" => true]);
    }
    run($db, "DELETE FROM OFFER_SLOT WHERE OfferID = ?", "i", $id);
    run($db, "DELETE FROM OFFER WHERE OfferID = ?", "i", $id);
    answer(200, ["archived" => false]);
}

fail(405, "Method not allowed");