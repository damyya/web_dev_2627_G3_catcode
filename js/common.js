"use strict";

// Functions shared by the coaching pages. Load it after data.js.

const SESSION_MINUTES = 45;
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];

/* ---------- small DOM helpers ---------- */

// Creates an element with a class and a text (both optional).
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function setText(selector, text) {
  document.querySelector(selector).textContent = text;
}

// Gives the same address to all the links that match the selector.
function setLinks(selector, address) {
  document.querySelectorAll(selector).forEach((link) => {
    link.href = address;
  });
}

// Reads a value from the address, e.g. page.html?coach=2  ->  "2"
function getParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

/* ---------- coaches ---------- */

function findCoach(id) {
  return siteData.coaches.find((coach) => coach.id === Number(id));
}

// The coach written in the address, or the first coach if there is none.
function currentCoach() {
  return findCoach(getParam("coach")) || siteData.coaches[0];
}

function firstName(coach) {
  return coach.name.split(" ")[0];
}

function reviewTotal(coach) {
  return coach.ratingCounts.reduce((sum, count) => sum + count, 0);
}

// Computed value: the average rating, with one decimal.
function averageRating(coach) {
  const points = coach.ratingCounts.reduce((sum, count, i) => sum + count * (5 - i), 0);
  return Number((points / reviewTotal(coach)).toFixed(1));
}

// 4.8  ->  "★★★★☆"
function starText(rating) {
  const full = Math.floor(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function formatPrice(price) {
  return `${price} DA`;
}

/* ---------- dates and times ---------- */

// Date  ->  "2026-11-26"
function dateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// "2026-11-26"  ->  Date
function keyToDate(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// "Thursday 26 November"
function longDate(date) {
  return `${DAY_NAMES[date.getDay()]} ${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`;
}

// "14:00"  ->  "14:00 – 14:45"
function timeRange(start) {
  const [hours, minutes] = start.split(":").map(Number);
  const end = hours * 60 + minutes + SESSION_MINUTES;
  const endHours = String(Math.floor(end / 60)).padStart(2, "0");
  const endMinutes = String(end % 60).padStart(2, "0");
  return `${start} – ${endHours}:${endMinutes}`;
}

/* ---------- booking rules ---------- */

// A slot is free if it exists, it is not the coach's day off,
// it is not taken, and it is not in the past.
function isSlotFree(coach, date, time) {
  if (!siteData.timeSlots.some((slot) => slot.time === time)) return false;
  if (date.getDay() === coach.dayOff) return false;
  if (coach.takenTimes.includes(time)) return false;
  const [hours, minutes] = time.split(":").map(Number);
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes);
  return start > new Date();
}

// The part added to an address to carry the booking to the next page.
function bookingQuery(coach, date, time) {
  return `?coach=${coach.id}&date=${dateKey(date)}&time=${time}`;
}

// Reads the booking from the address. Returns null if it is missing or not allowed.
function currentBooking() {
  const coach = findCoach(getParam("coach"));
  const day = getParam("date");
  const time = getParam("time");
  if (!coach || !day || !time) return null;
  const date = keyToDate(day);
  if (!isSlotFree(coach, date, time)) return null;
  return { coach: coach, date: date, time: time };
}
