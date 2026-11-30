"use strict";

// ELVA | reviews.js (only for the page that shows the reviews)
// Load order in the HTML (all with defer): data.js, then this file.
//   1. create*() : builds ONE review element from ONE object
//   2. render*() : writes the list (data.js reviews + ratings saved in the browser)
// The reviews of data.js are called siteData.testimonials
// (siteData.reviews is another list, in the coach section).

const reviewContainer = document.querySelector("#reviews-list");
const reviewsCount = document.querySelector("#reviews-count");

// ---------------------------------------------------------------- 1. CREATE ELEMENTS
function make(tag, className, text) {
  const element = document.createElement(tag);

  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;

  return element;
}

function createReview(review) {
  const article = make("article", "review");

  article.dataset.id = review.id;
  article.setAttribute("aria-label", "Review by " + review.author);

  if (review.style) {
    article.classList.add(review.style);
  }

  const stars = make("div", "stars", "★★★★★");
  stars.setAttribute("aria-label", "5 stars");

  const content = make("div");
  content.append(
    stars,
    make("p", "", "“" + review.quote + "”")
  );

  const author = make("div", "", review.author);
  author.append(make("small", "", review.role));

  const who = make("div", "who");
  who.append(
    make("span", "avatar", review.initials),
    author
  );

  article.append(content, who);

  return article;
}

// A rating saved by the rating form becomes a review like the others
function ratingToReview(rating) {
  const name = rating.firstName || "ELVA member";

  return {
    id: rating.id,
    quote: rating.comment || "Rated a coaching session.",
    author: name,
    role: "Member",
    initials: name.charAt(0).toUpperCase(),
    style: ""
  };
}

// ---------------------------------------------------------------- 2. RENDER
function readSavedRatings() {
  try {
    return JSON.parse(localStorage.getItem("elvaRatings") || "[]");
  } catch (error) {
    return []; // storage blocked or broken: show only the data.js reviews
  }
}

function renderReviews() {
  if (!reviewContainer) return;

  // Safe even if data.js has no testimonials list
  const sampleReviews = Array.isArray(siteData.testimonials)
    ? siteData.testimonials
    : [];

  const savedReviews = readSavedRatings().map(ratingToReview);
  const allReviews = sampleReviews.concat(savedReviews);

  if (reviewsCount) {
    reviewsCount.textContent = "(" + sampleReviews.length + " sample reviews)";
  }

  reviewContainer.replaceChildren(...allReviews.map(createReview));
}

renderReviews();
