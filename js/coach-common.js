"use strict";
// ELVA | js/coach-common.js
// Shared by the coach pages. Load order in the HTML (all with defer):
//     data.js  ->  coach-common.js  ->  the page's own JS
//   1. CONSTANTS and small helpers (dates, times, money)
//   2. DOM helpers: make() and icon() create elements without innerHTML
//   3. The "..." menu and the pop-up window (View details / Cancel)
// The pop-up calls render(): each page defines its own render() function.

// ---------------------------------------------------------------- 1. CONSTANTS AND HELPERS
const COMMISSION = 0.15;                    // ELVA keeps 15%, the coach gets 85%
const TODAY = new Date(2026, 10, 8);        // fixed "today" for the demo (month 10 = November). Later: new Date()

// ---------------------------------------------------------------- WHO IS THE COACH ?
// The login page saves the logged-in person in the browser (key "elvaCurrentUser").
//   - a coach of data.js (same email)             -> his own data
//   - a new coach (created on the sign-up page)   -> a profile built from his account, his lists start empty
//   - nobody, or not a coach                      -> the first coach of data.js, so the pages still open for the demo
function readLoggedCoach() {
    try {
        const user = JSON.parse(localStorage.getItem("elvaCurrentUser") || "null");
        return user && user.role === "coach" ? user : null;
    } catch (e) {
        return null;
    }
}

// The details of the application (specialty, experience...) were saved by the sign-up page
function buildNewCoach(user) {
    let application = null;
    try {
        application = JSON.parse(localStorage.getItem("elvaCoachApplications") || "[]").find((a) => a.id === user.id) || null;
    } catch (e) { /* no storage: empty details */ }
    const parts = user.name.split(" ");
    return {
        id: user.id, firstName: parts[0], lastName: parts.slice(1).join(" ") || parts[0], name: user.name,
        email: user.email, phone: user.phone || "",
        specialty: application ? application.specialty : "", experienceYears: application ? application.experience_years : 0,
        languages: application ? application.languages : "", bio: "",
        workLink: application ? application.work_link : "", reference: "",
        totalClients: 0, newClients: 0
    };
}

const loggedCoach = readLoggedCoach();
const knownCoach = loggedCoach ? siteData.coaches.find((c) => c.email && c.email.toLowerCase() === loggedCoach.email.toLowerCase()) : null;
const COACH = knownCoach || (loggedCoach ? buildNewCoach(loggedCoach) : siteData.coaches[0]);

// A new coach has no session, no client and no document yet
if (loggedCoach && !knownCoach) {
    siteData.coachSessions = [];
    siteData.coachPastSessions = [];
    siteData.coachClients = [];
    siteData.coachDocuments = [];
    siteData.coachOffers = [];
    siteData.coachSettings = [{ id: 1, coachId: COACH.id, notifyBooking: true, notifyReminder: true, notifyPayout: true, notifyNews: false,
                                paused: false, payoutMethod: "CCP", payoutHolder: COACH.firstName + " " + COACH.lastName, payoutLast4: "" }];
}
const DEMO_CLOCK = "17:25";                 // fixed "now" (time of day) for the demo. Later: the real clock
const JOIN_BEFORE = 10;                     // the room opens 10 minutes before the start

// Sessions created or edited on coach-create-session.html are kept in the browser (localStorage)
// so they also show up on the Sessions page. Only a demo: PHP + the database will do this job later.
try {
    const saved = JSON.parse(localStorage.getItem("elva_my_sessions") || "[]");
    saved.forEach((item) => {
        const i = siteData.coachOffers.findIndex((o) => o.id === item.id);
        if (i >= 0) siteData.coachOffers[i] = item; else siteData.coachOffers.push(item);
    });
} catch (e) { /* no storage: we keep the demo data */ }

const $ = (id) => document.getElementById(id);

