"use strict";

const form = document.querySelector("#contact-form");
const error = document.querySelector("#contact-error");
const success = document.querySelector("#contact-success");

function showError(message, field) {
  error.textContent = message;
  field.focus();
}

form.addEventListener("submit", (e) => {
  e.preventDefault(); // no reload
  success.hidden = true;

  const fields = form.elements;
  const name = fields.fullName.value.trim();
  const email = fields.email.value.trim();
  const message = fields.message.value.trim();

  if (name.length < 3) {
    showError("Enter your name (at least 3 characters).", fields.fullName);
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("Enter a valid email address.", fields.email);
  } else if (message.length < 10) {
    showError("Your message is too short (at least 10 characters).", fields.message);
  } else {
    error.textContent = "";
    success.hidden = false;
    form.reset(); // empties the fields
  }
});