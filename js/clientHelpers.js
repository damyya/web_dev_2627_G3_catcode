"use strict";

// Logged-in client (TODO: replace 2 with the real logged-in account id)
function getCurrentUser() {
    return siteData.accounts.find(function (a) { return a.id === 2; });
}

// Keep only the rows that belong to the logged-in client
function dataForUser(list) {
    const user = getCurrentUser();
    return list.filter(function (item) { return item.accountId === user.id; });
}
// Create an element: el("div", "my-class", "text")
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

// "Sofiane Meziane" -> "SM"
function getInitials(name) {
    return name.split(" ").map(function (w) { return w[0]; }).join("");
}
// Fill the navbar avatar with the initials of the logged-in client (runs on every page)
document.addEventListener("DOMContentLoaded", function () {
    const avatar = document.getElementById("user-avatar");
    const user = getCurrentUser();
    if (avatar && user) {
        avatar.textContent = user.name.split(" ").map(function (w) { return w[0]; }).join("");
    }
});