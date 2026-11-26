"use strict";

// Coach profile: fill the page with the coach chosen in the address.
const coach = currentCoach();
const rating = averageRating(coach).toFixed(1);

function createCertification(text) {
  const li = makeElement("li");
  const check = makeElement("span", "certificationCheck", "✓");
  check.setAttribute("aria-hidden", "true");
  li.append(check, makeElement("span", "", text));
  return li;
}

function fillSpans(selector, texts) {
  document.querySelector(selector).replaceChildren(
    ...texts.map((text) => makeElement("span", "", text))
  );
}

document.title = `${coach.name} | ELVA`;
setText(".coachAvatar", coach.initials);
document.querySelector(".coachAvatar").setAttribute("aria-label", `${coach.name} initials`);
setText("#coach-name", coach.name);
setText("#coach-rating", rating);
setText(".reviewCount", `(${reviewTotal(coach)} reviews)`);
setText("#coach-languages", `Speaks: ${coach.languages}`);
setText("#coach-about", coach.about);

fillSpans(".coachTags", coach.tags);
fillSpans(".specialties", coach.specialties);
document.querySelector(".certifications").replaceChildren(
  ...coach.certifications.map(createCertification)
);

setText("#stat-years", `${coach.years}+`);
setText("#stat-clients", `${coach.clients}+`);
setText("#stat-rating", rating);
setText("#coach-quote", coach.quote);
setText(".quoteAuthor", coach.name);

// keep the same coach on the next pages
setLinks(".to-profile", `UserSeesCoachProfile.html?coach=${coach.id}`);
setLinks(".to-availability", `UserSeesCoachAvailability.html?coach=${coach.id}`);
setLinks(".to-reviews", `UserSeesCoachReviews.html?coach=${coach.id}`);
