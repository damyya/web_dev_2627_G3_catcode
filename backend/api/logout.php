<?php
require_once __DIR__ . "/db.php";
onlyMethod("POST");
$_SESSION = [];
session_destroy();
answer(204);
