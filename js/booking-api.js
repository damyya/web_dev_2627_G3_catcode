"use strict";
// Member 4: every call to the PHP API goes through here (Lecture 09 and 10)
// The pages are in html/ and coach/, so the API is always at ../api/

async function request(url, options) {
  let response;
  try {
    response = await fetch(`../api/${url}`, options);
  } catch (e) {
    throw new Error("The server cannot be reached. Is Apache running?");
  }
  const data = await response.json().catch(() => null);
  if (response.status === 401) {
    window.location.href = "../html/login.html";
  }
  if (!response.ok) {
    throw new Error(data && data.error ? data.error : "Something went wrong");
  }
  return data;
}

function apiGet(url) {
  return request(url);
}

// values = an object, e.g. { action: "cancel", id: 4 }  ->  PHP reads it in $_POST
function apiPost(url, values) {
  return request(url, { method: "POST", body: new URLSearchParams(values) });
}

// "14:00", 45  ->  "14:00 – 14:45"
function slotRange(start, minutes) {
  const [h, m] = start.split(":").map(Number);
  const end = h * 60 + m + minutes;
  const hh = String(Math.floor(end / 60) % 24).padStart(2, "0");
  const mm = String(end % 60).padStart(2, "0");
  return `${start} – ${hh}:${mm}`;
}

function nameInitials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
}
