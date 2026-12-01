"use strict";
// ELVA | signup.js  (only for the sign-up page: client form + coach form)
// Load order in the HTML (all with defer): data.js, the shared account helpers, this file.
//   1. CHECKS : small functions, each returns the problem as a sentence, or "" when it is fine
//   2. DATA   : build the account, save it
//   3. EVENTS : client form, coach form
// The accounts use the same keys as in data.js: id, name, address, email, username, password, role, status, phone, goal, specialty.
// role is "client" or "coach". A coach starts with status "pending" until ELVA approves the application.
// Demo only: everything stays in this browser. PHP will check again on the server and save in MySQL.

// ---------------------------------------------------------------- 1. CHECKS
const MIN_PASSWORD_LENGTH = 8;
const MB = 1024 * 1024;
const DOCUMENT_RULES = { extensions: ["pdf", "jpg", "jpeg", "png"], types: ["application/pdf", "image/jpeg", "image/png"], maxSize: 10 * MB };
const VIDEO_RULES = { extensions: ["mp4", "mov", "webm"], types: ["video/mp4", "video/quicktime", "video/webm"], maxSize: 50 * MB };
const VIDEO_MIN_SECONDS = 30;
const VIDEO_MAX_SECONDS = 60;
const MIN_PRICE = 500;
const MAX_PRICE = 100000;
const REDIRECT_DELAY = 1500;                                  // the user has time to read the message

const clientForm = document.querySelector("#athlete-form");  // (the id of the HTML stays the same)
const coachForm = document.querySelector("#coach-form");

function getFormValue(form, name) {
  const field = form.elements[name];
  return field ? field.value.trim() : "";
}

function checkPassword(password, confirmation) {
  if (password.length < MIN_PASSWORD_LENGTH) return "Your password must contain at least " + MIN_PASSWORD_LENGTH + " characters.";
  if (password !== confirmation) return "The passwords do not match. Please confirm your password again.";
  return "";
}

// The checks that the two forms share: name, email, free username, password
function checkNewAccount(form) {
  const email = getFormValue(form, "email");
  if (getFormValue(form, "first_name") === "" || getFormValue(form, "last_name") === "") return "Please enter your first and last name.";
  if (!/^\S+@\S+\.\S+$/.test(email)) return "Please enter a valid email address.";
  if (isEmailTaken(email) || isUsernameTaken(usernameFrom(email))) return "This email or username is already registered.";
  return checkPassword(form.elements.password.value, form.elements.password_confirm.value);
}

function checkFile(file, rules, label) {
  if (!file) return "Please choose your " + label + ".";
  const extension = file.name.split(".").pop().toLowerCase();
  if (!rules.extensions.includes(extension) || !rules.types.includes(file.type) || file.size > rules.maxSize) {
    return "The " + label + " must be one of: " + rules.extensions.join(", ") + ", and smaller than " + rules.maxSize / MB + " MB.";
  }
  return "";
}

function checkCoachDetails(form) {
  const years = Number(getFormValue(form, "experience_years"));
  const price = Number(getFormValue(form, "price_per_session"));
  if (!Number.isInteger(years) || years < 0 || years > 60) return "Years of experience must be a whole number between 0 and 60.";
  if (!Number.isInteger(price) || price < MIN_PRICE || price > MAX_PRICE) return "The price must be a whole number between " + MIN_PRICE + " and " + MAX_PRICE + " DA.";
  return "";
}

// The browser reads the video length itself. callback(true / false)
function checkVideoDuration(file, callback) {
  const video = document.createElement("video");
  const objectUrl = URL.createObjectURL(file);
  video.preload = "metadata";
  video.onloadedmetadata = function () {
    URL.revokeObjectURL(objectUrl);
    callback(video.duration >= VIDEO_MIN_SECONDS && video.duration <= VIDEO_MAX_SECONDS);
  };
  video.onerror = function () {
    URL.revokeObjectURL(objectUrl);
    callback(false);
  };
  video.src = objectUrl;
}

