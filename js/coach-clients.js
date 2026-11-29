"use strict";
// ELVA | js/coach-clients.js  (only for coach/coach-clients.html)
// Load order: data.js, coach-common.js, coach-clients.js (all with defer).
//   1. STATE and small functions (initials, earned, next session...)
//   2. create*() builds one element; render*() writes the list or the detail
//   3. EVENTS    : search, "View details", "All clients", "Show all"
// The page has 2 views: the LIST and the DETAIL of one client. Only one is visible.
// The chosen client is kept in the address (#client-1), so the browser's Back button works.

// ---------------------------------------------------------------- 1. STATE AND FUNCTIONS
const HISTORY_STEP = 5;                     // how many past sessions are shown before "Show all"
let query = "";                             // what the coach typed in the search box
let shown = HISTORY_STEP;                   // how many history rows are visible in the detail

const clientGrid = $("clientGrid");
const listView = $("listView");
const detailView = $("detailView");

function initials(name) {
    const p = name.split(" ");
    return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
}
function historyOf(c) { return siteData.clientHistory.filter((h) => h.clientId === c.id); }   // newest first in the data
function isNewClient(c) { return c.since.slice(0, 7) === toISO(TODAY).slice(0, 7); }          // first booking this month
function nextSession(c) { return siteData.coachSessions.filter((s) => s.clientId === c.id).sort(byDate)[0] || null; }
function earned(c) { return historyOf(c).reduce((sum, h) => sum + mine(h.price), 0); }
function hours(c) {
    const h = historyOf(c).reduce((sum, x) => sum + x.minutes, 0) / 60;
    return (Math.round(h * 10) / 10) + " h";
}
function sinceText(c) { return toDate(c.since).toLocaleDateString("en-US", { month: "short", year: "numeric" }); }
function nextShort(s) { return s ? dayLabel(s.date) + " · " + timeText(s.time) : "No session booked"; }

// ---------------------------------------------------------------- 2. CREATE ELEMENTS
// The colour and the size of the avatar are decided by the CSS: avatar-1..6 (colour) and avatar-big (size)
function createAvatar(c, big) {
    return make("span", "avatar avatar-" + (((c.id - 1) % 6) + 1) + (big ? " avatar-big" : ""), initials(c.name));
}

function labelAndValue(label, value, className) {
    const box = make("div", className);
    box.append(make("span", "stat-label", label), make("strong", "", value));
    return box;
}

function createClientCard(c) {
    const card = make("article", "client-card");

    const id = make("div", "client-id");
    id.append(make("h2", "client-name", c.name), make("p", "client-kind", c.kind));
    const top = make("div", "client-top");
    top.append(createAvatar(c, false), id);
    if (isNewClient(c)) top.append(make("span", "tag tag-wait", "New"));

    const stats = make("div", "client-stats");
    stats.append(labelAndValue("Sessions together", historyOf(c).length), labelAndValue("Next session", nextShort(nextSession(c))));

    const earnedText = make("span", "client-earned", "You earned ");
    earnedText.append(make("strong", "", money(earned(c))));
    const foot = make("div", "client-foot");
    foot.append(earnedText, makeButton("btn-line btn-small", "View details", { client: c.id }));

    card.append(top, stats, foot);
    return card;
}

function createHistoryRow(h) {
    const li = make("li", "history-row");
    const tag = h.status === "paid" ? make("span", "tag tag-ok", "Paid out") : make("span", "tag tag-done", "Completed · payout soon");
    li.append(make("span", "history-date", monthDay(h.date)), make("span", "history-title", h.title + " · " + h.minutes + " min"), tag);
    return li;
}

