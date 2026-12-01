"use strict";

// Returns the matching account, or undefined.
function findAccount(username, password) {
  return siteData.accounts.find(
    (account) => account.username === username && account.password === password
  );
}
