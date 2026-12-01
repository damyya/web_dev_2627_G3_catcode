"use strict";

const loginForm = document.querySelector("#login-form");

if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const loginValue = document.querySelector("#email").value.trim();
    const passwordInput = document.querySelector("#password");
    const passwordValue = passwordInput.value;
    const selectedRole = document.querySelector('input[name="role"]:checked').value;
    const errorParagraph = document.querySelector("#login-error");

    const account = findAccount(loginValue, passwordValue);

    if (account && account.role === selectedRole && account.status === "approved") {
      saveCurrentUser(account);
      window.location.href = account.role === "coach"
        ? "../coach/coach-dashboard.html"
        : "../dashboard.html";
    } else {
      let message = "Incorrect email/username or password. Please try again.";
      if (account && account.role !== selectedRole) {
        message = "This account belongs to a different account type. Choose the correct type and try again.";
      } else if (account && account.status !== "approved") {
        message = "Your coach application is still waiting for approval.";
      }
      showMessage(errorParagraph, message, true);
      passwordInput.value = "";
      passwordInput.focus();
    }
  });
}