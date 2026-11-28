"use strict";

/* ELVA | auth.js: simulated accounts (a real site checks passwords on the server) */

// returns the account with this user name and password, or undefined
function findAccount(username, password) {
    return siteData.accounts.find(function (account) {
        return account.username === username && account.password === password;
    });
}

// the logged-in account (login.js saves its id); before any login we use the demo client
function getCurrentUser() {
    const savedId = Number(sessionStorage.getItem("elvaUserId"));
    const demoId = siteData.clientDashboards[0].accountId;
    const id = savedId || demoId;
    return siteData.accounts.find(function (account) { return account.id === id; }) || siteData.accounts[0];
}

// items of a list that belong to the current user (or to the demo client when this user has none)
function dataForUser(list) {
    const mine = list.filter(function (item) { return item.accountId === getCurrentUser().id; });
    if (mine.length) return mine;
    const demoId = siteData.clientDashboards[0].accountId;
    return list.filter(function (item) { return item.accountId === demoId; });
}

// "Sofiane Meziane" -> "SM"
function getInitials(name) {
    return name.split(" ").map(function (word) { return word[0]; }).join("").slice(0, 2).toUpperCase();
}

// small helper: create an element with a class and a text
function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

// initials in the avatar of the navbar, on every page that loads this file
const navAvatar = document.querySelector(".topnav .avatar");
if (navAvatar) {
    navAvatar.textContent = getInitials(getCurrentUser().name);
}