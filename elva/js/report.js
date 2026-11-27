 "use strict";

const reportForm = document.querySelector("#report-form");

if (reportForm) {
  const screenshotInput = document.querySelector("#r-shot");

  if (screenshotInput) {
    screenshotInput.addEventListener("change", function () {
      const file = screenshotInput.files[0];
      if (file && (!["image/png", "image/jpeg"].includes(file.type) || file.size > 5 * 1024 * 1024)) {
        alert("Screenshot must be PNG or JPG and smaller than 5 MB.");
        screenshotInput.value = "";
      }
    });
  }

  reportForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const screenshot = screenshotInput.files[0];
    if (screenshot && !["image/png", "image/jpeg"].includes(screenshot.type)) {
      showMessage(document.querySelector("#report-message"), "Please choose a PNG or JPG screenshot.", true);
      return;
    }

    const report = {
      id: Date.now(),
      type: reportForm.elements.type.value,
      page: reportForm.elements.page.value.trim(),
      email: reportForm.elements.email.value.trim(),
      message: reportForm.elements.message.value.trim(),
      submittedAt: new Date().toISOString(),
      screenshotSelected: Boolean(screenshot)
    };

    const reports = JSON.parse(localStorage.getItem("elvaReports") || "[]");
    reports.push(report);
    localStorage.setItem("elvaReports", JSON.stringify(reports));

    showMessage(document.querySelector("#report-message"),
      "Your report has been saved in this browser. No file or message was sent to a real support team.", false);
    reportForm.reset();
  });
}
