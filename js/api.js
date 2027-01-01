"use strict";
// ELVA | js/api.js : one function per API call. The pages call these functions, never fetch() directly.
// Pages in coach/ and html/ are both one folder deep, so "../backend/api/" works from all of them.

// One request function for the whole site (same as the lecture)
async function request(url, options) {
    const res = await fetch(url, options);
    const type = res.headers.get("Content-Type") ?? "";
    const data = type.includes("json")
        ? await res.json() : null;
    if (!res.ok) {
        throw new Error(data?.error ?? `HTTP ${res.status}`);
    }
    return data;
}

// The options of a request that sends JSON (POST, PUT)
function jsonOptions(method, body) {
    return {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    };
}

// ===== Member 3 : coach offers (backend/api/offers.php) =====
const OFFERS_URL = "../backend/api/offers.php";

function getMyOffers()            { return request(OFFERS_URL); }
function getOffer(id)             { return request(`${OFFERS_URL}?id=${id}`); }
function createOffer(offer)       { return request(OFFERS_URL, jsonOptions("POST", offer)); }
function updateOffer(id, offer)   { return request(`${OFFERS_URL}?id=${id}`, jsonOptions("PUT", offer)); }
function setOfferPublished(id, p) { return request(`${OFFERS_URL}?id=${id}`, jsonOptions("PUT", { published: p })); }
function deleteOffer(id)          { return request(`${OFFERS_URL}?id=${id}`, { method: "DELETE" }); }
// ===== Member 3 : coach settings (backend/api/coach-settings.php) =====
const SETTINGS_URL = "../backend/api/coach-settings.php";

function getCoachSettings()         { return request(SETTINGS_URL); }
function updateCoachSettings(change) { return request(SETTINGS_URL, jsonOptions("PUT", change)); }
 // ===== Member 3 : coach profile (backend/api/coach-profile.php) =====
const PROFILE_URL = "../backend/api/coach-profile.php";

function getMyCoachProfile() { return request(PROFILE_URL); }
function updateMyCoachProfile(change) { return request(PROFILE_URL, jsonOptions("PUT", change)); }
 