"use strict";
// ELVA | rating.js  (only for the rating page)
// Load order in the HTML (all with defer): data.js, the shared account helpers, this file.
//   1. READ   : small functions that read the form
//   2. CHECKS : checkRating() returns the problem as a sentence, or ""
//   3. EVENTS : submit -> read, check, save, thank the user
// Demo only: the ratings are kept in this browser (localStorage). The reviews page shows them. PHP + MySQL will keep them later.

// ---------------------------------------------------------------- 1. READ
const RATINGS_KEY = "elvaRatings";

const ratingForm = document.querySelector("#rating-form");
const ratingMessage = document.querySelector("#rating-message");

// The value of the chosen radio button of this name, or "" if none is chosen
function checkedValue(name) {
  const input = ratingForm.querySelector('input[name="' + name + '"]:checked');
  return input ? input.value : "";
}

function checkedValues(name) {
  return Array.from(ratingForm.querySelectorAll('input[name="' + name + '"]:checked')).map(function (input) {
    return input.value;
  });
}

function readRating() {
  const user = getCurrentUser();
  return {
    id: Date.now(),
    firstName: user && user.name ? user.name.split(" ")[0] : "ELVA member",
    overall: Number(checkedValue("overall")),
    punctuality: checkedValue("punctuality"),
    clarity: checkedValue("clarity"),
    motivation: checkedValue("motivation"),
    tags: checkedValues("tags"),
    comment: ratingForm.elements.comment.value.trim(),
    recommend: checkedValue("recommend")
  };
}

function readSavedRatings() {
  try {
    return JSON.parse(localStorage.getItem(RATINGS_KEY) || "[]");
  } catch (error) {
    return [];
  }
}

// ---------------------------------------------------------------- 2. CHECKS
function checkRating(rating) {
  if (!rating.overall || rating.recommend === "") return "Please select an overall rating and answer the recommendation question.";
  return "";
}

// ---------------------------------------------------------------- 3. EVENTS
if (ratingForm) {
  ratingForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const rating = readRating();

    const problem = checkRating(rating);
    if (problem) {
      showMessage(ratingMessage, problem, true);
      return;
    }

    const ratings = readSavedRatings();
    ratings.push(rating);                                       // 1. change the data
    try {
      localStorage.setItem(RATINGS_KEY, JSON.stringify(ratings));
    } catch (error) {
      showMessage(ratingMessage, "Your rating could not be saved in this browser.", true);
      return;
    }
    showMessage(ratingMessage, "Thank you. Your rating has been saved in this browser.", false);   // 2. tell the user
    ratingForm.reset();
  });
}