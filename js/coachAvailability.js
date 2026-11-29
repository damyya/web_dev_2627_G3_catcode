"use strict";

const coach = currentCoach();
const grid = document.querySelector(".calendar-grid");
const timeCard = document.querySelector(".time-card");
const [previousButton, nextButton] = document.querySelectorAll(".month-buttons button");
const bookLink = document.querySelector(".session-card .confirm-button");

/* ---------- dates ---------- */

function addDays(date, count) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + count);
}

function mondayOf(date) {
  const daysAfterMonday = (date.getDay() + 6) % 7;
  return addDays(date, -daysAfterMonday);
}

function weekDays(monday) {
  return [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(monday, i));
}

function freeTimes(date) {
  return siteData.timeSlots
    .map((slot) => slot.time)
    .filter((time) => isSlotFree(coach, date, time));
}

function firstFreeDay(monday) {
  return weekDays(monday).find((date) => freeTimes(date).length > 0);
}

/* ---------- state ---------- */

const currentWeek = mondayOf(new Date());
let weekStart = currentWeek;
if (!firstFreeDay(weekStart)) weekStart = addDays(weekStart, 7); // nothing left this week

let selectedDay = firstFreeDay(weekStart);
let selectedTime = "";

/* ---------- build the elements ---------- */

function createRadio(name, value, checked, disabled) {
  const input = makeElement("input");
  input.type = "radio";
  input.name = name;
  input.value = value;
  input.checked = checked;
  input.disabled = disabled;
  return input;
}

function createDay(date) {
  const free = freeTimes(date).length > 0;
  const selected = selectedDay !== undefined && dateKey(date) === dateKey(selectedDay);
  const label = makeElement("label", free ? "day available" : "day unavailable");
  label.classList.toggle("selected", selected);
  label.append(createRadio("date", dateKey(date), selected, !free), makeElement("span", "", String(date.getDate())));
  return label;
}

function createSlot(slot) {
  const free = selectedDay !== undefined && isSlotFree(coach, selectedDay, slot.time);
  const selected = slot.time === selectedTime;
  const label = makeElement("label", "time-slot");
  label.classList.toggle("taken", !free);
  label.classList.toggle("selected-time", selected);
  label.append(createRadio("time", slot.time, selected, !free), makeElement("span", "", slot.time));
  return label;
}

/* ---------- show ---------- */

function renderCalendar() {
  grid.querySelectorAll(".day").forEach((day) => day.remove()); // keep Mon...Sun
  grid.append(...weekDays(weekStart).map(createDay));

  const shown = selectedDay || weekStart;
  setText(".calendar-header h3", `${MONTH_NAMES[shown.getMonth()]} ${shown.getFullYear()}`);
  previousButton.disabled = weekStart <= currentWeek; // no booking in the past
}

function renderTimes() {
  ["morning", "afternoon", "evening"].forEach((period) => {
    const slots = siteData.timeSlots.filter((slot) => slot.period === period);
    document.querySelector(`#slots-${period}`).replaceChildren(...slots.map(createSlot));
  });
}

function renderSession() {
  if (!selectedDay) {
    setText(".calendar-note", "No free slot this week. Try the next one.");
    setText(".session-card h3", "No slot selected");
    setText(".session-time", "—");
    bookLink.removeAttribute("href"); // the button cannot be used
    return;
  }
  const count = freeTimes(selectedDay).length;
  setText(".calendar-note", `${longDate(selectedDay)} · ${count} free ${count === 1 ? "slot" : "slots"}`);
  setText(".session-card h3", longDate(selectedDay));
  setText(".session-time", timeRange(selectedTime));
  bookLink.href = `bookingConfirmation.html${bookingQuery(coach, selectedDay, selectedTime)}`;
}

function render() {
  if (selectedDay) {
    const times = freeTimes(selectedDay);
    if (!times.includes(selectedTime)) selectedTime = times[0];
  }
  renderCalendar();
  renderTimes();
  renderSession();
}

/* ---------- events ---------- */

grid.addEventListener("change", (e) => {
  selectedDay = keyToDate(e.target.value);
  render();
  grid.querySelector("input:checked").focus(); // keep the keyboard position
});

timeCard.addEventListener("change", (e) => {
  selectedTime = e.target.value;
  render();
  timeCard.querySelector("input:checked").focus();
});

function changeWeek(days) {
  weekStart = addDays(weekStart, days);
  selectedDay = firstFreeDay(weekStart);
  render();
}

previousButton.addEventListener("click", () => changeWeek(-7));
nextButton.addEventListener("click", () => changeWeek(7));

/* ---------- first display ---------- */

document.title = `Availability | ${coach.name} - ELVA`;
setText(".avatar", coach.initials);
setText("#coach-name", coach.name);
setText("#coach-rating", averageRating(coach).toFixed(1));
setText("#review-count", `(${reviewTotal(coach)} reviews)`);
setText("#coach-first-name", firstName(coach));
setText(".session-type", `Online · with ${coach.name}`);

setLinks(".to-profile", `UserSeesCoachProfile.html?coach=${coach.id}`);
setLinks(".to-availability", `UserSeesCoachAvailability.html?coach=${coach.id}`);
setLinks(".to-reviews", `UserSeesCoachReviews.html?coach=${coach.id}`);

render();
