"use strict";

// ELVA | nav-session.js (home page only)
// If someone is logged in (localStorage key "elvaCurrentUser"), every
// "Log in / Sign up" area of the nav bar shows the name + a "Log out" button.

(function () {
  const SESSION_KEY = "elvaCurrentUser";
  const COACH_SPACE = "../coach/coach-dashboard.html"; // change if your coach start page is another file

  function readCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch (error) {
      return null; // storage blocked or broken: act as logged out
    }
  }

  function buildLoggedInActions(user) {
    const firstName = (user.name || "").split(" ")[0] || "Member";
    const items = [];

   

    if (user.role === "coach") {
      const space = document.createElement("a");
      space.href = COACH_SPACE;
      space.textContent = "My space";
      items.push(space);
    }

    const logout = document.createElement("a");
    logout.className = "btn";
    logout.href = "#";
    logout.textContent = "Log out";
    logout.addEventListener("click", function (event) {
      event.preventDefault();
      localStorage.removeItem(SESSION_KEY);
      window.location.reload();
    });
    items.push(logout);

    return items;
  }

  const user = readCurrentUser();
  if (!user) return; // nobody logged in: keep "Log in / Sign up"

  document.querySelectorAll(".topbar__actions").forEach(function (area) {
    area.replaceChildren(...buildLoggedInActions(user));
  });
})();
