"use strict";

const booking = currentBooking();
const form = document.querySelector("#payment-form");
const error = document.querySelector("#payment-error");
const payButton = document.querySelector(".complete-payment-button");
const cardNumber = document.querySelector("#card-number");
const expiryDate = document.querySelector("#expiry-date");

/* ---------- show the booking ---------- */

if (!booking) {
  setText("#payment-coach-name", "No session selected");
  setText("#payment-session-date", "Please choose a free slot first.");
  setText("#payment-price", "—");
  setText("#payment-total", "—");
  setText("#amount-due", "—");
  error.textContent = "Please choose a free slot before paying.";
  payButton.disabled = true;
  setLinks(".payment-back-link", "UserBrowseCoaches.html");
} else {
  const price = formatPrice(booking.coach.price);
  setText("#payment-coach-name", booking.coach.name);
  setText("#payment-session-date",
    `${longDate(booking.date)} ${booking.date.getFullYear()} · ${timeRange(booking.time)}`);
  setText("#payment-price", price);
  setText("#payment-total", price);
  setText("#amount-due", price);
  setLinks(".payment-back-link",
    `bookingConfirmation.html${bookingQuery(booking.coach, booking.date, booking.time)}`);
}

/* ---------- help while typing ---------- */

// keeps the digits only and adds a space every 4 digits
cardNumber.addEventListener("input", () => {
  const digits = cardNumber.value.replace(/\D/g, "").slice(0, 16);
  cardNumber.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
});

// adds the "/" of MM/YY
expiryDate.addEventListener("input", () => {
  const digits = expiryDate.value.replace(/\D/g, "").slice(0, 4);
  expiryDate.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
});

/* ---------- checks ---------- */

// true if the format is MM/YY and the month is not over
function isExpiryValid(value) {
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) return false;
  const [month, year] = value.split("/").map(Number);
  const firstDayAfter = new Date(2000 + year, month, 1);
  return firstDayAfter > new Date();
}

function showError(message, field) {
  error.textContent = message;
  field.focus(); // the page scrolls to the wrong field
}

form.addEventListener("submit", (e) => {
  e.preventDefault(); // no reload
  if (!booking) return;

  const method = document.querySelector('input[name="paymentMethod"]:checked').value;
  const number = cardNumber.value.replaceAll(" ", "");
  const cvv = form.elements.cvv.value;
  const holder = form.elements.cardHolder.value.trim();

  if (!/^\d{16}$/.test(number)) {
    showError("The card number must have 16 digits.", cardNumber);
  } else if (method === "Visa" && !number.startsWith("4")) {
    showError("A Visa card number starts with 4.", cardNumber);
  } else if (!isExpiryValid(expiryDate.value)) {
    showError("Enter a valid expiry date (MM/YY), not in the past.", expiryDate);
  } else if (!/^\d{3,4}$/.test(cvv)) {
    showError("The CVV must have 3 or 4 digits.", form.elements.cvv);
  } else if (holder.length < 3) {
    showError("Enter the name written on the card.", form.elements.cardHolder);
  } else {
    error.textContent = "";
    // card data is never put in the address, only the booking
    window.location.href =
      `bookingSuccess.html${bookingQuery(booking.coach, booking.date, booking.time)}`;
  }
});
