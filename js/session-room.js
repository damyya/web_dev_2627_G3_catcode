"use strict";
// ELVA | js/session-room.js  (only for coach/session-room.html)
// Load order: data.js, coach-common.js, booking-api.js, session-room.js (all with defer).
//   1. STATE and small functions (which session, the camera, the timer)
//   2. create*() build small elements; render*() write each part of the page from the state
//   3. EVENTS: the 3 buttons (microphone, camera, end), the notes
// Pattern of the lab: an event changes the state, then calls render() again.
// IMPORTANT: the video is a SIMULATION. Your own camera is real, the other picture is not (that needs WebRTC).
// The session, the attendance and the notes are real: they come from api/room.php.

// ---------------------------------------------------------------- 1. STATE AND FUNCTIONS
const params = new URLSearchParams(window.location.search);          // room.html?id=1  ->  id = 1
let session = null;                                                  // the booking, from the server
let coachGets = 0;

const state = {
    mic: true,                                                       // microphone on?
    cam: true,                                                       // camera on?
    camReady: false,                                                 // did the browser give us the camera?
    camProblem: "",                                                  // message when it did not
    clientHere: false,                                               // the client joined?
    secondsLeft: 0
};
let stream = null;                                                   // the camera and microphone of the coach

function initials(name) { return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase(); }
function clock(seconds) {                                            // 3600 -> "60:00"
    const m = Math.floor(seconds / 60);
    return String(m).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
}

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
    const c = { name: session.clientName };
    const person = make("div", "side-person");
    const who = make("div");
    const name = make("p", "side-name", c.name);
    name.id = "infoName";
    who.append(name, make("p", "side-sub", session.title));
    person.append(make("span", "side-avatar", initials(c.name)), who);

    const rows = make("dl", "side-rows");
    rows.append(
        createRow("Time", slotRange(session.time, session.minutes)),
        createRow("Client paid", money(session.total)),
        createRow("You receive", money(coachGets), true)
    );
    $("infoCard").replaceChildren(person, rows);
}

function renderStage() {
    const c = { name: session.clientName };
    $("remoteAvatar").textContent = initials(c.name);
    $("remoteName").textContent = c.name;
    $("remoteStatus").textContent = state.clientHere ? "Camera on · connected" : c.name.split(" ")[0] + " is joining…";
    $("camNote").textContent = state.camProblem;
    $("stageTag").textContent = session.title + " · " + session.minutes + " min";
    $("selfAvatar").textContent = initials(session.coachName);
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
        const text = make("p", "mb-0", "The call will stop for you and for " + session.clientName.split(" ")[0] + ".");
        openModal("End the session?", [text], [
            { label: "End session", cls: "btn-navy", onClick: async () => {
                stopCamera();
                await apiPost("room.php", { action: "end", id: session.id }).catch(() => {});
                window.location.href = "coach-sessions.html";
            } },
            { label: "Stay in the room", cls: "btn-line" }
        ]);
    }
});

// The private note is saved in the database, one second after the last key
function setupNotes(text) {
    const box = $("notes");
    let timer = null;
    box.value = text;
    $("lockLabel").replaceChildren(icon("lock", 13, 2.2), "Only you see this");
    box.addEventListener("input", () => {
        $("notesSaved").textContent = "";
        clearTimeout(timer);
        timer = setTimeout(async () => {
            try {
                await apiPost("room.php", { action: "note", id: session.id, body: box.value });
                $("notesSaved").textContent = "Saved";
            } catch (e) {
                $("notesSaved").textContent = "Not saved: " + e.message;
            }
        }, 1000);
    });
}

// never leave the camera light on, and closing the tab counts as leaving
window.addEventListener("pagehide", () => {
    stopCamera();
    if (session) navigator.sendBeacon("../api/room.php", new URLSearchParams({ action: "leave", id: session.id }));
});

// ask the server every 3 seconds if the client is here
async function refresh() {
    const data = await apiGet("room.php?id=" + session.id);
    state.clientHere = data.otherHere;
    state.secondsLeft = data.secondsLeft;
    render();
}

// ---------------------------------------------------------------- 5. START
async function start() {
    let id = Number(params.get("id"));
    if (!id) {                                                        // no id: my next booked session
        const list = await apiGet("bookings.php?status=booked");
        if (list.length === 0) {
            renderClosed("No session to join", "You have no booked session.");
            return;
        }
        id = list[0].id;
    }
    const data = await apiGet("room.php?id=" + id);
    if (!data.open) {
        renderClosed("The room is not open", "The room opens " + JOIN_BEFORE + " minutes before the start and closes when the session ends.");
        return;
    }
    session = data.booking;
    coachGets = data.coachGets;
    await apiPost("room.php", { action: "join", id: session.id });
    renderInfo();
    setupNotes(data.note);
    await refresh();
    startCamera();
    setInterval(() => { refresh().catch(() => {}); }, 3000);
    setInterval(() => {                                               // the countdown runs when the client is here
        if (state.clientHere && state.secondsLeft > 0) { state.secondsLeft -= 1; renderTop(); }
    }, 1000);
}

start().catch((e) => renderClosed("Session room", e.message));
