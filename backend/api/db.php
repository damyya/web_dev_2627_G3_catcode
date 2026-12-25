<?php
// Shared by every file of api/ (Lecture 10)
header("Content-Type: application/json");
session_start();

function answer($status, $data = null) {
    http_response_code($status);
    if ($data !== null) echo json_encode($data);
    exit;
}

function fail($status, $message) {
    answer($status, ["error" => $message]);
}

// Run a prepared statement. Every value goes in a ?, never inside the SQL.
function run($db, $sql, $types = "", ...$values) {
    $stmt = $db->prepare($sql);
    if ($types !== "") $stmt->bind_param($types, ...$values);
    $stmt->execute();
    return $stmt;
}

// One row, or null
function one($db, $sql, $types = "", ...$values) {
    return run($db, $sql, $types, ...$values)->get_result()->fetch_assoc();
}

// A text field of the form
function field($name) {
    return trim($_POST[$name] ?? "");
}

function onlyMethod($method) {
    if ($_SERVER["REQUEST_METHOD"] !== $method) fail(405, "Method not allowed");
}

function requireLogin() {
    if (!isset($_SESSION["user_id"])) fail(401, "Please log in first");
    return $_SESSION["user_id"];
}

// The public data of one account (never the password hash)
function publicUser($db, $id) {
    $u = one($db, "SELECT a.AccountID AS id, CONCAT(a.FirstName, ' ', a.LastName) AS name,
            a.Email AS email, a.Username AS username, a.Role AS role, a.Phone AS phone,
            p.Goal AS goal, c.Verification AS verification
        FROM ACCOUNT a
        LEFT JOIN CLIENT_PROFILE p ON p.AccountID = a.AccountID
        LEFT JOIN COACH c ON c.AccountID = a.AccountID
        WHERE a.AccountID = ?", "i", $id);
    $u["status"] = ($u["role"] === "coach" && $u["verification"] !== "active") ? "pending" : "approved";
    unset($u["verification"]);
    return $u;
}

function signIn($id) {
    session_regenerate_id(true);
    $_SESSION["user_id"] = $id;
}

try {
    $db = new mysqli("localhost", "root", "", "elva_team");
    $db->set_charset("utf8mb4");
} catch (mysqli_sql_exception $e) {
    fail(500, "Cannot connect to the database");
}
