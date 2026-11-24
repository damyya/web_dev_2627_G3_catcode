"use strict";
// ELVA | coach-dashboard.js  (WEEK 7 version, only for coach/coach-dashboard.html)
// Load order in the page: data.js, then coach-common.js, then this file.
//
//   1. SELECT : find the places of the page once, at the top
//   2. FILL   : functions that write the data in the page (text, attribute, class)
//   3. RUN    : call the functions
//
// Week 7: no events and no createElement. This page keeps its HTML as it is.
// The session list (#sessionList) and the calendar (#calGrid) are empty containers that
// JavaScript must BUILD: that is Task 4 (week 8), so we do not touch them today.

// ---------------------------------------------------------------- 1. SELECT
const mainArea = document.querySelector(".coach-main");
const notifDot = document.querySelector(".notif-dot");        // the orange dot on the bell
const avatar = document.querySelector(".user-avatar");
const userName = document.querySelector(".user-name");
const coachAccount = siteData.accounts.find((account) => account.role === "coach");

// small functions that answer a question about the data
function todaySessions() { return sessions.filter((s) => s.date === toISO(TODAY)).sort(byDate); }
function newSessions() { return sessions.filter((s) => s.isNew); }

// ---------------------------------------------------------------- 2. FILL
function fillTopBar() {
    userName.textContent = coachAccount.name;                                              // text
    avatar.textContent = coachAccount.name.split(" ").map((word) => word[0]).join("");     // "Amina Belkacem" -> "AB"
    mainArea.dataset.coachId = coachAccount.id;                                            // an attribute: data-coach-id="1"
    notifDot.classList.toggle("d-none", newSessions().length === 0);                       // the state: a class (Bootstrap: hidden)
}

function fillHeader() {
    const hour = new Date().getHours();                                                    // real time of the day
    $("greeting").textContent = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    $("coachName").textContent = COACH.firstName;

    const fresh = newSessions().length;
    let text = "You have " + plural(todaySessions().length, "session") + " today";
    text += fresh > 0 ? " and " + plural(fresh, "new booking") + "." : ".";
    $("summary").textContent = text;
}

function fillStats() {
    const todayList = todaySessions();
    $("statToday").textContent = todayList.length;
    $("statTodaySub").textContent = todayList.length > 0 ? "Next at " + timeText(todayList[0].time) : "No session today";

    $("statNew").textContent = newSessions().length;

    // computed value: the coach receives 85% of what the clients paid
    const total = sessions.reduce((sum, s) => sum + mine(s.price), 0);
    $("statPayout").textContent = money(total);

    $("statClients").textContent = COACH.clients;
    $("statClientsSub").textContent = COACH.newClients + " new this month";
}

// ---------------------------------------------------------------- 3. RUN
fillTopBar();
fillHeader();
fillStats();

// WEEK 8 (Task 4), not today: build the session list and the calendar with createElement and render(),
// then add the events (click on a day, previous / next month, "..." menu of a session).