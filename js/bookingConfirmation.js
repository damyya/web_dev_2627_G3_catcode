"use strict";

const booking = currentBooking(); // read from the address
const confirmButton = document.querySelector("#confirm-button");

if (!booking) {
  // rule: nothing can be confirmed without a free slot
  setText("#coach-name", "No coach selected");
  setText("#coach-specialty", "");
  setText("#booking-date", "—");
  setText("#booking-time", "—");
  setText("#summary-coach", "No session selected");
  setText("#summary-price", "—");
  setText("#summary-total", "—");
  setText("#final-price", "—");
  setText("#booking-error", "Please choose a free slot first.");
  confirmButton.disabled = true;
  setLinks(".to-availability", "UserBrowseCoaches.html");
} else {
  const coach = booking.coach;
  const price = formatPrice(coach.price);
  const query = bookingQuery(coach, booking.date, booking.time);

  document.title = `Confirm Booking | ${coach.name} - ELVA`;
  setText("#coach-first-name", firstName(coach));
  setText("#coach-name", coach.name);
  setText("#coach-specialty", `${coach.specialty} Coach`);
  setText("#booking-date", `${longDate(booking.date)} ${booking.date.getFullYear()}`);
  setText("#booking-time", timeRange(booking.time));
  setText("#summary-coach", coach.name);
  setText("#summary-price", price);
  setText("#summary-total", price);
  setText("#final-price", price);
  setLinks(".to-availability", `UserSeesCoachAvailability.html?coach=${coach.id}`);

  confirmButton.addEventListener("click", () => {
    window.location.href = `onlinePayment.html${query}`;
  });
}
