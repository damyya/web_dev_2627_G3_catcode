"use strict";
// ELVA | js/api.js : one function per API call. The pages call these functions, never fetch() directly.
// Pages in coach/ and html/ are both one folder deep, so "../backend/api/" works from all of them.

const API = "../backend/api/";

// Sends one request and returns the JSON answer.
// If the server answers with an error (400, 401, 409...), it throws an Error with the server's message.
async function request(file, method = "GET", body = null) {
    const options = { method: method };
    if (body !== null) options.body = JSON.stringify(body);
    const response = await fetch(API + file, options);
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error((data && data.error) || "Something went wrong");
    return data;
}

// ===== Member 3 : coach offers (api/offers.php) =====
function getMyOffers()            { return request("offers.php"); }
function getOffer(id)             { return request("offers.php?id=" + id); }
function createOffer(offer)       { return request("offers.php", "POST", offer); }
function updateOffer(id, offer)   { return request("offers.php?id=" + id, "PUT", offer); }
function setOfferPublished(id, p) { return request("offers.php?id=" + id, "PUT", { published: p }); }
function deleteOffer(id)          { return request("offers.php?id=" + id, "DELETE"); }