"use strict";

const resetForm = document.querySelector("#forgot-password-form");

if (resetForm) {
  resetForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = resetForm.elements.email.value.trim().toLowerCase();
    const newPassword = resetForm.elements.new_password.value;
    const confirmation = resetForm.elements.confirm_password.value;
    const message = document.querySelector("#reset-message");

    const account = getAllAccounts().find(function (item) {
      return item.email.toLowerCase() === email;
    });

    if (!account) {
      showMessage(message, "No account was found with this email address.", true);
      return;
    }

    if (newPassword.length < 8) {
      showMessage(message, "Your password must contain at least 8 characters.", true);
      return;
    }

    if (newPassword !== confirmation) {
      showMessage(message, "The passwords do not match. Please try again.", true);
      resetForm.elements.confirm_password.value = "";
      resetForm.elements.confirm_password.focus();
      return;
    }

    updateAccountPassword(email, newPassword);
    showMessage(message, "Your password has been updated. You can now log in.", false);
    resetForm.reset();
  });
}
