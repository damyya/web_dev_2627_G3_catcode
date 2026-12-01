"use strict";
// ELVA | js/application-pending.js  (only for coach/application-pending.html)
// Load in the HTML with defer. It does not need the other scripts: it reads the browser storage directly.
//   1. The name in "Thank you, ..." is the first name of the coach who is logged in.
//   2. The demo button "Demo: simulate approval" sets this coach's account to "approved",
//      so the next login opens the coach dashboard. (A real admin will do this later; PHP will save it in MySQL.)

const ACCOUNTS_KEY = "elvaAccounts";          // the accounts created on the sign-up page
const CURRENT_USER_KEY = "elvaCurrentUser";   // the person who is logged in

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

const applicant = readJson(CURRENT_USER_KEY, null);

// 1. the name
const nameElement = document.querySelector("#applicantName");
if (nameElement && applicant && applicant.name) {
  nameElement.textContent = applicant.name.split(" ")[0];
}

// 2. the demo approval
const approveButton = document.querySelector("#approveBtn");
if (approveButton) {
  approveButton.addEventListener("click", function () {
    if (!applicant) return;                                     // the link still opens the approved page
    const accounts = readJson(ACCOUNTS_KEY, []);
    accounts.forEach(function (account) {
      if (account.id === applicant.id) account.status = "approved";   // 1. change the data
    });
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch (error) { /* storage blocked: the demo still opens the next page */ }
  });                                                           // 2. the link opens application-approved.html
}