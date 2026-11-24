
"use strict";

// GET BOOKING INFORMATION FROM URL
const params = new URLSearchParams(window.location.search);

// SELECT HTML ELEMENTS
const successCoach = document.querySelector("#success-coach");
const successDate = document.querySelector("#success-date");
const successTime = document.querySelector("#success-time");
const successPrice = document.querySelector("#success-price");

// FORMAT DATE
const dateString = params.get("date");

let formattedDate = "-";

if (dateString) {

    const date = new Date(dateString + "T00:00:00");

    formattedDate = date.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

}

// DISPLAY CONFIRMED BOOKING
successCoach.textContent = params.get("coachName") || "-";

successDate.textContent = formattedDate;

successTime.textContent = params.get("time") || "-";

successPrice.textContent = (params.get("price") || "0") + " DA";
