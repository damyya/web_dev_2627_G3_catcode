<?php
// GET : who is signed in?
require_once __DIR__ . "/db.php";
onlyMethod("GET");
answer(200, publicUser($db, requireLogin()));
