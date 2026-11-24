
"use strict";

// GET SELECTED BOOKING INFORMATION FROM URL
const params = new URLSearchParams(window.location.search);

const coachId = Number(params.get("coachId"));
const selectedDate = params.get("date");
const selectedTime = params.get("time");

// FIND THE COACH
const coach = siteData.coaches.find(function(item) {
    return item.id === coachId;
});

// SELECT HTML ELEMENTS
const coachName = document.querySelector("#coach-name");
const coachSpecialty = document.querySelector("#coach-specialty");
const bookingDate = document.querySelector("#booking-date");
const bookingTime = document.querySelector("#booking-time");
const bookingPrice = document.querySelector("#booking-price");
const bookingTotal = document.querySelector("#booking-total");

const confirmButton = document.querySelector("#confirm-button");
const backButton = document.querySelector("#back-button");
const errorMessage = document.querySelector("#booking-error");

// FIND THE SELECTED SLOT
const selectedSlot = siteData.availability.find(function(slot) {
    return slot.coachId === coachId &&
           slot.date === selectedDate &&
           slot.time === selectedTime;
});

// FORMAT DATE
function formatDate(dateString) {

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

}


// DISPLAY BOOKING INFORMATION
if (coach && selectedSlot && selectedSlot.available) {

    coachName.textContent = coach.name;

    coachSpecialty.textContent = coach.specialty;

    bookingDate.textContent = formatDate(selectedDate);

    bookingTime.textContent = selectedTime;

    bookingPrice.textContent = coach.price + " DA";

    bookingTotal.textContent = coach.price + " DA";

} else {

    errorMessage.textContent =
        "This booking information is invalid or the selected slot is no longer available.";

    confirmButton.disabled = true;

}


// BACK TO AVAILABILITY
backButton.addEventListener("click", function(event) {

    event.preventDefault();

    const returnUrl = params.get("return");

    if (returnUrl) {
        window.location.href = returnUrl;
    } else {
        window.history.back();
    }

});


// CONFIRM BOOKING
confirmButton.addEventListener("click", function() {

    if (!coach || !selectedSlot || !selectedSlot.available) {
        errorMessage.textContent = "This slot is no longer available.";
        return;
    }

    // CREATE BOOKING OBJECT
    const newBooking = {

        id: Date.now(),

        coachId: coach.id,
        coachName: coach.name,

        date: selectedDate,
        time: selectedTime,

        price: coach.price,

        status: "Confirmed"

    };


    // GET EXISTING BOOKINGS
    const bookings = JSON.parse(
        localStorage.getItem("elvaBookings") || "[]"
    );


    // SAVE NEW BOOKING
    bookings.push(newBooking);

    localStorage.setItem(
        "elvaBookings",
        JSON.stringify(bookings)
    );


    // SAVE BOOKED SLOT
    const bookedSlots = JSON.parse(
        localStorage.getItem("elvaBookedSlots") || "[]"
    );

    bookedSlots.push({
        coachId: coach.id,
        date: selectedDate,
        time: selectedTime
    });

    localStorage.setItem(
        "elvaBookedSlots",
        JSON.stringify(bookedSlots)
    );


    // GO TO SUCCESS PAGE
    const successURL = new URL("bookingSuccess.html", window.location.href);

    successURL.searchParams.set("coachName", coach.name);
    successURL.searchParams.set("date", selectedDate);
    successURL.searchParams.set("time", selectedTime);
    successURL.searchParams.set("price", coach.price);

    window.location.href = successURL.href;

});
