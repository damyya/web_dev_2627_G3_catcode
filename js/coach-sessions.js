"use strict";
// ELVA | js/coach-sessions.js  (only for coach/coach-sessions.html)
// Load order: data.js, coach-common.js, coach-sessions.js (all with defer).
//   1. STATE     : which tab is open, which month is chosen in "Past"
//   2. create*() : build one element from one object; render*() : build a whole tab
//   3. EVENTS    : tabs, month filter, Publish/Delete, View details
// Pattern of the lab: an event changes the data, then calls render() again.

// ---------------------------------------------------------------- 1. STATE
const TABS = ["upcoming", "past", "mine"];
let currentTab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "upcoming";
let pastMonth = "all";                      // "all" or "2026-11"

const tabs = $("tabs");
const tabContent = $("tabContent");

// ---------------------------------------------------------------- 2. RENDER
function renderTabs() {
    const labels = {
        upcoming: ["Upcoming", siteData.coachSessions.length],
        past: ["Past", siteData.coachPastSessions.length],
        mine: ["My sessions", siteData.coachOffers.length]
    };
    tabs.replaceChildren(...TABS.map((key) => {
        const button = makeButton("tab-btn" + (key === currentTab ? " active" : ""), labels[key][0], { tab: key });
        button.setAttribute("role", "tab");
        button.setAttribute("aria-selected", key === currentTab);
        button.append(make("span", "tab-count", labels[key][1]));
        return button;
    }));

    const subtitles = {
        upcoming: "Everything is already paid. Just show up on time.",
        past: "Your finished sessions and when ELVA pays you.",
        mine: "The sessions clients can book from your profile."
    };
    $("subtitle").textContent = subtitles[currentTab];
}

function panel() { return make("section", "panel"); }
function emptyPanel(text) { const p = panel(); p.append(make("p", "empty-note", text)); return p; }

// ----- Upcoming: grouped by day
function createUpcomingRow(s) {
    const t = timeParts(s.time);
    const diff = daysFromToday(s.date);
    const li = make("li", "session-row");

    const time = make("div", "session-time", t.t);
    time.append(make("small", "", t.ap));

    const info = make("div", "session-info");
    info.append(make("p", "row-name", clientName(s.clientId)), make("p", "row-sub", s.title + " · " + s.minutes + " min"));

    const gain = make("span", "row-money", "You receive");
    gain.append(make("strong", "", money(mine(s.price))));
    const meta = make("div", "row-meta");
    meta.append(gain, make("span", "tag tag-ok", "Client paid"));

    const actions = make("div", "row-actions");
    const room = joinState(s);              // the room is open from 10 minutes before the start until the end
    if (room === "open") {
        const join = make("a", "btn-join");
        join.href = "session-room.html?id=" + s.id;
        join.append(icon("cam", 16), "Join session");
        actions.append(join);
    } else if (diff === 0) {
        actions.append(make("span", "row-hint", room === "later" ? "Opens at " + timeText(hhmmOf(minutesOf(s.time) - JOIN_BEFORE)) : "Session time is over"));
    } else {
        actions.append(make("span", "row-hint", s.isNew ? "New booking" : "In " + plural(diff, "day")));
    }
    actions.append(sessionMenu(s));

    li.append(time, info, meta, actions);
    return li;
}

function renderUpcoming() {
    const list = siteData.coachSessions.slice().sort(byDate);
    if (list.length === 0) return emptyPanel("No upcoming session yet.");

    const days = [];
    list.forEach((s) => { if (!days.includes(s.date)) days.push(s.date); });

    const box = panel();
    days.forEach((day) => {
        const group = make("div", "day-group");
        group.append(make("p", "day-label", dayLabel(day) + " · " + dayLong(day)));
        const ul = make("ul", "row-list");
        ul.append(...list.filter((s) => s.date === day).map(createUpcomingRow));
        group.append(ul);
        box.append(group);
    });
    return box;
}

