<?php
// POST {email, password, role} : start the session (login.html)
require_once __DIR__ . "/db.php";
onlyMethod("POST");

$body = json_decode(file_get_contents("php://input"), true) ?? [];
$email = strtolower(trim($body["email"] ?? ""));
$password = $body["password"] ?? "";

$account = one($db, "SELECT AccountID, PasswordHash, Role, Status FROM ACCOUNT WHERE Email = ?", "s", $email);
// One message for both cases: do not say which emails exist
if ($account === null || !password_verify($password, $account["PasswordHash"])) {
    fail(401, "Wrong email or password");
}
if ($account["Status"] !== "active") fail(403, "This account is not active");
if ($account["Role"] !== ($body["role"] ?? "")) fail(403, "Choose the correct account type");

signIn($account["AccountID"]);
answer(200, publicUser($db, $account["AccountID"]));
