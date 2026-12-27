"use strict";

const coachId = getParam("coach");
const date = getParam("date");
const time = getParam("time");
const confirmButton = document.querySelector("#confirm-button");

// rule: nothing can be confirmed without a free slot
function showNoBooking(message) {
  setText("#coach-name", "No session selected");
  setText("#coach-specialty", "");
  setText("#booking-date", "—");
  setText("#booking-time", "—");
  setText("#summary-coach", "No session selected");
  setText("#summary-price", "—");
  setText("#summary-total", "—");
  setText("#final-price", "—");
  setText("#booking-error", message);
  confirmButton.disabled = true;
  setLinks(".to-availability", coachId
    ? `UserSeesCoachAvailability.html?coach=${encodeURIComponent(coachId)}`
    : "UserBrowseCoaches.html");
}

async function start() {
  confirmButton.disabled = true;
  if (!coachId || !date || !time) {
    showNoBooking("Please choose a free slot first.");
    return;
  }

  const data = await apiGet(`availability.php?coach=${encodeURIComponent(coachId)}&week=${encodeURIComponent(date)}`);
  const day = data.days.find((d) => d.date === date);
  const slot = day && day.slots.find((s) => s.time === time && s.free);
  const coach = data.coach;

  // the slot can be "not free" because it is already held by this client: the server decides on click
  const shown = slot || (day && day.slots.find((s) => s.time === time));
  if (!shown) {
    showNoBooking("This slot does not exist. Please choose another one.");
    return;
  }

  const day1 = keyToDate(date);
  const price = formatPrice(shown.price);
  document.title = `Confirm Booking | ${coach.name} - ELVA`;
  setText("#coach-first-name", coach.name.split(" ")[0]);
  setText("#coach-name", coach.name);
  setText("#coach-specialty", `${coach.specialty} Coach`);
  setText("#booking-date", `${longDate(day1)} ${day1.getFullYear()}`);
  setText("#booking-time", slotRange(time, shown.minutes));
  setText("#summary-coach", coach.name);
  setText("#summary-price", price);
  setText("#summary-total", price);
  setText("#final-price", price);
  setLinks(".to-availability", `UserSeesCoachAvailability.html?coach=${coach.id}`);
  confirmButton.disabled = false;
}

confirmButton.addEventListener("click", async () => {
  confirmButton.disabled = true;
  setText("#booking-error", "");
  try {
    const booking = await apiPost("bookings.php", { action: "create", coach: coachId, date: date, time: time });
    window.location.href = `onlinePayment.html?booking=${booking.id}`;
  } catch (error) {
    setText("#booking-error", error.message);
    confirmButton.disabled = false;
  }
});

start().catch((error) => showNoBooking(error.message));
