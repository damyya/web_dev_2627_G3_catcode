
"use strict";

// Get coach ID
const params = new URLSearchParams(window.location.search);

const coachId = Number(params.get("id"));

// Select HTML elements
const slotList = document.querySelector("#slot-list");

const bookingMessage = document.querySelector("#booking-message");

// Find available slots
const slots = siteData.availability.filter(function(slot) {

    return slot.coachId === coachId;

});

// Display slots
slots.forEach(function(slot) {

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = slot.date + " - " + slot.time;

    button.disabled = !slot.available;

    button.classList.add("slot");

    button.addEventListener("click", function() {

        if (slot.available) {

            slot.available = false;

            button.disabled = true;

            bookingMessage.textContent =
                "Your session has been booked successfully!";

        }

    });

    slotList.append(button);

});

button.addEventListener("click", function() {

    if (!slot.available) {
        return;
    }

    // Prepare confirmation page URL
    const confirmationURL = new URL(
        "bookingConfirmation.html",
        window.location.href
    );

    // Send selected booking information
    confirmationURL.searchParams.set("coachId", coachId);
    confirmationURL.searchParams.set("date", slot.date);
    confirmationURL.searchParams.set("time", slot.time);

    // Remember the availability page
    confirmationURL.searchParams.set(
        "return",
        window.location.href
    );

    // Navigate to confirmation page
    window.location.href = confirmationURL.href;

});
