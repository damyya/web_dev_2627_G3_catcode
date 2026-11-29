"use strict";

const PAGE_SIZE = 6; // coaches shown at first
const AVAILABILITY_TEXT = {
  today: "Available today",
  week: "Available this week",
  weekend: "Available this weekend",
  later: "Available next week",
};

// 1. Select the elements of the page
const list = document.querySelector("#coach-list");
const searchInput = document.querySelector("#search");
const categoryFilter = document.querySelector("#category-filter");
const availabilityFilter = document.querySelector("#availability-filter");
const ratingFilter = document.querySelector("#rating-filter");
const moreButton = document.querySelector(".moreButton");
const noResult = document.querySelector("#no-result");

// 2. The state of the page
let visibleCount = PAGE_SIZE;
const favourites = []; // ids of the favourite coaches

// 3. Build one coach card (same classes as the old HTML, so the CSS is the same)
function createCard(coach) {
  const item = makeElement("li");
  const card = makeElement("article", "coachCard card-glass lift");
  card.dataset.id = coach.id;

  // top: photo, name, rating, favourite
  const top = makeElement("div", "coachTop");
  const photo = makeElement("div", "coachPhoto", coach.initials);
  if (coach.color) photo.classList.add(coach.color);

  const info = makeElement("div", "coachInfo");
  const rating = averageRating(coach);
  const ratingLine = makeElement("p", "rating");
  ratingLine.setAttribute("aria-label", `Rated ${rating} out of 5`);
  ratingLine.append(makeElement("span", "", starText(rating)), makeElement("small", "", rating.toFixed(1)));
  info.append(makeElement("h3", "", coach.name), makeElement("span", "specialty", coach.specialty), ratingLine);

  const checkbox = makeElement("input", "favInput srOnly");
  checkbox.type = "checkbox";
  checkbox.id = `fav${coach.id}`;
  checkbox.checked = favourites.includes(coach.id);

  const label = makeElement("label", "favBtn");
  label.htmlFor = checkbox.id;
  label.append(makeElement("span", "srOnly", `Add ${firstName(coach)} to favourites`), "♡");

  top.append(photo, info, checkbox, label);

  // middle: bio and availability
  const meta = makeElement("div", "coachMeta");
  const soon = coach.availability === "today" || coach.availability === "week";
  meta.append(
    makeElement("span", "", "◉ Online sessions"),
    makeElement("span", soon ? "tag tag-ok" : "tag tag-wait", AVAILABILITY_TEXT[coach.availability])
  );

  // bottom: price and buttons
  const bottom = makeElement("div", "cardBottom");
  const price = makeElement("div", "price");
  const amount = makeElement("strong", "", `${formatPrice(coach.price)} `);
  amount.append(makeElement("span", "", "/ session"));
  price.append(makeElement("small", "", "Starting from"), amount);

  const actions = makeElement("div", "coachActions");
  const profile = makeElement("a", "btn-line btn-small profileBtn", "Profile");
  profile.href = `UserSeesCoachProfile.html?coach=${coach.id}`;
  const book = makeElement("a", "btn-orange btn-small bookBtn", "Book");
  book.href = `UserSeesCoachAvailability.html?coach=${coach.id}`;
  actions.append(profile, book);
  bottom.append(price, actions);

  card.append(top, makeElement("p", "bio", coach.bio), meta, bottom);
  item.append(card);
  return item;
}

// 4. Choose the coaches that match the search and the three filters
function matchesAvailability(coach, wanted) {
  if (wanted === "") return true;
  if (wanted === "week") return coach.availability !== "later"; // today and weekend are in this week
  return coach.availability === wanted;
}

function filteredCoaches() {
  const text = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const minRating = Number(ratingFilter.value); // "" gives 0

  return siteData.coaches.filter((coach) =>
    `${coach.name} ${coach.specialty}`.toLowerCase().includes(text) &&
    (category === "" || coach.specialty.startsWith(category)) &&
    matchesAvailability(coach, availabilityFilter.value) &&
    averageRating(coach) >= minRating
  );
}

// 5. Show the result
function render() {
  const coaches = filteredCoaches();
  list.replaceChildren(...coaches.slice(0, visibleCount).map(createCard));
  setText(".coachCount", `${coaches.length} ${coaches.length === 1 ? "coach" : "coaches"}`);
  noResult.hidden = coaches.length > 0;
  moreButton.hidden = coaches.length <= visibleCount;
}

// 6. Events
function newSearch() {
  visibleCount = PAGE_SIZE;
  render();
}

searchInput.addEventListener("input", newSearch);
categoryFilter.addEventListener("change", newSearch);
availabilityFilter.addEventListener("change", newSearch);
ratingFilter.addEventListener("change", newSearch);

moreButton.addEventListener("click", () => {
  visibleCount += PAGE_SIZE;
  render();
});

// one listener on the list for all the hearts (event delegation)
list.addEventListener("change", (e) => {
  const id = Number(e.target.closest("article").dataset.id);
  if (e.target.checked) {
    favourites.push(id);
  } else {
    favourites.splice(favourites.indexOf(id), 1);
  }
});

// 7. First display: use the category sent by the home page, if any
const wantedCategory = getParam("category");
if (siteData.categories.some((category) => category.name === wantedCategory)) {
  categoryFilter.value = wantedCategory;
}
setText("#coach-total", siteData.coaches.length);
render();