function toISO(d) {                         // Date -> "2026-11-08"
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function toDate(iso) {                      // "2026-11-08" -> Date
    const p = iso.split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
}
function timeParts(hhmm) {                  // "17:30" -> { t: "5:30", ap: "PM" }
    const p = hhmm.split(":");
    const h = Number(p[0]);
    return { t: ((h + 11) % 12 + 1) + ":" + p[1], ap: h >= 12 ? "PM" : "AM" };
}
function timeText(hhmm) { const x = timeParts(hhmm); return x.t + " " + x.ap; }
function dayShort(iso) {                    // "Tue 10"
    const d = toDate(iso);
    return d.toLocaleDateString("en-US", { weekday: "short" }) + " " + d.getDate();
}
function monthDay(iso) {                    // "Nov 6"
    return toDate(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
function daysFromToday(iso) { return Math.round((toDate(iso) - TODAY) / 86400000); }
function dayLabel(iso) {                    // "Today", "Tomorrow" or "Tue 10"
    const diff = daysFromToday(iso);
    if (diff === 0) return "Today";
    if (diff === 1) return "Tomorrow";
    return dayShort(iso);
}
function dayLong(iso) {                     // "Tuesday, November 10"
    return toDate(iso).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}
function money(n) { return Math.round(n).toLocaleString("en-US") + " DA"; }
function mine(price) { return price * (1 - COMMISSION); }          // what the coach receives
function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
function minutesOf(hhmm) { const p = hhmm.split(":"); return Number(p[0]) * 60 + Number(p[1]); }   // "17:30" -> 1050
function hhmmOf(total) { return String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0"); }   // 1050 -> "17:30"
// Can the coach join this session now? "later" (not yet), "open" (from 10 minutes before until the end) or "over"
function joinState(s) {
    const diff = daysFromToday(s.date);
    if (diff > 0) return "later";
    if (diff < 0) return "over";
    const now = minutesOf(DEMO_CLOCK);
    const start = minutesOf(s.time);
    if (now < start - JOIN_BEFORE) return "later";
    if (now >= start + s.minutes) return "over";
    return "open";
}
function byDate(a, b) { return (a.date + a.time).localeCompare(b.date + b.time); }

// Find things by their id
function findClient(id) { return siteData.coachClients.find((c) => c.id === Number(id)); }
function clientName(id) { return findClient(id).name; }
function findSession(id) { return siteData.coachSessions.find((s) => s.id === Number(id)); }
function findPast(id) { return siteData.coachPastSessions.find((s) => s.id === Number(id)); }

// ---------------------------------------------------------------- 2. DOM HELPERS
// make("p", "row-name", "Lina")  ->  <p class="row-name">Lina</p>
// The text goes through textContent, so a name containing < or > is shown as text, never as HTML.
function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

// A small button. extra = an object of data-* values, e.g. { action: "details", id: 4 } -> data-action="details" data-id="4"
function makeButton(className, text, extra) {
    const button = make("button", className, text);
    button.type = "button";
    Object.assign(button.dataset, extra || {});
    return button;
}

// Icons: the drawing is a fixed text written here (never data from the user), put inside an <svg> element.
const ICONS = {
    dots: '<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>',
    cam: '<rect x="3" y="6" width="12.5" height="12" rx="3"/><path d="M15.5 10.5 21 7.5v9l-5.5-3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    upload: '<path d="M12 16V5M7 10l5-5 5 5M5 19h14"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-.8-1.4-1.2-2.5-1.2-1.5 0-2.5.8-2.5 1.9 0 2.6 5.2 1.2 5.2 3.9 0 1.1-1.1 1.9-2.7 1.9-1.2 0-2.2-.5-2.7-1.4"/>',
    phone: '<path d="M6 3h3l1.5 4-2 1.5a11 11 0 0 0 6 6L16 12.5l4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>',
    user: '<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.8 3.4-5.8 7-5.8s6.2 2 7 5.8"/>',
    file: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/>',
    out: '<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    micoff: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M4 4l16 16"/>',
    camoff: '<rect x="3" y="6" width="12.5" height="12" rx="3"/><path d="M15.5 10.5 21 7.5v9l-5.5-3M4 4l16 16"/>',
    end: '<path d="M3 14c5-4 13-4 18 0l-2 3-4-1.5v-2.5c-2-.7-4-.7-6 0V15.5L5 17z"/>',
    idcard: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="11" r="2"/><path d="M6.5 16c.5-1.6 1.5-2.3 2.5-2.3s2 .7 2.5 2.3M14 10h4M14 14h3"/>'
};
function icon(name, size, stroke) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", size);
    svg.setAttribute("height", size);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    if (name === "dots") {
        svg.setAttribute("fill", "currentColor");
    } else {
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", stroke || 2);
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
    }
    svg.innerHTML = ICONS[name];
    return svg;
}

// ---------------------------------------------------------------- 3. THE "..." MENU AND THE POP-UP
// items = [{ label, danger, data: { action: "details", id: 4 } }]
function dropdown(ariaLabel, items) {
    const wrap = make("div", "dropdown");
    const toggle = makeButton("more-btn");
    toggle.dataset.bsToggle = "dropdown";        // Bootstrap opens the menu
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", ariaLabel);
    toggle.append(icon("dots", 18));

    const menu = make("div", "dropdown-menu dropdown-menu-end");
    items.forEach((item) => {
        menu.append(makeButton("dropdown-item" + (item.danger ? " danger" : ""), item.label, item.data));
    });
    wrap.append(toggle, menu);
    return wrap;
}

// The menu of a booked (upcoming) session
function sessionMenu(s) {
    return dropdown("Actions for " + clientName(s.clientId), [
        { label: "View details", data: { action: "details", id: s.id } },
        { label: "Cancel and refund", danger: true, data: { action: "cancel", id: s.id } }
    ]);
}

// What to do when the coach clicks View details / Cancel. Returns true if the click was one of these actions.
function handleSessionAction(action, id) {
    const s = findSession(id) || findPast(id);
    if (!s) return false;
    if (action === "details") { showDetails(s); return true; }
    if (action === "cancel") { showCancel(s); return true; }
    return false;
}

const modalEl = $("actionModal");
const modal = modalEl ? new bootstrap.Modal(modalEl) : null;   // some pages (Clients) have no pop-up

// body = a list of elements. buttons = [{ label, cls, onClick }] (without onClick the button just closes the window)
function openModal(title, body, buttons) {
    $("modalTitle").textContent = title;
    $("modalBody").replaceChildren(...body);
    $("modalFooter").replaceChildren(...buttons.map((b) => {
        const btn = makeButton(b.cls, b.label);
        btn.addEventListener("click", () => {
            if (b.onClick) b.onClick();
            modal.hide();
        });
        return btn;
    }));
    modal.show();
}

function statusText(s) {
    if (s.status === "completed") return "Done, ELVA will pay you soon";
    if (s.status === "paid") return "Done, ELVA paid you";
    if (s.status === "cancelled") return "Cancelled, client refunded";
    return "Client paid, ELVA holds the money";
}

function showDetails(s) {
    const gain = s.status === "cancelled" ? 0 : mine(s.price);
    const rows = [
        ["Client", clientName(s.clientId)],
        ["Session", s.title],
        ["Date", dayLong(s.date)],
        ["Time", timeText(s.time) + " · " + s.minutes + " min"],
        ["Client paid", money(s.price)],
        ["You receive (85%)", money(gain)],
        ["Status", statusText(s)]
    ];
    const list = make("dl", "detail-list");
    rows.forEach((r) => {
        const row = make("div");
        row.append(make("dt", "", r[0]), make("dd", "", r[1]));
        list.append(row);
    });
    openModal("Session details", [list], [{ label: "Close", cls: "btn-navy" }]);
}

function showCancel(s) {
    const question = make("p", "mb-0", "Cancel the session with ");
    question.append(make("strong", "", clientName(s.clientId)), " on " + dayShort(s.date) + " at " + timeText(s.time) + "?");
    const hint = make("p", "modal-hint", "Your client is refunded automatically " + money(s.price) + ".");
    openModal("Cancel this session?", [question, hint], [
        { label: "Cancel and refund", cls: "btn-navy", onClick: () => {
            siteData.coachSessions = siteData.coachSessions.filter((x) => x.id !== s.id);   // 1. change the data
            render();                                                                        // 2. show it again
        } },
        { label: "Keep it", cls: "btn-line" }
    ]);
}

// The name and the initials at the top right of every coach page
document.querySelectorAll(".user-name").forEach((el) => { el.textContent = COACH.firstName + " " + COACH.lastName; });
document.querySelectorAll(".user-avatar").forEach((el) => { el.textContent = (COACH.firstName[0] + COACH.lastName[0]).toUpperCase(); });