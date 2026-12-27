"use strict";

const coachId = getParam("coach");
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

function hasFreeSlot(day) {
  return day.slots.some((slot) => slot.free);
}

/* ---------- state ---------- */

const currentWeek = mondayOf(new Date());
let weekStart = currentWeek;
let coach = null;
let days = [];            // the 7 days of the week, from the server
let selectedDay = null;   // one object of days
let selectedTime = "";

/* ---------- load ---------- */

async function loadWeek() {
  const data = await apiGet(`availability.php?coach=${encodeURIComponent(coachId)}&week=${dateKey(weekStart)}`);
  coach = data.coach;
  days = data.days;
  selectedDay = days.find(hasFreeSlot) || null;
  selectedTime = "";
  renderCoach();
  render();
}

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

function createDay(day) {
  const free = hasFreeSlot(day);
  const selected = day === selectedDay;
  const label = makeElement("label", free ? "day available" : "day unavailable");
  label.classList.toggle("selected", selected);
  label.append(createRadio("date", day.date, selected, !free),
    makeElement("span", "", String(keyToDate(day.date).getDate())));
  return label;
}

function createSlot(slot) {
  const selected = slot.time === selectedTime;
  const label = makeElement("label", "time-slot");
  label.classList.toggle("taken", !slot.free);
  label.classList.toggle("selected-time", selected);
  label.append(createRadio("time", slot.time, selected, !slot.free), makeElement("span", "", slot.time));
  return label;
}

/* ---------- show ---------- */

function renderCoach() {
  document.title = `Availability | ${coach.name} - ELVA`;
  setText(".coach-avatar", nameInitials(coach.name));
  setText("#coach-name", coach.name);
  setText("#coach-rating", coach.rating === null ? "New" : coach.rating.toFixed(1));
  setText("#review-count", `(${coach.reviews} reviews)`);
  setText("#coach-first-name", coach.name.split(" ")[0]);
  setText(".session-type", `Online · with ${coach.name}`);
  setLinks(".to-profile", `UserSeesCoachProfile.html?coach=${coach.id}`);
  setLinks(".to-availability", `UserSeesCoachAvailability.html?coach=${coach.id}`);
  setLinks(".to-reviews", `UserSeesCoachReviews.html?coach=${coach.id}`);
}

function renderCalendar() {
  grid.querySelectorAll(".day").forEach((day) => day.remove()); // keep Mon...Sun
  grid.append(...days.map(createDay));

  const shown = selectedDay ? keyToDate(selectedDay.date) : weekStart;
  setText(".calendar-header h3", `${MONTH_NAMES[shown.getMonth()]} ${shown.getFullYear()}`);
  previousButton.disabled = weekStart <= currentWeek; // no booking in the past
}

function renderTimes() {
  const slots = selectedDay ? selectedDay.slots : [];
  const periods = {
    morning: slots.filter((s) => s.time < "12:00"),
    afternoon: slots.filter((s) => s.time >= "12:00" && s.time < "17:00"),
    evening: slots.filter((s) => s.time >= "17:00")
  };
  Object.keys(periods).forEach((period) => {
    document.querySelector(`#slots-${period}`).replaceChildren(...periods[period].map(createSlot));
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
  const date = keyToDate(selectedDay.date);
  const slot = selectedDay.slots.find((s) => s.time === selectedTime);
  const count = selectedDay.slots.filter((s) => s.free).length;
  setText(".calendar-note", `${longDate(date)} · ${count} free ${count === 1 ? "slot" : "slots"}`);
  setText(".session-card h3", longDate(date));
  setText(".session-time", slotRange(slot.time, slot.minutes));
  setText(".info-pill strong", `${slot.minutes} minutes`);
  bookLink.href = `bookingConfirmation.html?coach=${coach.id}&date=${selectedDay.date}&time=${slot.time}`;
}

function render() {
  if (selectedDay) {
    const free = selectedDay.slots.filter((s) => s.free);
    if (!free.some((s) => s.time === selectedTime)) selectedTime = free[0].time;
  }
  renderCalendar();
  renderTimes();
  renderSession();
}

/* ---------- events ---------- */

grid.addEventListener("change", (e) => {
  selectedDay = days.find((day) => day.date === e.target.value);
  render();
  grid.querySelector("input:checked").focus(); // keep the keyboard position
});

timeCard.addEventListener("change", (e) => {
  selectedTime = e.target.value;
  render();
  timeCard.querySelector("input:checked").focus();
});

function showProblem(error) {
  setText(".calendar-note", error.message);
  bookLink.removeAttribute("href");
}

function changeWeek(count) {
  weekStart = addDays(weekStart, count);
  loadWeek().catch(showProblem);
}

previousButton.addEventListener("click", () => changeWeek(-7));
nextButton.addEventListener("click", () => changeWeek(7));

/* ---------- first display ---------- */

async function start() {
  await loadWeek();
  if (!selectedDay) { // nothing left this week
    weekStart = addDays(weekStart, 7);
    await loadWeek();
  }
}

bookLink.removeAttribute("href");
start().catch(showProblem);
