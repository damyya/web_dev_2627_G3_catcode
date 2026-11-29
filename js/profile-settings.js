"use strict";
// ELVA | profile-settings.js  (only for profile-settings.html)
// Load order in the HTML (all with defer): data.js, the shared account helpers, this file.
//   1. DATA   : the fields of the form, read and write them with ONE list
//   2. CHECKS : checkSettings() returns the problem as a sentence, or ""
//   3. EVENTS : photo, remove photo, submit
// Demo only: the settings are kept in this browser (localStorage). PHP + MySQL will keep them for real later.

// ---------------------------------------------------------------- 1. DATA
const SETTINGS_KEY = "elvaProfileSettings";
const MAX_PHOTO_SIZE = 5 * 1024 * 1024;                       // 5 MB
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

const TEXT_FIELDS = ["first_name", "last_name", "email", "phone", "height_cm", "weight_kg", "units", "language"];
const SWITCHES = ["n_workout", "n_water", "n_coach", "n_shop"];   // checkboxes

const settingsForm = document.querySelector("#settings-form");
const settingsMessage = document.querySelector("#settings-message");
const photoInput = document.querySelector("#photo");
// Give the button the id "remove-photo" in the HTML (the old way, the first type="button", still works)
const removePhotoButton = document.querySelector("#remove-photo") || document.querySelector('button[type="button"]');

function readSavedSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
  } catch (error) {
    return {};
  }
}

// Fields of the form -> one object
function readSettings() {
  const f = settingsForm.elements;
  const settings = { goal: f.goal.value };
  TEXT_FIELDS.forEach(function (name) { settings[name] = f[name].value.trim(); });
  SWITCHES.forEach(function (name) { settings[name] = f[name].checked; });
  return settings;
}

// One object -> fields of the form (only the keys that exist)
function fillForm(values) {
  const f = settingsForm.elements;
  TEXT_FIELDS.forEach(function (name) { if (values[name]) f[name].value = values[name]; });
  SWITCHES.forEach(function (name) { if (name in values) f[name].checked = values[name]; });
  if (values.goal) {
    const goalInput = settingsForm.querySelector('input[name="goal"][value="' + values.goal + '"]');
    if (goalInput) goalInput.checked = true;
  }
}

// ---------------------------------------------------------------- 2. CHECKS
function checkSettings(s, user) {
  if (s.first_name === "") return "Please enter your first name.";
  if (!/^\S+@\S+\.\S+$/.test(s.email)) return "Please enter a valid email address.";
  if (isEmailTaken(s.email, user.id)) return "This email address is already used by another account.";
  if (s.height_cm !== "" && (Number(s.height_cm) < 100 || Number(s.height_cm) > 250)) return "The height must be between 100 and 250 cm.";
  if (s.weight_kg !== "" && (Number(s.weight_kg) < 30 || Number(s.weight_kg) > 300)) return "The weight must be between 30 and 300 kg.";
  return "";
}

// ---------------------------------------------------------------- 3. EVENTS
if (settingsForm) {
  const currentUser = getCurrentUser();

  if (currentUser) {
    const nameParts = (currentUser.name || "").split(" ");
    fillForm({
      first_name: nameParts.shift(),
      last_name: nameParts.join(" "),
      email: currentUser.email,
      phone: currentUser.phone,
      goal: currentUser.goal
    });
  }
  fillForm(readSavedSettings());                              // what the user saved before wins over the account

  if (photoInput) {
    photoInput.addEventListener("change", function () {
      const file = photoInput.files[0];
      if (!file) return;
      if (!PHOTO_TYPES.includes(file.type) || file.size > MAX_PHOTO_SIZE) {
        showMessage(settingsMessage, "Choose a JPG, PNG or WEBP image smaller than 5 MB.", true);
        photoInput.value = "";
      } else {
        showMessage(settingsMessage, "Photo selected. In this demo it is not uploaded to a server.", false);
      }
    });
  }

  if (removePhotoButton) {
    removePhotoButton.addEventListener("click", function () {
      if (photoInput) photoInput.value = "";
      showMessage(settingsMessage, "The selected photo has been cleared.", false);
    });
  }

  settingsForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const settings = readSettings();

    // nobody is logged in: the check still works, but the email cannot be compared with the user's own account
    const problem = checkSettings(settings, currentUser || { id: 0 });
    if (problem) {
      showMessage(settingsMessage, problem, true);
      return;
    }
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    showMessage(settingsMessage, "Your profile settings have been saved in this browser.", false);
  });
}