// ELVA | coach-common.js
// Shared by the coach pages (dashboard, sessions...). Load it AFTER data.js and BEFORE the page's own JS.
//   1. DATA    : short names for the lists that live in data.js (siteData)
//   2. HELPERS : small tools to format dates, times and money
//   3. POP-UPS : "View details" and "Cancel" windows (used from week 8, when we add events)
// The pop-ups call render(): each page must define its own render() function.

// ---------------------------------------------------------------- 1. DATA
// The data is written in data.js (the object siteData). Here we only give it short names.
const COMMISSION = siteData.settings.commission;     // ELVA keeps 15%, the coach gets 85%
const TODAY = toDate(siteData.settings.today);       // fixed "today" for the demo. Later: new Date()
const COACH = siteData.coach;
let sessions = siteData.sessions;                    // booked sessions still to come
let pastSessions = siteData.pastSessions;            // sessions already done
let mySessions = siteData.mySessions;                // sessions the coach offers

// Sessions created or edited on coach-create-session.html are kept in the browser (localStorage) for the demo,
// so they also show up on the Sessions page. Later, PHP + the database will do this job.
(function loadSavedSessions() {
    try {
        const saved = JSON.parse(localStorage.getItem("elva_my_sessions") || "[]");
        saved.forEach(function (item) {
            const i = mySessions.findIndex((x) => x.id === item.id);
            if (i >= 0) mySessions[i] = Object.assign(mySessions[i], item); else mySessions.push(item);
        });
    } catch (e) { /* no storage: we just keep the demo data */ }
})();

// ---------------------------------------------------------------- 2. HELPERS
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
function esc(text) {                        // protects the page if a name contains < or >
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function byDate(a, b) { return (a.date + a.time).localeCompare(b.date + b.time); }
function findSession(id) { return sessions.find((s) => s.id === Number(id)); }
function findPast(id) { return pastSessions.find((s) => s.id === Number(id)); }

const ICON_DOTS = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>';

// The "..." menu of a booked session (Bootstrap dropdown)
function sessionMenu(s) {
    return '<div class="dropdown">' +
        '<button type="button" class="more-btn" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Actions for ' + esc(s.client) + '">' + ICON_DOTS + '</button>' +
        '<div class="dropdown-menu dropdown-menu-end">' +
        '<button type="button" class="dropdown-item" data-action="details" data-id="' + s.id + '">View details</button>' +
        '<button type="button" class="dropdown-item danger" data-action="cancel" data-id="' + s.id + '">Cancel and refund</button>' +
        '</div></div>';
}

// What to do when the coach clicks View details / Cancel.
// Returns true if the click was one of these actions.
function handleSessionAction(action, id) {
    const s = findSession(id) || findPast(id);
    if (!s) return false;
    if (action === "details") { showDetails(s); return true; }
    if (action === "cancel") { showCancel(s); return true; }
    return false;
}

// ---------------------------------------------------------------- 3. POP-UP WINDOW
const modalEl = $("actionModal");
const modal = modalEl ? new bootstrap.Modal(modalEl) : null;   // some pages (Clients) have no pop-up

// buttons = [{ label, cls, onClick }]   (onClick is optional: without it the button just closes the window)
function openModal(title, bodyHTML, buttons) {
    $("modalTitle").textContent = title;
    $("modalBody").innerHTML = bodyHTML;
    const footer = $("modalFooter");
    footer.innerHTML = "";
    buttons.forEach(function (b) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = b.cls;
        btn.textContent = b.label;
        btn.disabled = !!b.disabled;
        btn.addEventListener("click", function () {
            if (b.onClick) b.onClick();
            modal.hide();
        });
        footer.appendChild(btn);
    });
    modal.show();
    return footer;
}

function statusText(s) {
    if (s.status === "completed") return "Done, ELVA will pay you soon";
    if (s.status === "paid") return "Done, ELVA paid you";
    if (s.status === "cancelled") return "Cancelled, client refunded";
    return "Client paid, ELVA holds the money";
}

function showDetails(s) {
    const gain = s.status === "cancelled" ? 0 : mine(s.price);
    const body = '<dl class="detail-list">' +
        "<div><dt>Client</dt><dd>" + esc(s.client) + "</dd></div>" +
        "<div><dt>Session</dt><dd>" + esc(s.title) + "</dd></div>" +
        "<div><dt>Date</dt><dd>" + dayLong(s.date) + "</dd></div>" +
        "<div><dt>Time</dt><dd>" + timeText(s.time) + " · " + s.minutes + " min</dd></div>" +
        "<div><dt>Client paid</dt><dd>" + money(s.price) + "</dd></div>" +
        "<div><dt>You receive (85%)</dt><dd>" + money(gain) + "</dd></div>" +
        "<div><dt>Status</dt><dd>" + statusText(s) + "</dd></div></dl>";
    openModal("Session details", body, [{ label: "Close", cls: "btn-navy" }]);
}

function showCancel(s) {
    const body = "<p class='mb-0'>Cancel the session with <strong>" + esc(s.client) + "</strong> on " + dayShort(s.date) + " at " + timeText(s.time) + "?</p>" +
        '<p class="modal-hint">Your client is refunded automatically ' + money(s.price) + ".</p>";
    openModal("Cancel this session?", body, [
        { label: "Cancel and refund", cls: "btn-navy", onClick: function () { sessions = sessions.filter((x) => x.id !== s.id); render(); } },
        { label: "Keep it", cls: "btn-line" }
    ]);
}