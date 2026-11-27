 "use strict";

const ratingForm = document.querySelector("#rating-form");

if (ratingForm) {
  ratingForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const overall = ratingForm.querySelector('input[name="overall"]:checked');
    const recommend = ratingForm.querySelector('input[name="recommend"]:checked');
    const message = document.querySelector("#rating-message");

    if (!overall || !recommend) {
      showMessage(message, "Please select an overall rating and answer the recommendation question.", true);
      return;
    }

    const tags = [];
    ratingForm.querySelectorAll('input[name="tags"]:checked').forEach(function (checkbox) {
      tags.push(checkbox.value);
    });

    const currentUser = getCurrentUser();
    const rating = {
      id: Date.now(),
      firstName: currentUser ? currentUser.name.split(" ")[0] : "ELVA member",
      overall: Number(overall.value),
      punctuality: ratingForm.querySelector('input[name="punctuality"]:checked')
        ? ratingForm.querySelector('input[name="punctuality"]:checked').value : "",
      clarity: ratingForm.querySelector('input[name="clarity"]:checked')
        ? ratingForm.querySelector('input[name="clarity"]:checked').value : "",
      motivation: ratingForm.querySelector('input[name="motivation"]:checked')
        ? ratingForm.querySelector('input[name="motivation"]:checked').value : "",
      tags: tags,
      comment: ratingForm.elements.comment.value.trim(),
      recommend: recommend.value
    };

    const ratings = JSON.parse(localStorage.getItem("elvaRatings") || "[]");
    ratings.push(rating);
    localStorage.setItem("elvaRatings", JSON.stringify(ratings));
    showMessage(message, "Thank you. Your rating has been saved in this browser.", false);
    ratingForm.reset();
  });
}
