
"use strict";

// ELVA | reviews.js
// Displays sample reviews from data.js
// and ratings saved by users in localStorage.

// ----------------------------------------------------------------
// 1. ELEMENTS

const reviewContainer = document.querySelector("#reviews-list");
const reviewsCount = document.querySelector("#reviews-count");

// ----------------------------------------------------------------
// 2. CREATE ELEMENTS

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

// ----------------------------------------------------------------
// 3. CONVERT RATINGS INTO REVIEWS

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

// ----------------------------------------------------------------
// 4. READ SAVED RATINGS

function readSavedRatings() {
  try {
    return JSON.parse(localStorage.getItem("elvaRatings") || "[]");
  } catch (error) {
    return [];
  }
}

// ----------------------------------------------------------------
// 5. DISPLAY REVIEWS

function renderReviews() {
  if (!reviewContainer) return;

  const sampleReviews = Array.isArray(siteData.testimonials)
    ? siteData.testimonials
    : [];

  const savedReviews = readSavedRatings().map(ratingToReview);

  const allReviews = sampleReviews.concat(savedReviews);

  if (reviewsCount) {
    reviewsCount.textContent =
      "(" + sampleReviews.length + " sample reviews)";
  }

  reviewContainer.replaceChildren(...allReviews.map(createReview));
}

// ----------------------------------------------------------------
// 6. INITIALIZE

renderReviews();
