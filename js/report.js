"use strict";
// ELVA | report.js  (only for the report-a-problem page)
// Load order in the HTML (all with defer): data.js, the shared account helpers, this file.
//   1. CHECKS : checkScreenshot() and checkReport() return the problem as a sentence, or ""
//   2. EVENTS : choose a screenshot, submit
// Demo only: the reports are kept in this browser (localStorage). The screenshot itself is not saved.
// PHP will receive the file (move_uploaded_file) and the report (INSERT) later.

// ---------------------------------------------------------------- 1. CHECKS
const REPORTS_KEY = "elvaReports";
const SCREENSHOT_TYPES = ["image/png", "image/jpeg"];
const MAX_SCREENSHOT_SIZE = 5 * 1024 * 1024;                  // 5 MB

const reportForm = document.querySelector("#report-form");
const reportMessage = document.querySelector("#report-message");
const screenshotInput = document.querySelector("#r-shot");

// file can be undefined (no screenshot: that is allowed)
function checkScreenshot(file) {
  if (!file) return "";
  if (!SCREENSHOT_TYPES.includes(file.type)) return "Screenshot must be a PNG or JPG image.";
  if (file.size > MAX_SCREENSHOT_SIZE) return "Screenshot must be smaller than 5 MB.";
  return "";
}

function checkReport(report) {
  if (report.message === "") return "Please describe the problem.";
  if (report.email !== "" && !/^\S+@\S+\.\S+$/.test(report.email)) return "Please enter a valid email address.";
  return "";
}

function readSavedReports() {
  try {
    return JSON.parse(localStorage.getItem(REPORTS_KEY) || "[]");
  } catch (error) {
    return [];
  }
}

// ---------------------------------------------------------------- 2. EVENTS
if (reportForm) {
  if (screenshotInput) {
    screenshotInput.addEventListener("change", function () {
      const problem = checkScreenshot(screenshotInput.files[0]);
      if (problem) {
        showMessage(reportMessage, problem, true);
        screenshotInput.value = "";
      }
    });
  }

  reportForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const screenshot = screenshotInput ? screenshotInput.files[0] : undefined;
    const report = {
      id: Date.now(),
      type: reportForm.elements.type.value,
      page: reportForm.elements.page.value.trim(),
      email: reportForm.elements.email.value.trim(),
      message: reportForm.elements.message.value.trim(),
      submittedAt: new Date().toISOString(),
      screenshotSelected: Boolean(screenshot)
    };

    const problem = checkScreenshot(screenshot) || checkReport(report);
    if (problem) {
      showMessage(reportMessage, problem, true);
      return;
    }

    const reports = readSavedReports();
    reports.push(report);                                       // 1. change the data
    try {
      localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
    } catch (error) {
      showMessage(reportMessage, "Your report could not be saved in this browser.", true);
      return;
    }
       showMessage(reportMessage, "Your report has been saved in this browser. Taking you back...", false);   // 2. tell the user
    reportForm.reset();
    reportMessage.scrollIntoView({ behavior: "smooth", block: "center" });   // the message is visible
    setTimeout(function () {                                   // 3. go back to the previous page
      window.location.href = document.referrer || "index.html";
    }, 2000);
  });
}