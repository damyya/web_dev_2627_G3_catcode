 "use strict";

const reviewContainer = document.querySelector("#reviews-list");

function createReview(review) {
  const article = document.createElement("article");
  article.classList.add("review");
  article.dataset.id = review.id;
  article.setAttribute("aria-label", "Review by " + review.author);
  if (review.style) {
    article.classList.add(review.style);
  }

  const content = document.createElement("div");
  const stars = document.createElement("div");
  stars.classList.add("stars");
  stars.setAttribute("aria-label", "5 stars");
  stars.textContent = "★★★★★";

  const quote = document.createElement("p");
  quote.textContent = "“" + review.quote + "”";
  content.append(stars, quote);

  const who = document.createElement("div");
  who.classList.add("who");
  const avatar = document.createElement("span");
  avatar.classList.add("avatar");
  avatar.textContent = review.initials;

  const author = document.createElement("div");
  author.textContent = review.author;
  const role = document.createElement("small");
  role.textContent = review.role;
  author.append(role);
  who.append(avatar, author);
  article.append(content, who);

  return article;
}

function renderReviews() {
  if (!reviewContainer) return;
  reviewContainer.textContent = "";
  const countElement = document.querySelector("#reviews-count");
  if (countElement) {
    countElement.textContent = "(" + siteData.reviews.length + " sample reviews)";
  }

  siteData.reviews.forEach(function (review) {
    reviewContainer.append(createReview(review));
  });

  const savedRatings = JSON.parse(localStorage.getItem("elvaRatings") || "[]");
  savedRatings.forEach(function (rating) {
    const extraReview = {
      id: rating.id,
      quote: rating.comment || "Rated a coaching session.",
      author: rating.firstName || "ELVA member",
      role: "Member",
      initials: (rating.firstName || "E").charAt(0).toUpperCase(),
      style: ""
    };
    reviewContainer.append(createReview(extraReview));
  });
}

renderReviews();
