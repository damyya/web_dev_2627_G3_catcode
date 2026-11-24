// ELVA | coach-sessions.js  (only for coach/coach-sessions.html)
// Needs js/coach-common.js loaded before (data, helpers and pop-up windows live there).
//
//   1. STATE     : which tab is open, which month is chosen in "Past"
//   2. render*() : one function per tab, they write the page from the data
//   3. EVENTS    : what happens when the coach clicks something
// Every time the data changes, we call render() again and the whole page updates.

// ---------------------------------------------------------------- 1. STATE
const TABS = ["upcoming", "past", "mine"];
let currentTab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "upcoming";
let pastMonth = "all";                      // "all" or "2026-11"

const ICON_CAM = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="12.5" height="12" rx="3"/><path d="M15.5 10.5 21 7.5v9l-5.5-3"/></svg>';
const ICON_CLOCK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const ICON_PLUS = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

// ---------------------------------------------------------------- 2. RENDER
function renderTabs() {
    const labels = {
        upcoming: ["Upcoming", sessions.length],
        past: ["Past", pastSessions.length],
        mine: ["My sessions", mySessions.length]
    };
    $("tabs").innerHTML = TABS.map(function (key) {
        return '<button type="button" role="tab" class="tab-btn' + (key === currentTab ? " active" : "") + '" aria-selected="' + (key === currentTab) + '" data-tab="' + key + '">' +
            labels[key][0] + '<span class="tab-count">' + labels[key][1] + "</span></button>";
    }).join("");

    const sub = {
        upcoming: "Everything is already paid. Just show up on time.",
        past: "Your finished sessions and when ELVA pays you.",
        mine: "The sessions clients can book from your profile."
    };
    $("subtitle").textContent = sub[currentTab];
}

// ----- Upcoming: grouped by day
function renderUpcoming() {
    const list = sessions.slice().sort(byDate);
    if (list.length === 0) return '<section class="panel"><p class="empty-note">No upcoming session yet.</p></section>';

    const days = [];
    list.forEach(function (s) { if (!days.includes(s.date)) days.push(s.date); });

    let html = '<section class="panel">';
    days.forEach(function (day, i) {
        html += '<div class="day-group"' + (i === 0 ? ' style="margin-top:0"' : "") + '><p class="day-label">' + dayLabel(day) + " · " + dayLong(day) + '</p><ul class="row-list">';
        list.filter((s) => s.date === day).forEach(function (s) {
            const t = timeParts(s.time);
            const diff = daysFromToday(s.date);
            const hint = s.isNew ? "New booking" : "In " + plural(diff, "day");
            const action = diff === 0
                ? '<a href="session-room.html" class="btn-join">' + ICON_CAM + "Join session</a>"
                : '<span class="row-hint">' + hint + "</span>";
            html += '<li class="session-row">' +
                '<div class="session-time">' + t.t + "<small>" + t.ap + "</small></div>" +
                '<div class="session-info"><p class="row-name">' + esc(s.client) + '</p><p class="row-sub">' + esc(s.title) + " · " + s.minutes + " min</p></div>" +
                '<div class="row-meta"><span class="row-money">You receive<strong>' + money(mine(s.price)) + "</strong></span>" +
                '<span class="tag tag-ok">Paid</span></div>' +
                '<div class="row-actions">' + action + sessionMenu(s) + "</div></li>";
        });
        html += "</ul></div>";
    });
    return html + "</section>";
}

