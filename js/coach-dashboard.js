"use strict";
// ELVA | js/coach-dashboard.js  (only for coach/coach-dashboard.html)
// Load order: data.js, coach-common.js, coach-dashboard.js (all with defer).
//   1. STATE     : what the page shows right now (month, selected day)
//   2. render*() : functions that write the page from siteData
//   3. EVENTS    : what happens when the coach clicks
// Pattern of the lab: an event changes the data (or the state), then calls render() again.

// ---------------------------------------------------------------- 1. STATE
let viewYear = TODAY.getFullYear();
let viewMonth = TODAY.getMonth();
let selectedDay = null;                     // "YYYY-MM-DD" of the day clicked in the calendar, or null
let filter = null;                          // "today", "new" (a card was clicked) or null

const sessionList = $("sessionList");
const calGrid = $("calGrid");

// ---------------------------------------------------------------- 2. RENDER
function todaySessions() {
    return siteData.coachSessions.filter((s) => s.date === toISO(TODAY)).sort(byDate);
}

function renderHeader() {
    const hour = new Date().getHours();     // real time of the day for the greeting
    $("greeting").textContent = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    $("coachName").textContent = COACH.firstName;

    const fresh = siteData.coachSessions.filter((s) => s.isNew).length;
    let text = "You have " + plural(todaySessions().length, "session") + " today";
    text += fresh > 0 ? " and " + plural(fresh, "new booking") + "." : ".";
    $("summary").textContent = text;
}

function renderStats() {
    const today = todaySessions();
    $("statToday").textContent = today.length;
    $("statTodaySub").textContent = today.length > 0 ? "Next at " + timeText(today[0].time) : "No session today";

    $("statNew").textContent = siteData.coachSessions.filter((s) => s.isNew).length;

    // The money is held by ELVA until the session is done: the coach gets 85% of the price
    const total = siteData.coachSessions.reduce((sum, s) => sum + mine(s.price), 0);
    $("statPayout").textContent = money(total);

    $("statClients").textContent = COACH.totalClients;
    $("statClientsSub").textContent = COACH.newClients + " new this month";
}

// One <li> for one session
function createSessionRow(s) {
    const t = timeParts(s.time);
    const li = make("li", "session-row");
    li.dataset.id = s.id;

    const time = make("div", "session-time", t.t);
    time.append(make("small", "", t.ap));

    const info = make("div", "session-info");
    info.append(
        make("p", "row-name", clientName(s.clientId)),
        make("p", "row-sub", s.title + " · " + dayLabel(s.date) + " · " + s.minutes + " min")
    );

    li.append(time, info, make("span", "tag tag-ok", s.isNew ? "New" : "Client paid"), sessionMenu(s));
    return li;
}

function renderList() {
    let list = siteData.coachSessions.slice().sort(byDate);
    let title = "Upcoming sessions";
    let empty = "No upcoming session.";

    if (selectedDay) {                                   // a day of the calendar
        list = list.filter((s) => s.date === selectedDay);
        title = "Sessions on " + dayLong(selectedDay);
        empty = "No session on this day.";
    } else if (filter === "today") {                     // the card "Today"
        list = list.filter((s) => s.date === toISO(TODAY));
        title = "Today's sessions";
        empty = "No session today.";
    } else if (filter === "new") {                       // the card "New bookings"
        list = list.filter((s) => s.isNew);
        title = "New bookings";
        empty = "No new booking.";
    } else {                                             // nothing chosen: the next 5 sessions
        list = list.filter((s) => daysFromToday(s.date) >= 0).slice(0, 5);
    }

    $("listTitle").textContent = title;
    $("listLink").textContent = selectedDay || filter ? "Show all upcoming" : "View all sessions";

    // the card of the active filter gets the class is-active (the CSS draws its border)
    document.querySelectorAll("[data-filter]").forEach((card) => {
        card.classList.toggle("is-active", card.dataset.filter === filter && !selectedDay);
    });

    if (list.length === 0) {
        sessionList.replaceChildren(make("li", "empty-note", empty));
        return;
    }
    sessionList.replaceChildren(...list.map(createSessionRow));
}

function renderCalendar() {
    const first = new Date(viewYear, viewMonth, 1);
    $("calTitle").textContent = first.toLocaleDateString("en-US", { month: "long", year: "numeric" });

    const offset = (first.getDay() + 6) % 7;            // Monday = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const withSession = new Set(siteData.coachSessions.map((s) => s.date));
    const cells = [];

    "MTWTFSS".split("").forEach((letter) => cells.push(make("span", "cal-head", letter)));
    for (let i = 0; i < offset; i++) cells.push(make("span"));          // empty cells before the 1st

    for (let day = 1; day <= daysInMonth; day++) {
        const iso = toISO(new Date(viewYear, viewMonth, day));
        const button = makeButton("cal-day", day, { day: iso });
        button.classList.toggle("today", iso === toISO(TODAY));         // the state is a class, the CSS draws it
        button.classList.toggle("selected", iso === selectedDay);
        button.classList.toggle("has-session", withSession.has(iso));
        button.setAttribute("aria-label", dayLong(iso) + (withSession.has(iso) ? ", has a session" : ""));
        cells.push(button);
    }
    calGrid.replaceChildren(...cells);
}

function render() {
    renderHeader();
    renderStats();
    renderList();
    renderCalendar();
}

// ---------------------------------------------------------------- 3. EVENTS
// One listener for the whole page (event delegation): it works for the buttons that render() creates later.
document.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (actionBtn) {
        handleSessionAction(actionBtn.dataset.action, actionBtn.dataset.id);
        return;
    }

    const card = e.target.closest("[data-filter]");
    if (card) {                             // a card "Today" / "New bookings": filter the list below
        e.preventDefault();                 // do not jump with the link
        filter = filter === card.dataset.filter ? null : card.dataset.filter;   // click again = show everything
        selectedDay = null;
        render();
        $("listTitle").scrollIntoView({ behavior: "smooth", block: "center" });
        return;
    }

    const dayBtn = e.target.closest("[data-day]");
    if (dayBtn) {                           // click the same day again = show everything again
        selectedDay = selectedDay === dayBtn.dataset.day ? null : dayBtn.dataset.day;
        filter = null;
        render();
    }
});

$("listLink").addEventListener("click", (e) => {
    if (selectedDay || filter) { e.preventDefault(); selectedDay = null; filter = null; render(); }   // "Show all upcoming"
});

$("calPrev").addEventListener("click", () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderCalendar();
});
$("calNext").addEventListener("click", () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderCalendar();
});

render();                                   // first display