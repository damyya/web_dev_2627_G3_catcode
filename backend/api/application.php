<?php
// GET : the application of the signed-in coach (pending and approved pages)
require_once __DIR__ . "/db.php";
onlyMethod("GET");
$id = requireLogin();

$row = one($db, "SELECT a.FirstName AS first_name, c.Verification AS verification, p.Status AS status,
        p.SubmittedAt AS submitted_at, p.ReviewedAt AS reviewed_at, c.VerifiedAt AS verified_at
    FROM ACCOUNT a
    JOIN COACH c ON c.AccountID = a.AccountID
    JOIN COACH_APPLICATION p ON p.CoachID = c.CoachID
    WHERE a.AccountID = ? ORDER BY p.ApplicationID DESC LIMIT 1", "i", $id);
if ($row === null) fail(404, "No coach application");
if ($row["verification"] === "active") $row["status"] = "approved";
answer(200, $row);
