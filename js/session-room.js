"use strict";
// ELVA | js/session-room.js  (only for coach/session-room.html)
// Load order: data.js, coach-common.js, session-room.js (all with defer).
//   1. STATE and small functions (which session, the camera, the timer)
//   2. create*() build small elements; render*() write each part of the page from the state
//   3. EVENTS: the 3 buttons (microphone, camera, end), the notes
// Pattern of the lab: an event changes the state, then calls render() again.
// IMPORTANT: this is a SIMULATION. Your own camera is real, but the client is not: a real call between
// two computers needs a server (WebRTC + PHP, later). Here the client "joins" after 3 seconds.

// ---------------------------------------------------------------- 1. STATE AND FUNCTIONS
const params = new URLSearchParams(window.location.search);          // room.html?id=1  ->  id = 1
const todays = siteData.coachSessions.filter((s) => s.date === toISO(TODAY)).sort(byDate);
const session = params.get("id") ? findSession(params.get("id")) : todays[0];

const state = {
    mic: true,                                                       // microphone on?
    cam: true,                                                       // camera on?
    camReady: false,                                                 // did the browser give us the camera?
    camProblem: "",                                                  // message when it did not
    clientHere: false,                                               // the client joined?
    secondsLeft: session ? session.minutes * 60 : 0
};
let stream = null;                                                   // the camera and microphone of the coach

function initials(name) { return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase(); }
function clock(seconds) {                                            // 3600 -> "60:00"
    const m = Math.floor(seconds / 60);
    return String(m).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
}
function notesKey() { return "elva_notes_" + session.id; }

// ---- the camera: the browser asks the coach for permission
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
function stopCamera() { if (stream) stream.getTracks().forEach((t) => t.stop()); }
function setTracks(kind, on) {                                       // switch the microphone or the camera on/off
    if (!stream) return;
    (kind === "audio" ? stream.getAudioTracks() : stream.getVideoTracks()).forEach((t) => { t.enabled = on; });
}

// ---------------------------------------------------------------- 2. CREATE ELEMENTS
// A round button of the control bar. data-control tells the click listener what to do.
function createControl(key, iconName, label, off) {
    const button = makeButton("ctrl" + (off ? " is-off" : ""), "", { control: key });
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-pressed", off);
    button.append(icon(iconName, 23, 2));
    return button;
}
function createEnd() {
    const button = makeButton("ctrl-end", "", { control: "end" });
    button.append(icon("end", 21, 2), "End session");
    return button;
}
function createRow(label, value, strong) {                           // one line of the info card
    const row = make("div", "side-row" + (strong ? " is-strong" : ""));
    row.append(make("dt", "", label), make("dd", "", value));
    return row;
}
function createPill(text, live) {                                    // "Live" / "Waiting" badge
    const wrap = document.createDocumentFragment();
    if (live !== undefined) wrap.append(make("span", "room-dot"));
    wrap.append(text);
    return wrap;
}

// ---------------------------------------------------------------- 3. RENDER
function renderInfo() {
    const c = findClient(session.clientId);
    const person = make("div", "side-person");
    const who = make("div");
    const name = make("p", "side-name", c.name);
    name.id = "infoName";
    who.append(name, make("p", "side-sub", session.title));
    person.append(make("span", "side-avatar", initials(c.name)), who);

    const rows = make("dl", "side-rows");
    rows.append(
        createRow("Time", timeText(session.time) + " to " + timeText(hhmmOf(minutesOf(session.time) + session.minutes))),
        createRow("Client paid", money(session.price)),
        createRow("You receive (85%)", money(mine(session.price)), true)
    );
    $("infoCard").replaceChildren(person, rows);
}

function renderStage() {
    const c = findClient(session.clientId);
    $("remoteAvatar").textContent = initials(c.name);
    $("remoteName").textContent = c.name;
    $("remoteStatus").textContent = state.clientHere ? "Camera on · connected" : c.name.split(" ")[0] + " is joining…";
    $("camNote").textContent = state.camProblem;
    $("stageTag").textContent = session.title + " · " + session.minutes + " min";
    $("selfAvatar").textContent = initials(COACH.firstName + " " + COACH.lastName);
    $("selfBox").classList.toggle("has-video", state.camReady && state.cam);      // the state is a CSS class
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
    live.className = "room-pill" + (state.clientHere ? " is-live" : "");
    live.replaceChildren(createPill(state.clientHere ? "Live" : "Waiting", state.clientHere));

    const timer = $("timer");
    timer.replaceChildren(icon("clock", 17, 2), state.secondsLeft > 0 ? clock(state.secondsLeft) + " left" : "Time is over");
}

function render() {
    renderStage();
    renderControls();
    renderTop();
}

// A page with nothing to show: no session, or the room is not open
function renderClosed(title, text) {
    const box = make("section", "room-empty");
    const back = make("a", "btn-orange", "Back to my sessions");
    back.href = "coach-sessions.html";
    box.append(make("h1", "", title), make("p", "", text), back);
    $("roomMain").replaceChildren(box);
    $("liveBadge").replaceChildren();
    $("timer").replaceChildren();
}

// ---------------------------------------------------------------- 4. EVENTS
document.addEventListener("click", (e) => {
    const control = e.target.closest("[data-control]");
    if (!control) return;
    const key = control.dataset.control;

    if (key === "mic") {
        state.mic = !state.mic;                                      // 1. change the state
        setTracks("audio", state.mic);
        render();                                                    // 2. show it again
    }
    if (key === "cam") {
        state.cam = !state.cam;
        setTracks("video", state.cam);
        render();
    }
    if (key === "end") {
        const text = make("p", "mb-0", "The call will stop for you and for " + findClient(session.clientId).name.split(" ")[0] + ".");
        openModal("End the session?", [text], [
            { label: "End session", cls: "btn-navy", onClick: () => {
                stopCamera();
                window.location.href = "coach-sessions.html";        // simulation: the data does not change
            } },
            { label: "Stay in the room", cls: "btn-line" }
        ]);
    }
});

// The private notes are saved in the browser as the coach types (only a demo: PHP + the database later)
function showSaved() { $("notesSaved").textContent = "Saved"; }
function setupNotes() {
    const box = $("notes");
    try { box.value = localStorage.getItem(notesKey()) || ""; } catch (e) { /* no storage */ }
    $("lockLabel").replaceChildren(icon("lock", 13, 2.2), "Only you see this");
    box.addEventListener("input", () => {
        try { localStorage.setItem(notesKey(), box.value); showSaved(); } catch (e) { $("notesSaved").textContent = "Not saved (browser storage is off)"; }
    });
}

window.addEventListener("pagehide", stopCamera);                     // never leave the camera light on

// ---------------------------------------------------------------- 5. START
if (!session) {
    renderClosed("No session to join", "You have no session today. Your next sessions are in the Sessions page.");
} else if (joinState(session) !== "open") {
    renderClosed("The room is not open", "The room opens " + JOIN_BEFORE + " minutes before the start and closes when the session ends.");
} else {
    renderInfo();
    setupNotes();
    render();
    startCamera();
    setTimeout(() => { state.clientHere = true; render(); }, 3000);   // the client "joins" after 3 seconds (simulation)
    setInterval(() => {                                               // the countdown starts when the client is here
        if (state.clientHere && state.secondsLeft > 0) { state.secondsLeft -= 1; renderTop(); }
    }, 1000);
}