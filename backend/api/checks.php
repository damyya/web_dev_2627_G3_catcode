<?php
// Checks shared by the two sign-up forms and the settings page

function checkName($first, $last) {
    if ($first === "" || $last === "") fail(400, "Please enter your first and last name");
    if (strlen($first) > 127 || strlen($last) > 127) fail(400, "The name is too long");
}

function checkEmail($email) {
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail(400, "Please enter a valid email address");
}

function checkPhone($phone, $required) {
    if ($phone === "" && !$required) return;
    if (!preg_match('/^(\+213|0)[567][0-9]{8}$/', $phone)) fail(400, "Use an Algerian mobile number");
}

function checkPassword($password, $confirmation) {
    if (strlen($password) < 8) fail(400, "Your password must contain at least 8 characters");
    if ($password !== $confirmation) fail(400, "The passwords do not match");
}

function checkNumber($value, $min, $max, $label) {
    if (!is_numeric($value) || $value < $min || $value > $max) fail(400, "$label must be between $min and $max");
}

// Inserts the ACCOUNT row and returns its id (409 if the email is used)
function createAccount($db, $role) {
    $first = field("first_name");
    $last = field("last_name");
    $email = strtolower(field("email"));
    $phone = field("phone");
    $password = $_POST["password"] ?? "";
    checkName($first, $last);
    checkEmail($email);
    checkPhone($phone, $role === "coach");
    checkPassword($password, $_POST["password_confirm"] ?? "");

    if (one($db, "SELECT AccountID FROM ACCOUNT WHERE Email = ?", "s", $email)) {
        fail(409, "This email is already registered");
    }
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $phone = $phone === "" ? null : $phone;
    run($db, "INSERT INTO ACCOUNT (Role, Email, PasswordHash, FirstName, LastName, Phone, TermsAcceptedAt)
        VALUES (?, ?, ?, ?, ?, ?, NOW())", "ssssss", $role, $email, $hash, $first, $last, $phone);
    return $db->insert_id;
}
