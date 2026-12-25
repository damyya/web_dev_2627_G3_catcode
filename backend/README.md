# ELVA backend: accounts and authentication

## Run it (XAMPP)
1. Put the project folder in `htdocs/` and start Apache and MySQL.
2. In phpMyAdmin, import `sql/ELVA_Final.sql` (database `elva_team`).
3. Open `http://localhost/<project-folder>/html/signup.html` (never `file://`).

## API
| Method | File (backend/api/) | Page | Answers |
|---|---|---|---|
| POST | register.php | signup (athlete) | 201, 400, 409 |
| POST | apply-coach.php | signup (coach) | 201, 400, 409 |
| POST | login.php | login | 200, 401, 403 |
| POST | logout.php | any | 204 |
| GET | me.php | any | 200, 401 |
| POST | forgot-password.php | forgot-password | 200, 400 |
| GET, POST | profile.php | profile-settings | 200, 400, 401, 409 |
| GET | application.php | application pending / approved | 200, 401, 404 |

## Testing
- Reset password: the link is written in `backend/private/reset-links.txt` (there is no email server).
- Approve a coach (SQL tab): `UPDATE COACH SET Verification='active', VerifiedAt=NOW() WHERE CoachID=1;`
- `private/` holds national IDs: opening it in the browser must give "403 Forbidden".

## Not done
"Remember me", log-out button on the pages, CSRF protection and a limit on wrong passwords (Lecture 12).
