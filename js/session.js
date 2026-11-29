"use strict";

/* ELVA | session.js: fills the "My sessions" page from siteData */

const user = getCurrentUser();
const all = dataForUser(siteData.clientSessions);

let currentTab = "upcoming";
let selectedId = null;

function byId(id) { return document.getElementById(id); }

// Navbar avatar initials
byId("user-avatar").textContent = user.name.split(" ").map(function (w) { return w[0]; }).join("");

// Build one session row
function buildRow(s) {
    const row = document.createElement("div");
    row.className = "session-row";
    row.dataset.id = s.id;

    const avatar = document.createElement("span");
    avatar.className = "avatar orange";
    avatar.textContent = s.title[0];

    const info = document.createElement("div");
    info.className = "session-info";
    const name = document.createElement("div");
    name.className = "session-name";
    name.textContent = s.title;
    const meta = document.createElement("div");
    meta.className = "session-meta";
    meta.textContent = s.date + " · " + s.time + " · " + s.duration + " min";
    info.append(name, meta);

    row.append(avatar, info);

    if (s.status === "upcoming") {
        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = "btn-line btn-small cancel-btn";
        cancel.textContent = "Cancel";
        cancel.addEventListener("click", function (e) {
            e.stopPropagation();
            s.status = "cancelled";          // demo only: change lasts until page reload
            byId("sessionNote").textContent = s.title + " was cancelled.";
            byId("sessionNote").classList.remove("ok");
            render();
        });
        row.append(cancel);
    }

    // click a row to select it (used by the Join button)
    row.addEventListener("click", function () {
        selectedId = s.id;
        document.querySelectorAll(".session-row").forEach(function (r) {
            r.classList.toggle("is-selected", r === row);
        });
    });

    return row;
}

function render() {
    const list = byId("sessionList");
    list.querySelectorAll(".session-row").forEach(function (r) { r.remove(); });

    const rows = all.filter(function (s) { return s.status === currentTab; });
    rows.forEach(function (s) { list.append(buildRow(s)); });

    byId("sessionEmpty").hidden = rows.length > 0;
    byId("joinBtn").disabled = currentTab !== "upcoming" || rows.length === 0;
    selectedId = null;
}

// Tabs
byId("sessionTabs").addEventListener("click", function (e) {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    document.querySelectorAll("#sessionTabs .chip").forEach(function (b) {
        b.classList.toggle("active", b === btn);
    });
    currentTab = btn.dataset.tab;
    byId("sessionNote").textContent = "";
    render();
});

// Join button
byId("joinBtn").addEventListener("click", function () {
    const note = byId("sessionNote");
    const target = all.find(function (s) { return s.id === selectedId; })
                || all.find(function (s) { return s.status === "upcoming"; });
    if (!target) {
        note.classList.remove("ok");
        note.textContent = "No upcoming session to join.";
        return;
    }
    note.classList.add("ok");
    note.textContent = "Joining " + target.title + " on " + target.date + " at " + target.time + "...";
});

render();