"use strict";

/* ELVA | join-session.js: video room of the client (simulation, like the coach room) */

(function () {
    const user = requireUser();                                   // sends to login if nobody is logged in
    const params = new URLSearchParams(window.location.search);   // join-session.html?id=1
    const mine = dataForUser(siteData.clientSessions);
    const page = dataForUser(siteData.clientCoachPages)[0];
    const coach = page ? page.coach : { name: "Your coach" };
    const wanted = Number(params.get("id"));
    const upcoming = mine.filter(function (s) { return s.status === "upcoming"; });
    const session = upcoming.find(function (s) { return s.id === wanted; }) || upcoming[0];

    function $(id) { return document.getElementById(id); }
    function make(tag, cls, text) {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    }
    function initials(name) {
        return name.split(" ").map(function (w) { return w[0]; }).slice(0, 2).join("").toUpperCase();
    }
    function clock(seconds) {
        const m = Math.floor(seconds / 60);
        return String(m).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
    }

    // small icons
    const PATHS = {
        mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
        micoff: '<path d="M3 3l18 18"/><path d="M9 9v2a3 3 0 0 0 5 2M15 9V6a3 3 0 0 0-6 0M5 11a7 7 0 0 0 11 5.7M12 18v3"/>',
        cam: '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3"/>',
        camoff: '<path d="M3 3l18 18"/><path d="M7 6h6a3 3 0 0 1 3 3v3M16 10l5-3v10M3 8v7a3 3 0 0 0 3 3h8"/>',
        end: '<path d="M4 15c4-4 12-4 16 0l-2 3-3-1.5v-2.5c-2-.7-4-.7-6 0v2.5L6 18z"/>',
        clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
    };
    function icon(name, size, stroke) {
        const span = make("span");
        span.style.display = "inline-flex";
        span.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + stroke + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + PATHS[name] + '</svg>';
        return span;
    }

    const state = {
        mic: true,
        cam: true,
        camReady: false,
        camProblem: "",
        coachHere: false,
        secondsLeft: session ? session.duration * 60 : 0
    };
    let stream = null;

    /* ---------- camera ---------- */
    async function startCamera() {
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            $("selfVideo").srcObject = stream;
            state.camReady = true;
        } catch (e) {
            state.camProblem = "Your camera or microphone is not available. Allow them in the browser (the lock icon next to the address), then reload.";
        }
        render();
    }
    function stopCamera() { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); }
    function setTracks(kind, on) {
        if (!stream) return;
        (kind === "audio" ? stream.getAudioTracks() : stream.getVideoTracks()).forEach(function (t) { t.enabled = on; });
    }

    /* ---------- build elements ---------- */
    function createControl(key, iconName, label, off) {
        const b = make("button", "ctrl" + (off ? " is-off" : ""));
        b.type = "button";
        b.dataset.control = key;
        b.setAttribute("aria-label", label);
        b.setAttribute("aria-pressed", off);
        b.append(icon(iconName, 23, 2));
        return b;
    }
    function createEnd() {
        const b = make("button", "ctrl-end");
        b.type = "button";
        b.dataset.control = "end";
        b.append(icon("end", 21, 2), "Leave session");
        return b;
    }
    function createRow(label, value) {
        const row = make("div", "side-row");
        row.append(make("dt", "", label), make("dd", "", value));
        return row;
    }
    function endTime() {
        const p = session.time.split(":");
        const total = Number(p[0]) * 60 + Number(p[1]) + session.duration;
        return String(Math.floor(total / 60) % 24).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0");
    }

    /* ---------- render ---------- */
    function renderInfo() {
        const person = make("div", "side-person");
        const who = make("div");
        const name = make("p", "side-name", coach.name);
        name.id = "infoName";
        who.append(name, make("p", "side-sub", session.title));
        person.append(make("span", "side-avatar", initials(coach.name)), who);

        const rows = make("dl", "side-rows");
        rows.append(
            createRow("Date", session.date),
            createRow("Time", session.time + " to " + endTime()),
            createRow("Duration", session.duration + " min")
        );
        const card = $("infoCard");
        card.replaceChildren(person, rows);

        if (page && page.note) {
            const note = make("p", "side-sub", "Coach note: " + page.note.text);
            note.style.marginTop = "14px";
            card.append(note);
        }
    }

    function renderStage() {
        $("remoteAvatar").textContent = initials(coach.name);
        $("remoteName").textContent = coach.name;
        $("remoteStatus").textContent = state.coachHere ? "Camera on · connected" : coach.name.split(" ")[0] + " is joining…";
        $("camNote").textContent = state.camProblem;
        $("stageTag").textContent = session.title + " · " + session.duration + " min";
        $("selfAvatar").textContent = initials(user.name);
        $("selfBox").classList.toggle("has-video", state.camReady && state.cam);
    }

    function renderControls() {
        $("controls").replaceChildren(
            createControl("mic", state.mic ? "mic" : "micoff", state.mic ? "Mute microphone" : "Unmute microphone", !state.mic),
            createControl("cam", state.cam ? "cam" : "camoff", state.cam ? "Turn camera off" : "Turn camera on", !state.cam),
            createEnd()
        );
    }

    function renderTop() {
        const live = $("liveBadge");
        live.className = "room-pill" + (state.coachHere ? " is-live" : "");
        live.replaceChildren(make("span", "room-dot"), state.coachHere ? "Live" : "Waiting");

        $("timer").replaceChildren(icon("clock", 17, 2), state.secondsLeft > 0 ? clock(state.secondsLeft) + " left" : "Time is over");
    }

    function render() {
        renderStage();
        renderControls();
        renderTop();
    }

    function renderClosed() {
        const box = make("section", "room-empty");
        const back = make("a", "btn-orange", "Back to my sessions");
        back.href = "session.html";
        box.append(make("h1", "", "No session to join"),
                   make("p", "", "You have no upcoming session. Check the My sessions page."),
                   back);
        $("roomMain").replaceChildren(box);
        $("liveBadge").replaceChildren();
        $("timer").replaceChildren();
    }

    /* ---------- leave window ---------- */
    function openLeaveModal() {
        $("modalTitle").textContent = "Leave the session?";
        $("modalBody").replaceChildren(make("p", "mb-0", "The call will stop for you. You can join again while the session is open."));

        const leave = make("button", "btn-navy", "Leave session");
        leave.type = "button";
        leave.addEventListener("click", function () {
            stopCamera();
            window.location.href = "session.html";
        });
        const stay = make("button", "btn-line", "Stay in the room");
        stay.type = "button";
        stay.setAttribute("data-bs-dismiss", "modal");
        $("modalFooter").replaceChildren(leave, stay);

        bootstrap.Modal.getOrCreateInstance($("actionModal")).show();
    }

    /* ---------- events ---------- */
    document.addEventListener("click", function (e) {
        const control = e.target.closest("[data-control]");
        if (!control) return;
        const key = control.dataset.control;

        if (key === "mic") { state.mic = !state.mic; setTracks("audio", state.mic); render(); }
        if (key === "cam") { state.cam = !state.cam; setTracks("video", state.cam); render(); }
        if (key === "end") { openLeaveModal(); }
    });

    function setupNotes() {
        const box = $("notes");
        const key = "elva_client_notes_" + session.id;
        try { box.value = localStorage.getItem(key) || ""; } catch (e) { /* no storage */ }
        $("lockLabel").replaceChildren(icon("lock", 13, 2.2), "Only you see this");
        box.addEventListener("input", function () {
            try {
                localStorage.setItem(key, box.value);
                $("notesSaved").textContent = "Saved";
            } catch (e) {
                $("notesSaved").textContent = "Not saved (browser storage is off)";
            }
        });
    }

    window.addEventListener("pagehide", stopCamera);

    /* ---------- start ---------- */
    if (!session) {
        renderClosed();
    } else {
        renderInfo();
        setupNotes();
        render();
        startCamera();
        setTimeout(function () { state.coachHere = true; render(); }, 3000);   // simulation: coach joins after 3 s
        setInterval(function () {
            if (state.coachHere && state.secondsLeft > 0) { state.secondsLeft -= 1; renderTop(); }
        }, 1000);
    }
})();