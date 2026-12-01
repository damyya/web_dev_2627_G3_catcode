
"use strict";

// ELVA | js/clientHelpers.js
// Needs account-helpers.js (getCurrentUser) loaded BEFORE this file.
// The navbar avatar is handled ONLY by nav-avatar.js, not here.

// Keep only the rows that belong to the logged-in client
function dataForUser(list) {
    // Fallback: account 2 (Sofiane) while nobody is logged in.
    const user = getCurrentUser() || siteData.accounts.find(function (a) {
        return a.id === 2;
    });

    if (!user) return [];

    return list.filter(function (item) {
        return item.accountId === user.id;
    });
}

// Create an element: el("div", "my-class", "text")
function el(tag, className, text) {
    const node = document.createElement(tag);

    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;

    return node;
}

function requireUser() {
    const user = getCurrentUser();

    if (!user) {
        window.location.href = "login.html";
        throw new Error("Not logged in");
    }

    return user;
}

// "Sofiane Meziane" -> "SM"
function getInitials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(function (w) {
        return w.charAt(0).toUpperCase();
    }).join("");
}
