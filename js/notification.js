"use strict";

/* ELVA | notifications.js: fills the Notifications page from siteData */

const user = getCurrentUser();
const all = dataForUser(siteData.clientNotifications);

// Bootstrap icon of each type
const ICONS = {
    coaching: "bi-person-check",
    workouts: "bi-lightning-charge",
    nutrition: "bi-droplet"
};

let currentFilter = "all";

function byId(id) { return document.getElementById(id); }

// Navbar avatar initials
byId("user-avatar").textContent = user.name.split(" ").map(function (w) { return w[0]; }).join("");

// Date as YYYY-MM-DD, shifted by days (0 = today, -1 = yesterday)
function dayString(offset) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.getFullYear() + "-" +
           String(d.getMonth() + 1).padStart(2, "0") + "-" +
           String(d.getDate()).padStart(2, "0");
}

// Build one notification card
function buildCard(n) {
    const card = document.createElement("article");
    card.className = "notification-card" + (n.unread ? " is-unread" : "");

    const icon = document.createElement("span");
    icon.className = "icon-box";
    const i = document.createElement("i");
    i.className = "bi " + ICONS[n.type];
    icon.append(i);

    const body = document.createElement("div");
    body.className = "notification-body";
    const title = document.createElement("strong");
    title.textContent = n.title;
    const text = document.createElement("p");
    text.textContent = n.text;
    body.append(title, text);

    const time = document.createElement("span");
    time.className = "notification-time";
    time.textContent = n.time;

    card.append(icon, body, time);
    return card;
}

// Fill one section (Today or Yesterday); returns how many cards it shows
function fillSection(sectionId, offset, items) {
    const section = byId(sectionId);
    section.querySelectorAll(".notification-card").forEach(function (c) { c.remove(); });

    const rows = items.filter(function (n) { return n.daysAgo === offset; });
    rows.forEach(function (n) { section.append(buildCard(n)); });
    section.hidden = rows.length === 0;
    return rows.length;
}

function render() {
    const items = all.filter(function (n) {
        return currentFilter === "all" || n.type === currentFilter;
    });
    const shown = fillSection("todaySection", 0, items) +
                  fillSection("yesterdaySection", 1, items);
    byId("emptyNotes").hidden = shown > 0;
}
// Counter (top right) and "All" count
const unreadCount = all.filter(function (n) { return n.unread; }).length;
byId("newCount").textContent = unreadCount;
byId("newLabel").textContent = unreadCount === 1 ? "new notification" : "new notifications";
byId("allCount").textContent = all.length;

// Filter buttons
document.querySelectorAll(".filter-btn").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
        e.preventDefault();   // the links use href="#"
        document.querySelectorAll(".filter-btn").forEach(function (b) {
            b.classList.toggle("active", b === btn);
        });
        currentFilter = btn.dataset.filter;
        render();
    });
});

render();