
"use strict";

// Get coach ID from URL
const params = new URLSearchParams(window.location.search);

const coachId = Number(params.get("id"));

// Find coach
const coach = siteData.coaches.find(function(item) {

    return item.id === coachId;

});

// Display coach information
if (coach) {

    document.querySelector("#coach-name").textContent = coach.name;

    document.querySelector("#coach-specialty").textContent = coach.specialty;

    document.querySelector("#coach-rating").textContent = coach.rating;

    document.querySelector("#coach-bio").textContent = coach.bio;

    document.querySelector("#coach-price").textContent =
        coach.price + " DZD";

} else {

    document.querySelector("#coach-name").textContent =
        "Coach not found";

}
