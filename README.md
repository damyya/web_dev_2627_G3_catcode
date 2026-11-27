# ELVA — Lab 6 DOM and Events

## Folder structure
- `index.html`, `login.html`, `signup.html`, `profile-settings.html`, `rate-coach.html`, `report.html`: project pages.
- `css/style.css`: original stylesheet copied unchanged.
- `js/data.js`: one shared `siteData` object used by all pages.
- `js/auth.js`: shared account lookup and current-user helpers.
- `js/index.js`, `js/login.js`, `js/signup.js`, `js/profile-settings.js`, `js/rate-coach.js`, `js/report.js`: one JavaScript file per page.

## Shared data object (`js/data.js`)
| Key | Type | Meaning |
|---|---|---|
| `accounts` | array of objects | Three demo accounts; each has id, name, address, email, username, password, role and status. |
| `services` | array of objects | The six service cards shown on the home page. |
| `coachChecks` | array of objects | The four coach-verification points described on the About page. |
| `reviews` | array of objects | The three sample reviews shown on the home page. |
| `coachApplications` | array | Initial in-memory placeholder for applications (new applications are stored in browser storage). |
| `ratings` | array | Initial in-memory placeholder for ratings (new ratings are stored in browser storage). |
| `reports` | array | Initial in-memory placeholder for reports (new reports are stored in browser storage). |

Every list item has an `id`. Numeric fields such as experience and price are numbers.

## Demo accounts
Use one of these accounts on `login.html`:
- Athlete: `amira@example.com` / `ElvaDemo1` (also username `amira`)
- Athlete: `yacine@example.com` / `ElvaDemo2` (also username `yacine`)
- Coach: `nadia@example.com` / `CoachDemo1` (also username `nadia`)

Choose the matching account type (Athlete or Coach) on the login form.

## Page rules to test
- Login: a matching email/username, password and role opens `profile-settings.html`. A wrong password shows an error in the page, clears the password input and lets the user retry.
- Sign-up: duplicate email/username is refused; password must have at least 8 characters and both password fields must match.
- Coach application: certificate and national ID must be PDF/JPG/PNG (max 10 MB each); intro video must be MP4/MOV/WEBM (max 50 MB) and 30–60 seconds. Applications are pending approval.
- Profile settings: profile fields and preferences are saved in localStorage and reloaded in the browser.
- Rating: overall rating and recommendation are required; optional details and tags are saved locally.
- Report: category, email and message are required; optional screenshot must be PNG/JPG (max 5 MB).
- Home: review cards are created with `createElement`; each card receives a `data-id` attribute and accessible label, and a computed sample-review count is displayed.

## Concepts from Lab 6
`querySelector`, `querySelectorAll`, `textContent`, `setAttribute`, `classList`, `forEach`, `find`, `createElement`, `append`, `addEventListener`, `preventDefault`, `value`, `checked`, `files`, `localStorage`, and `window.location.href`.

## Important limitations
This is a client-side teaching simulation. Browser storage and JavaScript passwords are not secure. The coach files are checked locally but are not uploaded or retained. Login, support reports, ratings and applications are not sent to a real server. A production version needs server-side authentication, database storage, secure document upload, and human review.

## Team workflow
Keep `js/data.js` as the shared source of hard-coded project data. Each teammate should work on their own branch, test their page, update `TASKS.md`, commit and open a pull request for review.


## Forgot-password demo

The `Forgot password?` link opens `forgot-password.html`. The page checks whether the email exists, validates the new password (at least 8 characters), checks the confirmation, and stores a password update in browser `localStorage`. The login script uses that updated password.

**Important:** this is only a classroom simulation. It does not prove that the visitor owns the email address and does not send a reset email. A real website must use a secure, server-side, time-limited reset link.
