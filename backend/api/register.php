<?php
// POST : create an athlete account (signup.html#athlete)
require_once __DIR__ . "/db.php";
require_once __DIR__ . "/checks.php";
onlyMethod("POST");

$birth = field("birth_date");
$gender = field("gender");
$height = field("height_cm");
$weight = field("weight_kg");
$goal = field("goal");
$level = field("level") === "medium" ? "intermediate" : field("level");
$days = field("days_per_week");
$equipment = field("equipment");
$injuries = field("injuries");

$date = DateTime::createFromFormat("Y-m-d", $birth);
if (!$date || $date->format("Y-m-d") !== $birth || $birth >= date("Y-m-d")) fail(400, "Invalid date of birth");
checkNumber($height, 100, 250, "Height");
checkNumber($weight, 30, 250, "Weight");
checkNumber($days, 1, 7, "Training days");
if (!in_array($gender, ["female", "male"])
    || !in_array($goal, ["lose_weight", "build_muscle", "stay_fit", "endurance"])
    || !in_array($level, ["beginner", "intermediate", "advanced"])
    || !in_array($equipment, ["home", "gym", "none"])) {
    fail(400, "Please complete every choice");
}
if (!isset($_POST["terms"])) fail(400, "You must accept the terms");

// Transaction: the three rows are saved together, or none of them
$db->begin_transaction();
try {
    $id = createAccount($db, "client");
    run($db, "INSERT INTO CLIENT_PROFILE (AccountID, BirthDate, Gender, HeightCm, WeightKg, Goal,
            FitnessLevel, TrainingDays, Equipment, Injuries) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        "issddssiss", $id, $birth, $gender, $height, $weight, $goal, $level, $days, $equipment, $injuries);
    run($db, "INSERT INTO ACCOUNT_SETTINGS (AccountID) VALUES (?)", "i", $id);
    $db->commit();
} catch (mysqli_sql_exception $e) {
    $db->rollback();
    fail(500, "The account could not be created");
}

signIn($id);
answer(201, publicUser($db, $id));
