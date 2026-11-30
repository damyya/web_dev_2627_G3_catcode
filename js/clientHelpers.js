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