"use strict";

const booking = currentBooking();

if (!booking) {
  setText(".section-label", "NO BOOKING");
  setText(".success-card h1", "No booking found");
  setText(".success-description", "Choose a coach and a free slot to book a session.");
  setText("#success-coach", "—");
  setText("#success-date", "—");
  setText("#success-time", "");
  setText("#success-price", "—");
  setLinks(".success-secondary", "UserBrowseCoaches.html");
} else {
  setText("#success-coach", booking.coach.name);
  setText("#success-date", `${longDate(booking.date)} ${booking.date.getFullYear()}`);
  setText("#success-time", ` · ${timeRange(booking.time)}`);
  setText("#success-price", formatPrice(booking.coach.price));
  setLinks(".success-secondary", `UserSeesCoachProfile.html?coach=${booking.coach.id}`);
}
