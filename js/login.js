"use strict";
// ELVA | login.js  (only for the login page)
// Load order in the HTML (all with defer): data.js, the shared account helpers, this file.
//   1. CHECKS : one function decides what happens after the login (an error, or the page to open)
//   2. EVENTS : submit -> read the form, check, then show the error or go to the page
// The radio buttons of the form must have the values "client" and "coach" (the same words as account.role in data.js).

// ---------------------------------------------------------------- 1. CHECKS
// The login page is in the html/ folder: ../ goes up, then into coach/
const PAGE_AFTER_LOGIN = {
  client: "dashboard.html",
  coach: "../coach/coach-dashboard.html"
};
const PAGE_COACH_PENDING = "../coach/application-pending.html";   // a coach who is not approved yet

const WRONG_LOGIN = "Incorrect email/username or password. Please try again.";
const WRONG_ROLE = "This account belongs to a different account type. Choose the correct type and try again.";

const loginForm = document.querySelector("#login-form");
const loginError = document.querySelector("#login-error");

// Returns { error: "..." } or { page: "..." }
function checkLogin(loginValue, passwordValue, selectedRole) {
  const account = findAccount(loginValue, passwordValue);
  if (!account) return { error: WRONG_LOGIN };
  if (account.role !== selectedRole) return { error: WRONG_ROLE };
  if (account.status !== "approved") {
    if (account.role === "coach") return { account: account, page: PAGE_COACH_PENDING };   // can log in, but only sees the waiting page
    return { error: "Your account is not active yet." };
  }
  return { account: account, page: PAGE_AFTER_LOGIN[account.role] };
}

// ---------------------------------------------------------------- 2. EVENTS
if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const role = loginForm.querySelector('input[name="role"]:checked');
    const password = loginForm.querySelector("#password");
    const result = checkLogin(loginForm.querySelector("#email").value.trim(), password.value, role ? role.value : "");

    if (result.error) {
      showMessage(loginError, result.error, true);
      password.value = "";
      password.focus();
      return;
    }
    saveCurrentUser(result.account);
    window.location.href = result.page;
  });
}
