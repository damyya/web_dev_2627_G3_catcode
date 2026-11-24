
"use strict";

// SELECT HTML ELEMENTS
const coachList = document.querySelector("#coach-list");
const searchInput = document.querySelector("#search-input");
const specialtyFilter = document.querySelector("#specialty-filter");
const coachCount = document.querySelector("#coach-count");

// CREATE ONE COACH CARD
function createCoachCard(coach) {

    const li = document.createElement("li");

    li.classList.add("coachCard");
    li.dataset.id = coach.id;

    // Coach name
    const name = document.createElement("h3");
    name.textContent = coach.name;

    // Coach specialty
    const specialty = document.createElement("span");
    specialty.classList.add("specialty");
    specialty.textContent = coach.specialty;

    // Rating
    const rating = document.createElement("p");
    rating.classList.add("rating");
    rating.textContent = "★ " + coach.rating +
        " (" + coach.reviewsCount + " reviews)";

    // Biography
    const bio = document.createElement("p");
    bio.classList.add("bio");
    bio.textContent = coach.bio;

    // Price
    const price = document.createElement("p");
    price.classList.add("price");
    price.textContent = coach.price + " DZD / session";

    // Availability
    const status = document.createElement("span");

    if (coach.available) {
        status.textContent = "Available";
        status.classList.add("tag-ok");
    } else {
        status.textContent = "Unavailable";
        status.classList.add("tag-wait");
    }

    // Favorite button
    const favorite = document.createElement("button");
    favorite.type = "button";
    favorite.classList.add("favBtn");
    favorite.textContent = "♡";
    favorite.setAttribute("aria-label", "Add to favorites");

    favorite.addEventListener("click", function() {

        const isFavorite = favorite.classList.toggle("active");

        favorite.textContent = isFavorite ? "♥" : "♡";

    });

    // Profile button
    const profile = document.createElement("a");
    profile.classList.add("profileBtn");
    profile.textContent = "View Profile";
    profile.href = "UserSeesCoachProfile.html?id=" + coach.id;

    // Book button
    const book = document.createElement("a");
    book.classList.add("bookBtn");
    book.textContent = "Book Session";
    book.href = "UserSeesCoachAvailability.html?id=" + coach.id;
    book.classList.toggle("disabled", !coach.available);

    if (!coach.available) {
        book.addEventListener("click", function(event) {
            event.preventDefault();
        });
    }

    // Add elements to the card
    li.append(
        favorite,
        name,
        specialty,
        rating,
        bio,
        price,
        status,
        profile,
        book
    );

    return li;
}


// DISPLAY COACHES
function render(coaches) {

    coachList.replaceChildren();

    coaches.forEach(function(coach) {

        const card = createCoachCard(coach);

        coachList.append(card);

    });

    coachCount.textContent = coaches.length + " coaches found";

}


// FILTER COACHES
function filterCoaches() {

    const searchValue = searchInput.value.toLowerCase().trim();

    const specialtyValue = specialtyFilter.value;

    const filteredCoaches = siteData.coaches.filter(function(coach) {

        const matchesSearch =
            coach.name.toLowerCase().includes(searchValue) ||
            coach.specialty.toLowerCase().includes(searchValue);

        const matchesSpecialty =
            specialtyValue === "all" ||
            coach.specialty === specialtyValue;

        return matchesSearch && matchesSpecialty;

    });

    render(filteredCoaches);

}


// SEARCH EVENT
searchInput.addEventListener("input", filterCoaches);


// FILTER EVENT
specialtyFilter.addEventListener("change", filterCoaches);


// INITIAL DISPLAY
render(siteData.coaches);
