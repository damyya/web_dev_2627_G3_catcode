 "use strict";

function getFormValue(form, name) {
  const field = form.elements[name];
  return field ? field.value.trim() : "";
}

function fileHasAllowedType(file, allowedExtensions, allowedMimeTypes, maxSize) {
  if (!file) return false;
  const extension = file.name.split(".").pop().toLowerCase();
  const mimeAllowed = allowedMimeTypes.includes(file.type);
  return allowedExtensions.includes(extension) && mimeAllowed && file.size <= maxSize;
}

function checkVideoDuration(file, callback) {
  const video = document.createElement("video");
  const objectUrl = URL.createObjectURL(file);

  video.preload = "metadata";
  video.onloadedmetadata = function () {
    const duration = video.duration;
    URL.revokeObjectURL(objectUrl);
    callback(duration >= 30 && duration <= 60);
  };
  video.onerror = function () {
    URL.revokeObjectURL(objectUrl);
    callback(false);
  };
  video.src = objectUrl;
}

function emailOrUsernameExists(email, username) {
  return getAllAccounts().find(function (account) {
    return account.email.toLowerCase() === email.toLowerCase()
      || account.username.toLowerCase() === username.toLowerCase();
  }) !== undefined;
}

function makeAccountId() {
  const all = getAllAccounts();
  return all.length ? Math.max.apply(null, all.map(function (account) { return Number(account.id); })) + 1 : 1;
}

function saveNewAccount(account) {
  const saved = JSON.parse(localStorage.getItem("elvaAccounts") || "[]");
  saved.push(account);
  localStorage.setItem("elvaAccounts", JSON.stringify(saved));
}

const athleteForm = document.querySelector("#athlete-form");
const coachForm = document.querySelector("#coach-form");

if (athleteForm) {
  athleteForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = getFormValue(athleteForm, "email");
    const username = email.split("@")[0];
    const password = athleteForm.elements.password.value;
    const confirmation = athleteForm.elements.password_confirm.value;
    const errorParagraph = document.querySelector("#athlete-error");

    if (emailOrUsernameExists(email, username)) {
      showMessage(errorParagraph, "This email or username is already registered.", true);
      return;
    }
    if (password.length < 8) {
      showMessage(errorParagraph, "Your password must contain at least 8 characters.", true);
      return;
    }
    if (password !== confirmation) {
      showMessage(errorParagraph, "The passwords do not match. Please confirm your password again.", true);
      athleteForm.elements.password_confirm.value = "";
      athleteForm.elements.password_confirm.focus();
      return;
    }

    const account = {
      id: makeAccountId(),
      name: getFormValue(athleteForm, "first_name") + " " + getFormValue(athleteForm, "last_name"),
      address: "Not provided",
      email: email,
      username: username,
      password: password,
      role: "athlete",
      status: "approved",
      phone: getFormValue(athleteForm, "phone"),
      goal: athleteForm.elements.goal.value
    };

    saveNewAccount(account);
    showMessage(errorParagraph, "Account created successfully. You can now log in.", false);
    window.location.href = "login.html";
  });
}

if (coachForm) {
  coachForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = getFormValue(coachForm, "email");
    const username = email.split("@")[0];
    const password = coachForm.elements.password.value;
    const confirmation = coachForm.elements.password_confirm.value;
    const errorParagraph = document.querySelector("#coach-error");

    if (emailOrUsernameExists(email, username)) {
      showMessage(errorParagraph, "This email or username is already registered.", true);
      return;
    }
    if (password.length < 8) {
      showMessage(errorParagraph, "Your password must contain at least 8 characters.", true);
      return;
    }
    if (password !== confirmation) {
      showMessage(errorParagraph, "The passwords do not match. Please confirm your password again.", true);
      coachForm.elements.password_confirm.value = "";
      coachForm.elements.password_confirm.focus();
      return;
    }

    const certificate = coachForm.elements.certificate.files[0];
    const nationalId = coachForm.elements.national_id.files[0];
    const video = coachForm.elements.intro_video.files[0];
    const docExtensions = ["pdf", "jpg", "jpeg", "png"];
    const docTypes = ["application/pdf", "image/jpeg", "image/png"];
    const videoExtensions = ["mp4", "mov", "webm"];
    const videoTypes = ["video/mp4", "video/quicktime", "video/webm"];

    if (!fileHasAllowedType(certificate, docExtensions, docTypes, 10 * 1024 * 1024)) {
      showMessage(errorParagraph, "Certificate must be a PDF or JPG/PNG image smaller than 10 MB.", true);
      return;
    }
    if (!fileHasAllowedType(nationalId, docExtensions, docTypes, 10 * 1024 * 1024)) {
      showMessage(errorParagraph, "National ID must be a PDF or JPG/PNG image smaller than 10 MB.", true);
      return;
    }
    if (!fileHasAllowedType(video, videoExtensions, videoTypes, 50 * 1024 * 1024)) {
      showMessage(errorParagraph, "Intro video must be MP4, MOV or WEBM and smaller than 50 MB.", true);
      return;
    }

    checkVideoDuration(video, function (validDuration) {
      if (!validDuration) {
        showMessage(errorParagraph, "The intro video must be between 30 and 60 seconds.", true);
        return;
      }

      const application = {
        id: makeAccountId(),
        name: getFormValue(coachForm, "first_name") + " " + getFormValue(coachForm, "last_name"),
        email: email,
        username: username,
        role: "coach",
        status: "pending",
        specialty: getFormValue(coachForm, "specialty"),
        experience_years: Number(getFormValue(coachForm, "experience_years")),
        languages: getFormValue(coachForm, "languages"),
        price_per_session: Number(getFormValue(coachForm, "price_per_session")),
        work_link: getFormValue(coachForm, "work_link"),
        submittedAt: new Date().toISOString()
      };

      /* For privacy, document bytes are checked locally and are not saved in localStorage. */
      const applications = JSON.parse(localStorage.getItem("elvaCoachApplications") || "[]");
      applications.push(application);
      localStorage.setItem("elvaCoachApplications", JSON.stringify(applications));

      const pendingAccount = {
        id: application.id,
        name: application.name,
        address: "Not provided",
        email: application.email,
        username: application.username,
        password: password,
        role: "coach",
        status: "pending",
        phone: getFormValue(coachForm, "phone")
      };
      saveNewAccount(pendingAccount);

      showMessage(errorParagraph, "Your coach application has been submitted for review.", false);
      window.location.href = "login.html";
    });
  });
}
