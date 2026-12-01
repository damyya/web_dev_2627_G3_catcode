"use strict";
// ELVA | forgot-password.js  (only for the forgot password page)
// Load order in the HTML (all with defer): data.js, the shared account helpers, this file.
//   1. CHECKS : one function says what is wrong with the form, or "" when it is fine
//   2. EVENTS : submit -> read the fields, check, change the data, show the message
// Demo only: a real site never lets someone change a password with just an email address.
// The PHP server will send a link with a secret code to the inbox of the account, and only that link opens this form.

// ---------------------------------------------------------------- 1. CHECKS
const MIN_PASSWORD_LENGTH = 8;
const NOT_THE_SAME = "The passwords do not match. Please try again.";

const resetForm = document.querySelector("#forgot-password-form");
const resetMessage = document.querySelector("#reset-message");

// values = { email, newPassword, confirmation }. account = the account found with this email (or undefined).
function checkReset(values, account) {
  if (!account) return "No account was found with this email address.";
  if (values.newPassword.length < MIN_PASSWORD_LENGTH) return "Your password must contain at least " + MIN_PASSWORD_LENGTH + " characters.";
  if (values.newPassword !== values.confirmation) return NOT_THE_SAME;
  if (getPasswordForAccount(account) === values.newPassword) return "Choose a password that is different from your current one.";
  return "";
}

// ---------------------------------------------------------------- 2. EVENTS
if (resetForm) {
  resetForm.addEventListener("submit", function (event) {
    event.preventDefault();                                    // no page reload

    const values = {
      email: resetForm.elements.email.value.trim().toLowerCase(),
      newPassword: resetForm.elements.new_password.value,
      confirmation: resetForm.elements.confirm_password.value
    };
    const account = getAllAccounts().find(function (item) {
      return item.email.toLowerCase() === values.email;
    });

    const problem = checkReset(values, account);
    if (problem) {
      showMessage(resetMessage, problem, true);                // the message is written in the page
      if (problem === NOT_THE_SAME) {
        resetForm.elements.confirm_password.value = "";
        resetForm.elements.confirm_password.focus();
      }
      return;
    }

    updateAccountPassword(values.email, values.newPassword);   // 1. change the data
    showMessage(resetMessage, "Your password has been updated. Redirecting to log in...", false);   // 2. tell the user
    resetForm.reset();
    setTimeout(function () {                                   // 3. go to the login page after 2 seconds
      window.location.href = "login.html";
    }, 2000);
  });
}