// ----- Past: summary cards + month filter + table
function monthName(ym) {
    const p = ym.split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function pastStatusTag(s) {
    if (s.status === "completed") return make("span", "tag tag-wait", "Completed · payout soon");
    if (s.status === "paid") return make("span", "tag tag-ok", "Paid out · " + s.note.replace("sent ", ""));
    return make("span", "tag tag-bad", "Cancelled · Refunded");
}

function createSummaryCard(label, value, sub) {
    const card = make("div", "summary-card");
    const box = make("span", "icon-box");
    box.append(icon("clock", 20));
    const text = make("div");
    text.append(make("p", "summary-label", label), make("p", "summary-value", value), make("p", "summary-sub", sub));
    card.append(box, text);
    return card;
}

function createPastRow(s) {
    const cancelled = s.status === "cancelled";
    const row = make("div", "past-row");

    const date = make("span", "col-date", monthDay(s.date));
    const who = make("div", "col-who");
    who.append(make("p", "row-name", clientName(s.clientId)), make("p", "row-sub", s.title + " · " + s.minutes + " min"));
    const status = make("span", "col-status");
    status.append(pastStatusTag(s));
    const gain = make("span", "col-money");
    gain.append(make("strong", "", cancelled ? "0 DA" : money(mine(s.price))),
                make("small", "", cancelled ? "Refunded to client" : "of " + money(s.price)));
    const menu = make("span", "col-menu");
    menu.append(dropdown("Actions for " + clientName(s.clientId), [{ label: "View details", data: { action: "details", id: s.id } }]));

    row.append(date, who, status, gain, menu);
    return row;
}

function renderPast() {
    const past = siteData.coachPastSessions;
    const thisMonth = toISO(TODAY).slice(0, 7);
    const waiting = past.filter((s) => s.status === "completed").reduce((n, s) => n + mine(s.price), 0);
    const paidMonth = past.filter((s) => s.status === "paid" && s.date.slice(0, 7) === thisMonth).reduce((n, s) => n + mine(s.price), 0);
    const hours = past.filter((s) => s.status !== "cancelled" && s.date.slice(0, 7) === thisMonth).reduce((n, s) => n + s.minutes, 0) / 60;

    const months = [];
    past.forEach((s) => { const m = s.date.slice(0, 7); if (!months.includes(m)) months.push(m); });
    months.sort().reverse();

    const rows = past.filter((s) => pastMonth === "all" || s.date.slice(0, 7) === pastMonth).sort(byDate).reverse();

    const cards = make("div", "summary-grid");
    cards.append(
        createSummaryCard("Waiting for payout", money(waiting), "ELVA pays you after each session"),
        createSummaryCard("Paid out this month", money(paidMonth), "Already sent to you"),
        createSummaryCard("Hours coached this month", (Math.round(hours * 10) / 10) + " h", "Cancelled sessions not counted")
    );

    const select = make("select", "form-select month-select");
    select.id = "monthSelect";
    select.setAttribute("aria-label", "Choose a month");
    const all = make("option", "", "All months");
    all.value = "all";
    select.append(all);
    months.forEach((m) => {
        const option = make("option", "", monthName(m));
        option.value = m;
        option.selected = m === pastMonth;
        select.append(option);
    });

    const box = panel();
    const head = make("div", "panel-head");
    head.append(make("h2", "panel-title", "Past sessions"), select);
    box.append(head);

    if (rows.length === 0) {
        box.append(make("p", "empty-note", "No past session in this month."));
    } else {
        const titles = make("div", "past-head");
        titles.append(make("span", "col-date", "Date"), make("span", "col-who", "Client"), make("span", "col-status", "Status"),
                      make("span", "col-money", "You receive"), make("span", "col-menu"));
        box.append(titles, ...rows.map(createPastRow));
    }

    const both = document.createDocumentFragment();   // two blocks, no extra <div> around them
    both.append(cards, box);
    return both;
}

// ----- My sessions: the sessions the coach offers
function createOfferCard(o) {
    const card = make("article", "offer-card");

    const top = make("div", "offer-top");
    top.append(make("span", "tag", o.kind), make("span", "tag " + (o.published ? "tag-ok" : "tag-wait"), o.published ? "Published" : "Draft"));
    const meta = make("div", "offer-meta");
    const minutes = make("span");
    minutes.append(icon("clock", 14), o.minutes + " min");
    const price = make("span");
    price.append(make("strong", "", money(o.price)));
    meta.append(minutes, price);
    const body = make("div", "offer-body");
    body.append(top, make("h2", "offer-title", o.title), meta);

    const edit = make("a", "btn-line btn-small", "Edit");
    edit.href = "coach-create-session.html?id=" + o.id;
    const actions = make("span", "d-flex align-items-center gap-2");
    actions.append(edit, dropdown("Actions for " + o.title, [
        { label: o.published ? "Unpublish" : "Publish", data: { offer: "toggle", id: o.id } },
        { label: "Delete", danger: true, data: { offer: "delete", id: o.id } }
    ]));
    const foot = make("div", "offer-foot");
    foot.append(make("span", "", o.published ? o.booked + " booked this month" : "Not published yet"), actions);

    card.append(body, foot);
    return card;
}

function renderMine() {
    const add = make("a", "offer-add");
    add.href = "coach-create-session.html";
    const plus = make("span");
    plus.append(icon("plus", 22, 2.4));
    add.append(plus, "Create a session");

    const grid = make("div", "offer-grid");
    grid.append(...siteData.coachOffers.map(createOfferCard), add);
    return grid;
}

function render() {
    renderTabs();
    const views = { upcoming: renderUpcoming, past: renderPast, mine: renderMine };
    tabContent.replaceChildren(views[currentTab]());
}

// ---------------------------------------------------------------- 3. EVENTS
function askDelete(o) {
    const text = make("p", "mb-0", "Delete ");
    text.append(make("strong", "", o.title), "? Sessions already booked stay in your Upcoming list.");
    openModal("Delete this session?", [text], [
                { label: "Delete", cls: "btn-navy", onClick: () => {
            deleteOffer(o.id)                                                           // 1. ask the database
                .then(() => {
                    siteData.coachOffers = siteData.coachOffers.filter((x) => x.id !== o.id);   // 2. change the data
                    render();                                                                    // 3. show it again
                })
                .catch((err) => alert(err.message));
        } },
        { label: "Keep it", cls: "btn-line" }
    ]);
}

document.addEventListener("click", (e) => {
    const tabBtn = e.target.closest("[data-tab]");
    if (tabBtn) {
        currentTab = tabBtn.dataset.tab;
        history.replaceState(null, "", "#" + currentTab);   // the tab stays after a refresh
        render();
        return;
    }

    const offerBtn = e.target.closest("[data-offer]");
    if (offerBtn) {
        const o = siteData.coachOffers.find((x) => x.id === Number(offerBtn.dataset.id));
        if (!o) return;
                if (offerBtn.dataset.offer === "toggle") {
            setOfferPublished(o.id, !o.published)       // 1. ask the database
                .then((saved) => {
                    o.published = saved.published;      // 2. the database said OK: change the data
                    render();                           // 3. show it again
                })
                .catch((err) => alert(err.message));    // the database said no: tell the coach
        }
        if (offerBtn.dataset.offer === "delete") askDelete(o);
        return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (actionBtn) handleSessionAction(actionBtn.dataset.action, actionBtn.dataset.id);
});

// the select is created by render(), so we listen on the document (event delegation)
document.addEventListener("change", (e) => {
    if (e.target.id === "monthSelect") { pastMonth = e.target.value; render(); }
});

 // First display: ask the database for my offers, then draw the page
getMyOffers()
    .then((offers) => {
        siteData.coachOffers = offers;      // 1. change the data (now it comes from MySQL)
        render();                           // 2. show it
    })
    .catch((err) => {
        console.error(err.message);         // not logged in, server down...
        siteData.coachOffers = [];          // show an empty list, not the demo data
        render();
    });                                 // first display