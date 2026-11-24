
"use strict";

// Find an account using its username and password
function findAccount(username, password) {

    return siteData.accounts.find(function(account) {

        return account.username === username &&
               account.password === password;

    });

}
