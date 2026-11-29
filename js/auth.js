"use strict";

// For the login page (Lab 6, Task 3). Load data.js before this file.
// Returns the matching account, or undefined.
function findAccount(username, password) {
  return siteData.accounts.find(
    (account) => account.username === username && account.password === password
  );
}
