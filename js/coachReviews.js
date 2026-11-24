
"use strict";

// Select elements
const reviewList = document.querySelector("#review-list");

const reviewForm = document.querySelector("#review-form");

// Get coach ID
const params = new URLSearchParams(window.location.search);

const coachId = Number(params.get("id"));

// Display reviews
function renderReviews() {

    reviewList.replaceChildren();

    const coachReviews = siteData.reviews.filter(function(review) {

        return review.coachId === coachId;

    });

    coachReviews.forEach(function(review) {

        const card = document.createElement("div");

        card.classList.add("reviewCard");

        const username = document.createElement("h3");
        username.textContent = review.username;

        const rating = document.createElement("p");
        rating.textContent = "★".repeat(review.rating);

        const comment = document.createElement("p");
        comment.textContent = review.comment;

        const date = document.createElement("small");
        date.textContent = review.date;

        card.append(username, rating, comment, date);

        reviewList.append(card);

    });

}

// Add a review
reviewForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const username = document.querySelector("#review-username").value.trim();

    const rating = Number(document.querySelector("#review-rating").value);

    const comment = document.querySelector("#review-comment").value.trim();

    if (!username || !comment || rating < 1 || rating > 5) {
        return;
    }

    const newReview = {

        id: Date.now(),
        coachId: coachId,
        username: username,
        rating: rating,
        comment: comment,
        date: new Date().toISOString().slice(0, 10)

    };

    siteData.reviews.push(newReview);

    renderReviews();

    reviewForm.reset();

});

// Initial display
renderReviews();
