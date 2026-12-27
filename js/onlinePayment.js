"use strict";

const bookingId = getParam("booking");
let booking = null; // filled by the server
const form = document.querySelector("#payment-form");
const error = document.querySelector("#payment-error");
const payButton = document.querySelector(".complete-payment-button");
const cardNumber = document.querySelector("#card-number");
const expiryDate = document.querySelector("#expiry-date");
const cvvInput = document.querySelector("#cvv");
const cardHolder = document.querySelector("#card-holder");
const methodNote = document.querySelector("#method-note-text"); // optional: only if the HTML has it
const methodRadios = document.querySelectorAll('input[name="paymentMethod"]');

// Number of digits of the CVV for each method (the keys = the radio values)
const CVV_LENGTH = { Edahabia: 3, BNA: 3, Visa: 3 };

// What the client should know about each method (shown only if the HTML has #method-note-text)
const METHOD_NOTES = {
  Edahabia: "Edahabia card (Algérie Poste): after you pay, a one-time code (OTP) is sent to you by SMS to confirm the payment.",
  BNA: "BNA card: a CIB interbank card issued by BNA, valid for online payments in Algeria. A one-time SMS code (OTP) may be asked to confirm.",
  Visa: "Visa card: an international card. Your bank may ask you to confirm the payment with a code or in its app.",
};

/* ---------- small helpers ---------- */

function selectedMethod() {
  return document.querySelector('input[name="paymentMethod"]:checked').value;
}

// keeps the digits only, and no more than "max" of them
function onlyDigits(text, max) {
  return text.replace(/\D/g, "").slice(0, max);
}

// shows a message under the form (the same place as the errors of the button)
function showMessage(message) {
  error.textContent = message;
}

// removes the message, but not the "no session" message of a page without booking
function clearMessage() {
  if (booking) error.textContent = "";
}

/* ---------- show the booking ---------- */

function showNoBooking(message) {
  setText("#payment-coach-name", "No session selected");
  setText("#payment-session-date", "Please choose a free slot first.");
  setText("#payment-price", "—");
  setText("#payment-total", "—");
  setText("#amount-due", "—");
  error.textContent = message;
  payButton.disabled = true;
  setLinks(".payment-back-link", "UserBrowseCoaches.html");
}

async function loadBooking() {
  payButton.disabled = true;
  if (!bookingId) {
    showNoBooking("Please choose a free slot before paying.");
    return;
  }
  const data = await apiGet(`bookings.php?id=${encodeURIComponent(bookingId)}`);
  if (data.status !== "pending") {
    showNoBooking(data.status === "booked" ? "This booking is already paid."
      : "Your 15 minutes are over. Please choose the slot again.");
    return;
  }
  booking = data;
  const date = keyToDate(booking.date);
  const price = formatPrice(booking.total);
  setText("#payment-coach-name", booking.coachName);
  setText("#payment-session-date",
    `${longDate(date)} ${date.getFullYear()} · ${slotRange(booking.time, booking.minutes)}`);
  setText("#payment-price", price);
  setText("#payment-total", price);
  setText("#amount-due", price);
  setLinks(".payment-back-link",
    `bookingConfirmation.html?coach=${booking.coachId}&date=${booking.date}&time=${booking.time}`);
  payButton.disabled = false;
}

/* ---------- the chosen payment method ---------- */

// the CVV length and the note follow the method
function applyMethod() {
  const method = selectedMethod();
  const length = CVV_LENGTH[method];
  cvvInput.maxLength = length;
  cvvInput.value = cvvInput.value.slice(0, length);
  cvvInput.placeholder = "*".repeat(length);
  if (methodNote) methodNote.textContent = METHOD_NOTES[method];
  clearMessage();
}

methodRadios.forEach((radio) => radio.addEventListener("change", applyMethod));

/* ---------- help while typing: wrong characters are refused ---------- */

// card number: digits only, a space after every 4 digits
cardNumber.addEventListener("input", () => {
  const raw = cardNumber.value;
  const digits = onlyDigits(raw, 16);
  cardNumber.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");

  if (/[^\d\s]/.test(raw)) {
    showMessage("Card number: digits only (0-9).");
  } else if (selectedMethod() === "Visa" && digits !== "" && digits[0] !== "4") {
    showMessage("A Visa card number starts with 4.");
  } else {
    clearMessage();
  }
});

// expiry date: digits only, the "/" of MM/YY is added
expiryDate.addEventListener("input", () => {
  const raw = expiryDate.value;
  const digits = onlyDigits(raw, 4);
  expiryDate.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;

  const month = Number(digits.slice(0, 2));
  if (/[^\d/]/.test(raw)) {
    showMessage("Expiry date: digits only, format MM/YY.");
  } else if (digits.length >= 2 && (month < 1 || month > 12)) {
    showMessage("The month must be between 01 and 12.");
  } else {
    clearMessage();
  }
});

// CVV: digits only, and the length of the chosen method
cvvInput.addEventListener("input", () => {
  const raw = cvvInput.value;
  cvvInput.value = onlyDigits(raw, CVV_LENGTH[selectedMethod()]);

  if (/\D/.test(raw)) {
    showMessage("CVV: digits only (0-9).");
  } else {
    clearMessage();
  }
});

// name on the card: letters, spaces, apostrophes and hyphens only
cardHolder.addEventListener("input", () => {
  const raw = cardHolder.value;
  cardHolder.value = raw.replace(/[^\p{L}\s'’-]/gu, "");

  if (cardHolder.value !== raw) {
    showMessage("Name: letters only, no digits or symbols.");
  } else {
    clearMessage();
  }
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

form.addEventListener("submit", async (e) => {
  e.preventDefault(); // no reload
  if (!booking) return;

  const method = selectedMethod();
  const number = cardNumber.value.replaceAll(" ", "");
  const cvv = cvvInput.value;
  const cvvLength = CVV_LENGTH[method];
  const holder = cardHolder.value.trim();

  if (!/^\d{16}$/.test(number)) {
    showError("The card number must have 16 digits.", cardNumber);
  } else if (method === "Visa" && !number.startsWith("4")) {
    showError("A Visa card number starts with 4.", cardNumber);
  } else if (!isExpiryValid(expiryDate.value)) {
    showError("Enter a valid expiry date (MM/YY), not in the past.", expiryDate);
  } else if (cvv.length !== cvvLength) {
    showError(`The CVV must have ${cvvLength} digits.`, cvvInput);
  } else if (holder.length < 3) {
    showError("Enter the name written on the card (letters only).", cardHolder);
  } else {
    error.textContent = "";
    payButton.disabled = true;
    // SIMULATION: only the booking and the method are sent, never the card data.
    // A card number ending with 0000 plays a refused payment.
    try {
      await apiPost("payments.php",
        { booking: booking.id, method: method, simulate: number.endsWith("0000") ? "fail" : "" });
      window.location.href = `bookingSuccess.html?booking=${booking.id}`;
    } catch (problem) {
      error.textContent = problem.message;
      payButton.disabled = false;
    }
  }
});

/* ---------- first display ---------- */

applyMethod();
loadBooking().catch((problem) => showNoBooking(problem.message));