// ----- Past: summary cards + month filter + table
function monthName(ym) {
    const p = ym.split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function pastStatus(s) {
    if (s.status === "completed") return '<span class="tag tag-wait">Completed · payout soon</span>';
    if (s.status === "paid") return '<span class="tag tag-ok">Paid out · ' + esc(s.note.replace("sent ", "")) + "</span>";
    return '<span class="tag tag-bad">Cancelled · Refunded</span>';
}

function pastMenu(s) {
    return '<div class="dropdown"><button type="button" class="more-btn" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Actions for ' + esc(s.client) + '">' + ICON_DOTS + "</button>" +
        '<div class="dropdown-menu dropdown-menu-end"><button type="button" class="dropdown-item" data-action="details" data-id="' + s.id + '">View details</button></div></div>';
}

function renderPast() {
    const waiting = pastSessions.filter((s) => s.status === "completed").reduce((n, s) => n + mine(s.price), 0);
    const thisMonth = toISO(TODAY).slice(0, 7);
    const paidMonth = pastSessions.filter((s) => s.status === "paid" && s.date.slice(0, 7) === thisMonth).reduce((n, s) => n + mine(s.price), 0);
    const hours = pastSessions.filter((s) => s.status !== "cancelled" && s.date.slice(0, 7) === thisMonth).reduce((n, s) => n + s.minutes, 0) / 60;

    const months = [];
    pastSessions.forEach(function (s) { const m = s.date.slice(0, 7); if (!months.includes(m)) months.push(m); });
    months.sort().reverse();

    const rows = pastSessions.filter((s) => pastMonth === "all" || s.date.slice(0, 7) === pastMonth).sort(byDate).reverse();

    function card(label, value, sub) {
        return '<div class="summary-card"><span class="icon-box">' + ICON_CLOCK.replace('width="14" height="14"', 'width="20" height="20"') + '</span><div><p class="summary-label">' + label + '</p><p class="summary-value">' + value + '</p><p class="summary-sub">' + sub + "</p></div></div>";
    }

    let html = '<div class="summary-grid">' +
        card("Waiting for payout", money(waiting), "ELVA pays you after each session") +
        card("Paid out this month", money(paidMonth), "Already sent to you") +
        card("Hours coached this month", (Math.round(hours * 10) / 10) + " h", "Cancelled sessions not counted") +
        '</div><section class="panel"><div class="panel-head"><h2 class="panel-title">Past sessions</h2>' +
        '<select class="form-select month-select" id="monthSelect" aria-label="Choose a month"><option value="all">All months</option>' +
        months.map((m) => '<option value="' + m + '"' + (m === pastMonth ? " selected" : "") + ">" + monthName(m) + "</option>").join("") +
        "</select></div>";

    if (rows.length === 0) return html + '<p class="empty-note">No past session in this month.</p></section>';

    html += '<div class="past-head"><span class="col-date">Date</span><span class="col-who">Client</span><span class="col-status">Status</span><span class="col-money">You receive</span><span class="col-menu"></span></div>';
    rows.forEach(function (s) {
        const cancelled = s.status === "cancelled";
        html += '<div class="past-row">' +
            '<span class="col-date">' + monthDay(s.date) + "</span>" +
            '<div class="col-who"><p class="row-name">' + esc(s.client) + '</p><p class="row-sub">' + esc(s.title) + " · " + s.minutes + " min</p></div>" +
            '<span class="col-status">' + pastStatus(s) + "</span>" +
            '<span class="col-money"><strong>' + (cancelled ? "0 DA" : money(mine(s.price))) + "</strong>" + (cancelled ? "<small>Refunded to client</small>" : "<small>of " + money(s.price) + "</small>") + "</span>" +
            '<span class="col-menu">' + pastMenu(s) + "</span></div>";
    });
    return html + "</section>";
}

// ----- My sessions: the sessions the coach offers
function offerMenu(o) {
    return '<div class="dropdown"><button type="button" class="more-btn" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Actions for ' + esc(o.title) + '">' + ICON_DOTS + "</button>" +
        '<div class="dropdown-menu dropdown-menu-end">' +
        '<button type="button" class="dropdown-item" data-offer="toggle" data-id="' + o.id + '">' + (o.published ? "Unpublish" : "Publish") + "</button>" +
        '<button type="button" class="dropdown-item danger" data-offer="delete" data-id="' + o.id + '">Delete</button></div></div>';
}

function renderMine() {
    let html = '<div class="offer-grid">';
    mySessions.forEach(function (o) {
        html += '<article class="offer-card"><div class="offer-body">' +
            '<div class="offer-top"><span class="tag">' + esc(o.kind) + '</span><span class="tag ' + (o.published ? "tag-ok" : "tag-wait") + '">' + (o.published ? "Published" : "Draft") + "</span></div>" +
            '<h2 class="offer-title">' + esc(o.title) + "</h2>" +
            '<div class="offer-meta"><span>' + ICON_CLOCK + o.minutes + " min</span><span><strong>" + money(o.price) + "</strong></span></div></div>" +
            '<div class="offer-foot"><span>' + (o.published ? o.booked + " booked this month" : "Not published yet") + "</span>" +
            '<span class="d-flex align-items-center gap-2"><a href="coach-create-session.html" class="btn-line btn-small">Edit</a>' + offerMenu(o) + "</span></div></article>";
    });
    html += '<a href="coach-create-session.html" class="offer-add"><span>' + ICON_PLUS + "</span>Create a session</a></div>";
    return html;
}

function render() {
    renderTabs();
    const views = { upcoming: renderUpcoming, past: renderPast, mine: renderMine };
    $("tabContent").innerHTML = views[currentTab]();
}

// ---------------------------------------------------------------- 3. EVENTS
document.addEventListener("click", function (e) {
    const tabBtn = e.target.closest("[data-tab]");
    if (tabBtn) {
        currentTab = tabBtn.dataset.tab;
        history.replaceState(null, "", "#" + currentTab);   // the tab stays after a refresh
        render();
        return;
    }

    const offerBtn = e.target.closest("[data-offer]");
    if (offerBtn) {
        const o = mySessions.find((x) => x.id === Number(offerBtn.dataset.id));
        if (!o) return;
        if (offerBtn.dataset.offer === "toggle") { o.published = !o.published; render(); }
        if (offerBtn.dataset.offer === "delete") {
            openModal("Delete this session?",
                "<p class='mb-0'>Delete <strong>" + esc(o.title) + "</strong>? Sessions already booked stay in your Upcoming list.</p>",
                [{ label: "Delete", cls: "btn-navy", onClick: function () { mySessions = mySessions.filter((x) => x.id !== o.id); render(); } },
                 { label: "Keep it", cls: "btn-line" }]);
        }
        return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (actionBtn) handleSessionAction(actionBtn.dataset.action, actionBtn.dataset.id);
});

document.addEventListener("change", function (e) {
    if (e.target.id === "monthSelect") { pastMonth = e.target.value; render(); }
});

render();