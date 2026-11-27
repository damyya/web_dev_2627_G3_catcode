 "use strict";

/* Find an account by username OR email and password.
   Returns the matching account object, or undefined when no match exists. */
function getPasswordForAccount(account) {
  const updates = JSON.parse(localStorage.getItem("elvaPasswordUpdates") || "[]");
  const update = updates.find(function (item) {
    return item.email.toLowerCase() === account.email.toLowerCase();
  });
  return update ? update.password : account.password;
}

function findAccount(username, password) {
  const allAccounts = getAllAccounts();

  return allAccounts.find(function (account) {
    const sameLogin = account.username.toLowerCase() === username.toLowerCase()
      || account.email.toLowerCase() === username.toLowerCase();
    return sameLogin && getPasswordForAccount(account) === password;
  });
}

/* Demo-only password update stored in this browser. */
function updateAccountPassword(email, newPassword) {
  const updates = JSON.parse(localStorage.getItem("elvaPasswordUpdates") || "[]");
  const existingUpdate = updates.find(function (item) {
    return item.email.toLowerCase() === email.toLowerCase();
  });

  if (existingUpdate) {
    existingUpdate.password = newPassword;
  } else {
    updates.push({ email: email, password: newPassword });
  }

  localStorage.setItem("elvaPasswordUpdates", JSON.stringify(updates));
}

/* Shared helpers used by the separate page scripts. */
function getAllAccounts() {
  const savedAccounts = JSON.parse(localStorage.getItem("elvaAccounts") || "[]");
  return siteData.accounts.concat(savedAccounts);
}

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
  localStorage.setItem("elvaCurrentUser", JSON.stringify(publicAccount));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("elvaCurrentUser") || "null");
}

function showMessage(element, message, isError) {
  if (element) {
    element.textContent = message;
    element.classList.toggle("error", Boolean(isError));
  }
}