function createNextBox(next) {
    const box = make("div", "next-box");
    const text = make("div", "next-text");
    text.append(make("p", "next-label", "Next session"));

    if (!next) {
        text.append(make("p", "next-when", "No session booked"));
        box.append(text);
        return box;
    }
    const iconBox = make("span", "icon-box");
    iconBox.append(icon("calendar", 19, 1.9));
    text.append(make("p", "next-when", dayLabel(next.date) + " · " + timeText(next.time)),
                make("p", "next-sub", next.title + " · " + next.minutes + " min"));
    box.append(iconBox, text);
    if (daysFromToday(next.date) === 0) {            // today: the coach can join
        const join = make("a", "btn-join", "Join session");
        join.href = "session-room.html";
        box.append(join);
    }
    return box;
}

function createHistoryBox(c, next) {
    const history = historyOf(c);
    const box = make("div");
    if (history.length === 0) {
        box.append(make("p", "empty-note", "No finished session yet." + (next ? " Your first one is on " + dayLong(next.date) + "." : "")));
        return box;
    }
    const ul = make("ul", "history-list");
    ul.append(...history.slice(0, shown).map(createHistoryRow));
    box.append(ul);
    if (history.length > shown) {
        box.append(makeButton("btn-line btn-small history-more", "Show all " + history.length + " sessions", { more: "1" }));
    }
    return box;
}

// ---------------------------------------------------------------- 3. RENDER
function renderList() {
    $("subtitle").textContent = "The " + COACH.totalClients + " people you coach.";
    const q = query.trim().toLowerCase();
    const list = siteData.coachClients.filter((c) => c.name.toLowerCase().includes(q));

    if (list.length === 0) {
        clientGrid.replaceChildren(make("p", "empty-note", 'No client found for "' + query + '".'));
        return;
    }
    clientGrid.replaceChildren(...list.map(createClientCard));
}

function renderDetail(c) {
    const next = nextSession(c);

    // top bar: back button + path
    const back = makeButton("btn-line btn-back", "", { back: "1" });
    back.append(icon("back", 16, 2.4), "All clients");
    const crumb = make("span", "crumb", "Clients / ");
    crumb.append(make("strong", "", c.name));
    const bar = make("div", "detail-bar");
    bar.append(back, crumb);

    // head of the card
    const titles = make("div");
    titles.append(make("h1", "detail-name", c.name), make("p", "detail-sub", c.kind + " · coaching with you since " + sinceText(c)));
    const head = make("div", "detail-head");
    head.append(createAvatar(c, true), titles);
    if (isNewClient(c)) head.append(make("span", "tag tag-wait", "New"));

    // left column: numbers + next session
    const mini = make("div", "mini-grid");
    mini.append(labelAndValue("Sessions together", historyOf(c).length, "mini"),
                labelAndValue("Hours coached", hours(c), "mini"),
                labelAndValue("You earned", money(earned(c)), "mini mini-wide"));
    const left = make("div", "detail-left");
    left.append(mini, createNextBox(next));

    // right column: history
    const right = make("div", "detail-right");
    right.append(make("h2", "history-title-h", "History together"), createHistoryBox(c, next));

    const cols = make("div", "detail-cols");
    cols.append(left, right);
    const card = make("section", "detail-card");
    card.append(head, cols);

    detailView.replaceChildren(bar, card);
}

// Shows the list or the detail, depending on the address (#client-3 = detail of client 3)
function render() {
    const match = location.hash.match(/^#client-(\d+)$/);
    const c = match ? findClient(match[1]) : null;
    listView.hidden = !!c;
    detailView.hidden = !c;
    if (c) renderDetail(c); else renderList();
}

// ---------------------------------------------------------------- 4. EVENTS
document.addEventListener("click", (e) => {
    const open = e.target.closest("[data-client]");
    if (open) {
        shown = HISTORY_STEP;
        location.hash = "client-" + open.dataset.client;   // triggers "hashchange" below
        return;
    }
    if (e.target.closest("[data-back]")) {
        history.pushState(null, "", location.pathname);    // back to the list without a "#"
        render();
        return;
    }
    if (e.target.closest("[data-more]")) { shown = 999; render(); }
});

window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
window.addEventListener("popstate", render);

$("search").addEventListener("input", (e) => { query = e.target.value; renderList(); });

render();                                   // first display