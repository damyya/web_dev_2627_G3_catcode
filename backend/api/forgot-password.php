<?php
// POST {email}                      : make a reset link
// POST {token, password, confirm}   : choose the new password
require_once __DIR__ . "/db.php";
require_once __DIR__ . "/checks.php";
onlyMethod("POST");
$body = json_decode(file_get_contents("php://input"), true) ?? [];
$token = $body["token"] ?? "";

if ($token === "") {
    $email = strtolower(trim($body["email"] ?? ""));
    checkEmail($email);
    $account = one($db, "SELECT AccountID FROM ACCOUNT WHERE Email = ? AND Status = 'active'", "s", $email);
    if ($account) {
        $token = bin2hex(random_bytes(32));
        $hash = hash("sha256", $token, true);
        run($db, "INSERT INTO PASSWORD_RESET (AccountID, Purpose, TokenHash, ExpiresAt)
            VALUES (?, 'password_reset', ?, NOW() + INTERVAL 30 MINUTE)", "is", $account["AccountID"], $hash);
        // No email server on XAMPP: the link is written in a private file instead
        $link = "http://localhost/" . basename(dirname(__DIR__, 2)) . "/html/forgot-password.html?token=$token";
        file_put_contents(__DIR__ . "/../private/reset-links.txt", "$email  $link\n", FILE_APPEND);
    }
    answer(200, ["message" => "If this account exists, a reset link has been sent."]);
}

$password = $body["password"] ?? "";
checkPassword($password, $body["confirm"] ?? "");
$hash = hash("sha256", $token, true);
$reset = one($db, "SELECT ResetID, AccountID FROM PASSWORD_RESET WHERE TokenHash = ?
    AND Purpose = 'password_reset' AND UsedAt IS NULL AND ExpiresAt > NOW()", "s", $hash);
if ($reset === null) fail(400, "This link is not valid any more");

$newHash = password_hash($password, PASSWORD_DEFAULT);
run($db, "UPDATE ACCOUNT SET PasswordHash = ?, PasswordChangedAt = NOW() WHERE AccountID = ?",
    "si", $newHash, $reset["AccountID"]);
// every open link of this account stops working
run($db, "UPDATE PASSWORD_RESET SET UsedAt = NOW() WHERE AccountID = ? AND UsedAt IS NULL",
    "i", $reset["AccountID"]);
answer(200, ["message" => "Your password has been updated."]);
