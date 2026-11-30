"use strict";
// ELVA | shared account helpers (login, sign-up, settings...).
// Load order in the HTML (all with defer): data.js, then this file, then the page's own script.
// Demo only: a real site never keeps passwords in JavaScript, the PHP server checks them.
//   1. STORAGE : read and write the browser storage safely
//   2. ACCOUNTS: find an account, check an email, give the next id
//   3. CURRENT USER and messages

// ---------------------------------------------------------------- 1. STORAGE
const ACCOUNT_KEYS = {
  accounts: "elvaAccounts",              // accounts created on the sign-up page
  passwords: "elvaPasswordUpdates",      // passwords changed (demo only)
  user: "elvaCurrentUser"                // the person who is logged in (never contains the password)
};

// If the storage is blocked or its content is damaged, we give the fallback instead of stopping the page.
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) { /* storage blocked: the demo still works, it just does not remember */ }
}

// ---------------------------------------------------------------- 2. ACCOUNTS
// The accounts of data.js + the accounts created on the sign-up page
function getAllAccounts() {
  return siteData.accounts.concat(readStorage(ACCOUNT_KEYS.accounts, []));
}

// A changed password is kept apart from the account, so data.js stays untouched
function getPasswordForAccount(account) {
  const updates = readStorage(ACCOUNT_KEYS.passwords, []);
  const update = updates.find(function (item) {
    return item.email.toLowerCase() === account.email.toLowerCase();
  });
  return update ? update.password : account.password;
}

/* Find an account by username OR email, and password.
   Returns the matching account object, or undefined when no match exists. */
function findAccount(username, password) {
  return getAllAccounts().find(function (account) {
    const sameLogin = account.username.toLowerCase() === username.toLowerCase()
      || account.email.toLowerCase() === username.toLowerCase();
    return sameLogin && getPasswordForAccount(account) === password;
  });
}

/* Demo-only password update stored in this browser. */
function updateAccountPassword(email, newPassword) {
  const updates = readStorage(ACCOUNT_KEYS.passwords, []);
  const existingUpdate = updates.find(function (item) {
    return item.email.toLowerCase() === email.toLowerCase();
  });

  if (existingUpdate) {
    existingUpdate.password = newPassword;
  } else {
    updates.push({ email: email, password: newPassword });
  }
  writeStorage(ACCOUNT_KEYS.passwords, updates);
}

// true if another account already uses this email (exceptId = the account being edited, so it does not block itself)
function isEmailTaken(email, exceptId) {
  return getAllAccounts().some(function (account) {
    return account.email.toLowerCase() === email.toLowerCase() && account.id !== exceptId;
  });
}

function isUsernameTaken(username) {
  return getAllAccounts().some(function (account) {
    return account.username.toLowerCase() === username.toLowerCase();
  });
}

// The id for a new account: one more than the biggest id (the sign-up page uses it, so ids never repeat)
function nextAccountId() {
  return getAllAccounts().reduce(function (biggest, account) {
    return Math.max(biggest, account.id);
  }, 0) + 1;
}

// ---------------------------------------------------------------- 3. CURRENT USER AND MESSAGES
function saveCurrentUser(account) {
  const publicAccount = {
    id: account.id,
    name: account.name,
    email: account.email,
    username: account.username,
    role: account.role,
    phone: account.phone || "",
    goal: account.goal || "",
    status: account.status
  };
  writeStorage(ACCOUNT_KEYS.user, publicAccount);
}

function getCurrentUser() {
  return readStorage(ACCOUNT_KEYS.user, null);
}

function clearCurrentUser() {              // log out
  try { localStorage.removeItem(ACCOUNT_KEYS.user); } catch (e) { /* ignore */ }
}

function showMessage(element, message, isError) {
  if (element) {
    element.textContent = message;
    element.classList.toggle("error", Boolean(isError));
  }
}