// ---------------------------------------------------------------- 2. DATA
function usernameFrom(email) {
  return email.split("@")[0];
}

function buildAccount(form, role, status) {
  const email = getFormValue(form, "email");
  return {
    id: nextAccountId(),
    name: getFormValue(form, "first_name") + " " + getFormValue(form, "last_name"),
    address: "Not provided",
    email: email,
    username: usernameFrom(email),
    password: form.elements.password.value,
    role: role,
    status: status,
    phone: getFormValue(form, "phone"),
    goal: role === "client" ? form.elements.goal.value : "",
    specialty: role === "coach" ? getFormValue(form, "specialty") : ""
  };
}

function saveNewAccount(account) {
  const saved = readStorage(ACCOUNT_KEYS.accounts, []);
  saved.push(account);
  writeStorage(ACCOUNT_KEYS.accounts, saved);
}

// The application of a coach: the details ELVA reads to decide. (No password here.)
function buildApplication(account, form) {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    username: account.username,
    role: "coach",
    status: "pending",
    specialty: account.specialty,
    experience_years: Number(getFormValue(form, "experience_years")),
    languages: getFormValue(form, "languages"),
    price_per_session: Number(getFormValue(form, "price_per_session")),
    work_link: getFormValue(form, "work_link"),
    submittedAt: new Date().toISOString()
  };
}

function goToLogin(messageElement, text) {
  showMessage(messageElement, text, false);
  setTimeout(function () { window.location.href = "login.html"; }, REDIRECT_DELAY);
}

// ---------------------------------------------------------------- 3. EVENTS
if (clientForm) {
  const clientError = document.querySelector("#athlete-error");

  clientForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const problem = checkNewAccount(clientForm);
    if (problem) {
      showMessage(clientError, problem, true);
      if (problem.indexOf("match") !== -1) {
        clientForm.elements.password_confirm.value = "";
        clientForm.elements.password_confirm.focus();
      }
      return;
    }
    const account = buildAccount(clientForm, "client", "approved");
    saveNewAccount(account);
    saveCurrentUser(account);                                   // the new client is now logged in
    showMessage(clientError, "Account created successfully. Welcome to ELVA!", false);
    setTimeout(function () { window.location.href = "dashboard.html"; }, REDIRECT_DELAY);
  });
}

if (coachForm) {
  const coachError = document.querySelector("#coach-error");
  const coachButton = coachForm.querySelector('button[type="submit"]');

  coachForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const video = coachForm.elements.intro_video.files[0];
    const problem = checkNewAccount(coachForm) || checkCoachDetails(coachForm)
      || checkFile(coachForm.elements.certificate.files[0], DOCUMENT_RULES, "certificate")
      || checkFile(coachForm.elements.national_id.files[0], DOCUMENT_RULES, "national ID")
      || checkFile(video, VIDEO_RULES, "intro video");
    if (problem) {
      showMessage(coachError, problem, true);
      return;
    }

    if (coachButton) coachButton.disabled = true;               // the video check takes a moment: no double click
    checkVideoDuration(video, function (validDuration) {
      if (!validDuration) {
        if (coachButton) coachButton.disabled = false;
        showMessage(coachError, "The intro video must be between " + VIDEO_MIN_SECONDS + " and " + VIDEO_MAX_SECONDS + " seconds.", true);
        return;
      }

      const account = buildAccount(coachForm, "coach", "pending");
      saveNewAccount(account);
      // The files are only checked here, they are not saved (too big for localStorage). PHP will receive them.
      const applications = readStorage("elvaCoachApplications", []);
      applications.push(buildApplication(account, coachForm));
      writeStorage("elvaCoachApplications", applications);

      saveCurrentUser(account);
      showMessage(coachError, "Your coach application has been submitted for review.", false);
      setTimeout(function () { window.location.href = "../coach/application-pending.html"; }, REDIRECT_DELAY);
    });
  });
}