"use strict";

const bookingId = getParam("booking");

function showNoBooking() {
  setText(".section-label", "NO BOOKING");
  setText(".success-card h1", "No booking found");
  setText(".success-description", "Choose a coach and a free slot to book a session.");
  setText("#success-coach", "—");
  setText("#success-date", "—");
  setText("#success-time", "");
  setText("#success-price", "—");
  setLinks(".success-secondary", "UserBrowseCoaches.html");
}

async function start() {
  const booking = await apiGet(`bookings.php?id=${encodeURIComponent(bookingId)}`);
  if (booking.status !== "booked") {
    showNoBooking();
    return;
  }
  const date = keyToDate(booking.date);
  setText("#success-coach", booking.coachName);
  setText("#success-date", `${longDate(date)} ${date.getFullYear()}`);
  setText("#success-time", ` · ${slotRange(booking.time, booking.minutes)}`);
  setText("#success-price", formatPrice(booking.total));
  setLinks(".success-secondary", `UserSeesCoachProfile.html?coach=${booking.coachId}`);
}

start().catch(showNoBooking);
