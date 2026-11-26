"use strict";

const PAGE_SIZE = 6;
const coach = currentCoach();
const grid = document.querySelector(".reviewsGrid");
const filters = document.querySelector(".reviewFilters");
const showMore = document.querySelector("#showMore");
const noReview = document.querySelector("#no-review");
const favoriteButton = document.querySelector(".favoriteButton");

let activeFilter = "all";
let visibleCount = PAGE_SIZE;

// "Maya R."  ->  "MR"
function initialsOf(name) {
  return name.split(" ").map((word) => word[0]).join("");
}

function createReview(review) {
  const card = makeElement("article", "reviewCard");
  card.dataset.rating = review.rating;

  const top = makeElement("div", "reviewTop");
  const person = makeElement("div", "reviewPerson");
  const text = makeElement("div");
  text.append(makeElement("h3", "", review.name), makeElement("span", "", review.date));
  person.append(makeElement("div", "reviewAvatar", initialsOf(review.name)), text);

  const stars = makeElement("div", "stars", starText(review.rating));
  stars.setAttribute("aria-label", `${review.rating} out of 5 stars`);
  top.append(person, stars);

  card.append(top, makeElement("p", "reviewText", review.text), makeElement("span", "reviewTag", review.tag));
  return card;
}

function render() {
  const reviews = siteData.reviews.filter((review) =>
    review.coachId === coach.id &&
    (activeFilter === "all" || review.rating === Number(activeFilter))
  );
  const shown = reviews.slice(0, visibleCount);
  grid.replaceChildren(...shown.map(createReview));

  // total number of ratings for this filter (ratingCounts = [5, 4, 3, 2, 1])
  const total = activeFilter === "all" ? reviewTotal(coach) : coach.ratingCounts[5 - Number(activeFilter)];
  setText(".reviewCountText", `Showing ${shown.length} of ${total}`);
  noReview.hidden = reviews.length > 0;
  showMore.hidden = reviews.length <= visibleCount;
}

// The five bars of the rating summary
function fillBreakdown() {
  document.querySelectorAll(".ratingRow").forEach((row, i) => {
    const count = coach.ratingCounts[i];
    row.querySelector("small").textContent = count;
    // the only size written by JavaScript: the bar length IS the data
    row.querySelector(".ratingBar span").style.width = `${Math.round((count / reviewTotal(coach)) * 100)}%`;
  });
}

/* ---------- events ---------- */

filters.addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  filters.querySelectorAll(".filter").forEach((filter) => {
    filter.classList.toggle("active", filter === button);
  });
  activeFilter = button.dataset.filter;
  visibleCount = PAGE_SIZE;
  render();
});

showMore.addEventListener("click", () => {
  visibleCount += PAGE_SIZE;
  render();
});

favoriteButton.addEventListener("click", () => {
  const isFavorite = favoriteButton.classList.toggle("favorited");
  favoriteButton.textContent = isFavorite ? "♥" : "♡";
});

// rule: a review can only be written after a session
document.querySelectorAll(".leave-review").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    link.textContent = "Available after your session";
  });
});

/* ---------- first display ---------- */

const rating = averageRating(coach);
document.title = `Reviews | ${coach.name} - ELVA`;
setText(".coachAvatar", coach.initials);
setText("#coach-name", coach.name);
setText("#coach-rating", rating.toFixed(1));
setText(".reviewCount", `(${reviewTotal(coach)} reviews)`);
setText("#coach-languages", `◉ ${coach.languages}`);
setText("#intro-name", `about ${firstName(coach)}.`);
setText(".bigRating strong", rating.toFixed(1));
setText(".bigRating span", starText(rating));
setText(".bigRating small", `${reviewTotal(coach)} reviews`);
setText("#stat-years", `${coach.years}+`);
setText("#stat-clients", `${coach.clients}+`);
setText(".bookingCard h2", `Book a session with ${firstName(coach)}.`);
setText(".reviewsIntro p",
  `Honest words from people who trained with ${firstName(coach)}, so you can book with confidence.`);
setText(".bookingCard p",
  `Book your sessions with ${firstName(coach)} and take the first step towards feeling your best.`);

setLinks(".to-profile", `UserSeesCoachProfile.html?coach=${coach.id}`);
setLinks(".to-availability", `UserSeesCoachAvailability.html?coach=${coach.id}`);
setLinks(".to-reviews", `UserSeesCoachReviews.html?coach=${coach.id}`);

fillBreakdown();
render();
