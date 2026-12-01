
"use strict";

// ELVA | rating.js
// Only logged-in users can access the rating page.
// Load order: data.js, account-helpers.js, rating.js.

// ----------------------------------------------------------------
// 1. CONSTANTS

const RATINGS_KEY = "elvaRatings";
const LOGIN_PAGE = "login.html";

const LOGIN_REQUIRED =
  "You must log in with your ELVA account to rate your coach. Redirecting to login...";

// ----------------------------------------------------------------
// 2. ELEMENTS

const ratingForm = document.querySelector("#rating-form");
const ratingMessage = document.querySelector("#rating-message");

// ----------------------------------------------------------------
// 3. LOGIN CHECK

function requireLogin() {

  // Check if a user is currently logged in.
  if (getCurrentUser()) {
    return true;
  }

  // Display a message using ELVA's existing message function.
  if (ratingMessage) {
    showMessage(ratingMessage, LOGIN_REQUIRED, true);

    ratingMessage.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }

  // Disable the rating form.
  if (ratingForm) {
    ratingForm.querySelectorAll("input, textarea, button")
      .forEach(function (field) {
        field.disabled = true;
      });
  }

  // Redirect to the login page after 2 seconds.
  setTimeout(function () {
    window.location.replace(LOGIN_PAGE);
  }, 2000);

  return false;
}

// ----------------------------------------------------------------
// 4. READ FORM DATA

// Get the selected radio button value.
function checkedValue(name) {

  const input = ratingForm.querySelector(
    'input[name="' + name + '"]:checked'
  );

  return input ? input.value : "";
}

// Get all selected checkbox values.
function checkedValues(name) {

  return Array.from(
    ratingForm.querySelectorAll(
      'input[name="' + name + '"]:checked'
    )
  ).map(function (input) {
    return input.value;
  });
}

// Read all rating information.
function readRating() {

  const user = getCurrentUser();

  return {
    id: Date.now(),

    firstName: user && user.name
      ? user.name.split(" ")[0]
      : "ELVA member",

    overall: Number(checkedValue("overall")),

    punctuality: checkedValue("punctuality"),

    clarity: checkedValue("clarity"),

    motivation: checkedValue("motivation"),

    tags: checkedValues("tags"),

    comment: ratingForm.elements.comment.value.trim(),

    recommend: checkedValue("recommend")
  };
}

// ----------------------------------------------------------------
// 5. READ SAVED RATINGS

function readSavedRatings() {

  try {
    return JSON.parse(
      localStorage.getItem(RATINGS_KEY) || "[]"
    );

  } catch (error) {
    return [];
  }
}

// ----------------------------------------------------------------
// 6. VALIDATE RATING

function checkRating(rating) {

  if (!rating.overall || rating.recommend === "") {
    return "Please select an overall rating and answer the recommendation question.";
  }

  return "";
}

// ----------------------------------------------------------------
// 7. EVENTS

// Check login immediately when the page opens.
if (requireLogin() && ratingForm) {

  ratingForm.addEventListener("submit", function (event) {

    event.preventDefault();

    // Check login again before submitting.
    if (!requireLogin()) {
      return;
    }

    // Read the rating.
    const rating = readRating();

    // Validate the information.
    const problem = checkRating(rating);

    if (problem) {
      showMessage(ratingMessage, problem, true);
      return;
    }

    // Get existing ratings.
    const ratings = readSavedRatings();

    // Add the new rating.
    ratings.push(rating);

    // Save ratings in localStorage.
    try {

      localStorage.setItem(
        RATINGS_KEY,
        JSON.stringify(ratings)
      );

    } catch (error) {

      showMessage(
        ratingMessage,
        "Your rating could not be saved in this browser.",
        true
      );

      return;
    }

    // Show success message.
    showMessage(
      ratingMessage,
      "Thank you. Your rating has been saved in this browser.",
      false
    );

    // Reset the form.
    ratingForm.reset();

  });
}
