"use strict";

// 1. Find the logged-in client
const currentUser = requireUser();
const accountId = currentUser.id;

const account = currentUser;

const dash = siteData.clientDashboards.find(function (d) {
    return String(d.accountId) === String(accountId);
});

// Stop if this account has no dashboard data
if (!dash) {
    console.error("No dashboard found for account:", accountId);
    throw new Error("Dashboard data is missing for this account.");
}


// 2. Greeting: time of day + first name
const hour = new Date().getHours();
const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
document.getElementById("greeting").textContent = greeting;
document.getElementById("user-name").textContent = account.name.split(" ")[0];

// 3. Initials in the navbar avatar
const initials = account.name.split(" ").map(w => w[0]).join("");
document.getElementById("user-avatar").textContent = initials;

// 4. Quick stats
const doneWorkouts = dash.weeklyActivity.reduce((sum, d) => sum + d.workouts, 0);
document.getElementById("workouts-count").textContent = doneWorkouts + " / " + dash.workoutsGoal;
document.getElementById("calories-count").textContent = dash.calories + " kcal";
document.getElementById("protein-count").textContent = dash.protein + " g";

// 5. Sentence under the title
document.querySelector(".page-sub").textContent =
    "You are " + doneWorkouts + " workouts into your week. Keep going.";

// 6. Weekly chart: set the --h variable of each bar (0% or 100%)
dash.weeklyActivity.forEach(item => {
    const bar = document.querySelector('.wc-bar[data-day="' + item.day + '"]');
    if (bar) {
        bar.style.setProperty("--h", (item.workouts > 0 ? 100 : 0) + "%");
    }
});

// 7. Upcoming session card
// 7. Upcoming session card
const s = dash.upcomingSession;
const coachPage = siteData.clientCoachPages.find(p => p.accountId === accountId);

document.getElementById("upcoming-coach").textContent = s.coachName;
document.getElementById("upcoming-avatar").textContent =
    s.coachName.split(" ").map(w => w[0]).join("");
document.getElementById("upcoming-details").textContent = s.date + ", " + s.time;
document.getElementById("upcoming-duration").textContent = s.duration + " min";

// Countdown: uses the real date if the session has "dateISO", otherwise "Tomorrow" = +1 day
const when = new Date();
if (s.dateISO) {
    when.setTime(new Date(s.dateISO + "T" + s.time + ":00").getTime());
} else {
    when.setDate(when.getDate() + 1);
    const [hh, mm] = s.time.split(":");
    when.setHours(Number(hh), Number(mm), 0, 0);
}
const diffMin = Math.max(0, Math.round((when - new Date()) / 60000));
const days = Math.floor(diffMin / 1440);
const hours = Math.floor((diffMin % 1440) / 60);
document.getElementById("upcoming-countdown").textContent =
    diffMin === 0 ? "Starting now"
    : days > 0 ? "In " + days + "d " + hours + "h"
    : "In " + hours + "h " + (diffMin % 60) + "min";

// Coach note (first sentence of the note)
document.getElementById("upcoming-note").textContent =
    coachPage ? coachPage.note.text : "No note from your coach yet.";

// 8. Weekly program: fill each day from data.js
// Exercises added from the workout library (saved in localStorage)
// 8. Weekly program (base program + exercises added from the library, minus removed ones)
const PROGRAM_KEY = "elvaProgram_" + accountId;
const REMOVED_KEY = "elvaRemoved_" + accountId;

function loadJSON(key) {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; }
}
function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.error(e); }
}

// Final list of exercises for one day
function exercisesOf(p) {
    const added = loadJSON(PROGRAM_KEY);
    const removed = loadJSON(REMOVED_KEY);
    const all = p.exercises.concat((added[p.day] || []).filter(n => !p.exercises.includes(n)));
    return all.filter(n => !(removed[p.day] || []).includes(n));
}

function renderProgram() {
    dash.weeklyProgram.forEach((p, index) => {
        const col = document.querySelector('.day-col[data-day="' + index + '"]');
        if (!col) return;

        document.getElementById("day-name-" + index).textContent = p.day;
        col.querySelectorAll(".ex-list, .rest-text").forEach(el => el.remove());

        const list = exercisesOf(p);
        if (list.length === 0) {
            col.classList.add("is-rest");
            col.insertAdjacentHTML("beforeend", '<p class="rest-text">Rest</p>');
        } else {
            col.classList.remove("is-rest");
            const ul = document.createElement("ul");
            ul.className = "ex-list";
            list.forEach(name => {
                const li = document.createElement("li");
                li.className = "ex-chip";
                li.title = name;
                li.textContent = name;
                ul.append(li);
            });
            col.append(ul);
        }
    });
}

// Customize window: one block per day, a remove button on each exercise
const programModal = new bootstrap.Modal(document.getElementById("programModal"));

function renderCustomize() {
    const box = document.getElementById("customizeList");
    box.textContent = "";

    dash.weeklyProgram.forEach(p => {
        const list = exercisesOf(p);
        if (list.length === 0) return;

        const day = document.createElement("div");
        day.className = "cz-day";
        const title = document.createElement("h3");
        title.className = "cz-day-name";
        title.textContent = p.day;
        day.append(title);

        list.forEach(name => {
            const row = document.createElement("div");
            row.className = "cz-row";
            const label = document.createElement("span");
            label.textContent = name;
            const del = document.createElement("button");
            del.type = "button";
            del.className = "cz-del";
            del.setAttribute("aria-label", "Remove " + name + " from " + p.day);
            del.innerHTML = '<i class="bi bi-trash"></i>';
            del.addEventListener("click", () => removeExercise(p.day, name));
            row.append(label, del);
            day.append(row);
        });
        box.append(day);
    });

    if (!box.children.length) {
        box.innerHTML = '<p class="empty-note">Your program is empty. Add exercises from the library.</p>';
    }
}

function removeExercise(day, name) {
    // 1. if it was added from the library, take it out of that list
    const added = loadJSON(PROGRAM_KEY);
    if (added[day]) {
        added[day] = added[day].filter(n => n !== name);
        saveJSON(PROGRAM_KEY, added);
    }
    // 2. if it is part of the base program, remember that it was removed
    const removed = loadJSON(REMOVED_KEY);
    removed[day] = (removed[day] || []);
    if (!removed[day].includes(name)) removed[day].push(name);
    saveJSON(REMOVED_KEY, removed);

    renderProgram();
    renderCustomize();
}

document.getElementById("customizeBtn").addEventListener("click", () => {
    renderCustomize();
    programModal.show();
});

renderProgram();

// 9. Highlight today's column
const todayIndex = new Date().getDay();   // 0 = Sunday
const todayCol = document.querySelector('.day-col[data-day="' + todayIndex + '"]');
if (todayCol) todayCol.classList.add("is-today"); 