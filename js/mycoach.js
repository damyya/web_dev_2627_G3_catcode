"use strict";

/* ELVA | mycoach.js: fills the "My coach" page from siteData */
const user = requireUser();
// Display logged-in user's initials in the profile avatar
const avatar = document.getElementById("user-avatar");

if (avatar) {
    const name = user.name || user.fullName || user.username || "";
    avatar.textContent = name ? getInitials(name) : "?";
}
const page = dataForUser(siteData.clientCoachPages)[0];
// The coach profile comes from the client's own page data (siteData.coaches is not touched)
const coach = page.coach;
const nutrition = dataForUser(siteData.clientNutrition)[0];
const sessions = dataForUser(siteData.clientSessions);

function byId(id) { return document.getElementById(id); }
function fmt(number) { return number.toLocaleString("en-US"); }

/* ---------- 1. coach profile ---------- */
function fillCoach() {
    byId("coachAvatar").textContent = getInitials(coach.name);
    byId("coachName").textContent = coach.name;
    byId("coachSpec").textContent = coach.specialty;
    byId("coachRating").textContent = coach.rating;
    byId("coachReviews").textContent = "(" + coach.reviews + " reviews)";
    byId("coachVerified").hidden = !coach.verified;
    byId("factYears").textContent = coach.experienceYears + " yrs";
    byId("factClients").textContent = coach.clients + "+";
    byId("factSince").textContent = "Since " + coach.since;
    byId("coachBio").textContent = coach.bio;

    const certs = byId("coachCerts");
    certs.textContent = "";
    coach.certs.forEach(function (cert) {
        const tag = el("span", "tag");
        tag.append(el("i", "bi bi-patch-check"), " " + cert);
        certs.append(tag);
    });
    certs.append(el("span", "tag", coach.languages));
}

/* ---------- 2. next sessions (createElement) ---------- */
function renderNextSessions() {
    const list = byId("nextSessions");
    list.textContent = "";

    const upcoming = sessions.filter(function (s) { return s.status === "upcoming"; }).slice(0, 3);
    byId("noSessions").hidden = upcoming.length > 0;

    upcoming.forEach(function (s) {
        const item = el("li", "session-item");
        const info = el("div", "item-info");
        info.append(el("div", "item-name", s.title),
                    el("div", "item-meta", s.date + " · " + s.time + " · " + s.duration + " min"));
        const tag = s.confirmed ? el("span", "tag tag-ok tag-up", "Confirmed")
                                : el("span", "tag tag-wait tag-up", "Pending");
        const more = el("button", "more-btn");
        more.type = "button";
        more.setAttribute("aria-label", "Session options");
        more.append(el("i", "bi bi-three-dots"));
        item.append(el("span", "avatar orange", s.title[0]), info, tag, more);
        list.append(item);
    });
}

/* ---------- 3. training plan ---------- */
function fillTrainingPlan() {
    const plan = page.trainingPlan;
    byId("planWeek").textContent = "Week " + plan.week + " of " + plan.totalWeeks;
    byId("planText").textContent = plan.text;

    const track = byId("planTrack");
    track.setAttribute("aria-valuemax", plan.totalWeeks);
    track.setAttribute("aria-valuenow", plan.week);
    track.querySelector(".plan-fill").style.width = (plan.week / plan.totalWeeks * 100) + "%";

    const list = byId("planDays");
    list.textContent = "";
    plan.days.forEach(function (d) {
        const item = el("li");
        const text = el("div");
        text.append(el("strong", "", d.title), el("small", "", d.details));
        item.append(el("span", "day-box", d.day), text);
        list.append(item);
    });
}

/* ---------- 4. nutrition plan ---------- */
function fillNutritionPlan() {
    const goal = nutrition.calorieGoal;
    const today = nutrition.today.calories;

    byId("nutriText").textContent = fmt(goal) + " kcal · " + nutrition.proteinGoal + " g protein daily.";
    byId("goalKcal").textContent = fmt(goal);
    byId("goalPro").textContent = nutrition.proteinGoal + " g";
    byId("todayKcal").textContent = fmt(today);
    byId("todayGoal").textContent = fmt(goal);

    const track = byId("nutriTrack");
    track.setAttribute("aria-valuemax", goal);
    track.setAttribute("aria-valuenow", today);
    track.querySelector(".plan-fill").style.width = Math.min(100, today / goal * 100) + "%";
}

/* ---------- 5. note and 6. goals ---------- */
function fillNote() {
    byId("noteText").textContent = page.note.opening + ", " + user.name.split(" ")[0] + ". " + page.note.text;
    byId("noteBy").textContent = coach.name.split(" ")[0] + " · " + page.note.date;
}

function renderGoals() {
    const list = byId("goalList");
    list.textContent = "";
    page.goals.forEach(function (g) {
        const item = el("li");
        const box = el("span", "icon-box" + (g.done ? " green" : ""));
        box.append(el("i", "bi " + (g.done ? "bi-check-lg" : "bi-bullseye")));
        const text = el("div");
        text.append(el("strong", "", g.title), el("small", "", g.detail));
        item.append(box, text);
        list.append(item);
    });
}

fillCoach();
renderNextSessions();
fillTrainingPlan();
fillNutritionPlan();
fillNote();
renderGoals();