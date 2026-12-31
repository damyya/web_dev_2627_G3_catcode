"use strict";
// ELVA | js/coach-create-session.js  (only for coach/coach-create-session.html)
// Load order: data.js, coach-common.js, coach-create-session.js (all with defer).
//   1. READ THE FORM and check each of the 4 steps
//   2. render the weekly schedule, then update() the steps bar, the checklist, the money and the Publish button
//   3. publish(): save the session and show the success card
//   4. EVENTS
// The same page is used to CREATE a session and to EDIT one: coach-create-session.html?id=201

const form = $("sessionForm");
const scheduleRows = $("scheduleRows");
const editId = Number(new URLSearchParams(location.search).get("id")) || null;
let editing = null;                         // the offer we are editing (null = we are creating). It is loaded from the database below.
const DAYS = [["mon", "Monday"], ["tue", "Tuesday"], ["wed", "Wednesday"], ["thu", "Thursday"], ["fri", "Friday"], ["sat", "Saturday"], ["sun", "Sunday"]];
const MIN_PRICE = 500, MAX_PRICE = 100000, MIN_DESC = 15;

// The weekly schedule being built: for each day, is it ON and which start times ("HH:MM")
const week = {};
DAYS.forEach((d) => { week[d[0]] = { on: false, times: [] }; });

// Times of the "+ Add time" menu: 06:00 to 21:30, every 30 minutes
const TIME_OPTIONS = [];
for (let h = 6; h <= 21; h++) {
    const hh = String(h).padStart(2, "0");
    TIME_OPTIONS.push(hh + ":00", hh + ":30");
}

// ---------------------------------------------------------------- 1. READ THE FORM
function radioValue(name) {
    const r = form.querySelector('input[name="' + name + '"]:checked');
    return r ? r.value : "";
}
function readForm() {
    return {
        title: $("title").value.trim(),
        kind: radioValue("kind"),
        level: radioValue("level"),
        description: $("description").value.trim(),
        minutes: Number(radioValue("minutes")),
        price: Number($("price").value)
    };
}
function priceIsValid(p) { return Number.isInteger(p) && p >= MIN_PRICE && p <= MAX_PRICE; }

// ---- weekly schedule: small functions
function toMinutes(hhmm) { const p = hhmm.split(":"); return Number(p[0]) * 60 + Number(p[1]); }
function activeTimes(day) { return week[day].on ? week[day].times.slice().sort() : []; }
function slotsPerWeek() { return DAYS.reduce((n, d) => n + activeTimes(d[0]).length, 0); }

// Two times of the same day must be at least "minutes" apart, or two sessions would overlap
function overlapIn(day, minutes) {
    const t = activeTimes(day);
    for (let i = 1; i < t.length; i++) {
        if (toMinutes(t[i]) - toMinutes(t[i - 1]) < minutes) return true;
    }
    return false;
}
function scheduleIsValid(minutes) {
    return slotsPerWeek() > 0 && DAYS.every((d) => !overlapIn(d[0], minutes));
}
// { mon: ["18:00"], wed: ["08:00", "18:00"] }  (only the days that are ON and have times)
function readSchedule() {
    const out = {};
    DAYS.forEach((d) => { if (activeTimes(d[0]).length) out[d[0]] = activeTimes(d[0]); });
    return out;
}

// true / false for each of the 4 steps
function stepsOk(d) {
    return {
        1: d.title.length >= 3 && d.kind !== "" && d.level !== "",
        2: d.description.length >= MIN_DESC,
        3: d.minutes > 0 && priceIsValid(d.price),
        4: scheduleIsValid(d.minutes)
    };
}

// ---------------------------------------------------------------- 2. SHOW THE SCHEDULE AND UPDATE THE PAGE
// One row = one day: a switch, its times (chips + "Add time" menu), and an error message if two times are too close
function createDayRow(key, label, minutes) {
    const day = week[key];
    const row = make("div", "day-row");

    const switchLabel = make("label", "day-switch");
    const checkbox = make("input");
    checkbox.type = "checkbox";
    checkbox.dataset.day = key;
    checkbox.checked = day.on;
    switchLabel.append(checkbox, make("span", "switch"), label);

    const times = make("div", "day-times");
    if (!day.on) {
        times.append(make("span", "day-off", "Not available"));
    } else {
        day.times.slice().sort().forEach((t) => {
            const chip = make("span", "time-chip", timeText(t));
            const remove = makeButton("", "×", { remove: key + "|" + t });
            remove.setAttribute("aria-label", "Remove " + timeText(t));
            chip.append(remove);
            times.append(chip);
        });
        const select = make("select", "time-add");
        select.dataset.add = key;
        select.setAttribute("aria-label", "Add a time on " + label);
        const first = make("option", "", "+ Add time");
        first.value = "";
        select.append(first);
        TIME_OPTIONS.filter((t) => !day.times.includes(t)).forEach((t) => {
            const option = make("option", "", timeText(t));
            option.value = t;
            select.append(option);
        });
        times.append(select);
    }

    row.append(switchLabel, times);
    if (overlapIn(key, minutes)) {
        row.append(make("p", "day-error", "Two times are too close. Keep at least " + minutes + " minutes between them."));
    }
    return row;
}

function renderSchedule() {
    // The rows are drawn again, so we remember which control had the keyboard focus and give it back after
    const active = document.activeElement;
    let focusSelector = null;
    if (active && active.dataset && active.dataset.day) focusSelector = '[data-day="' + active.dataset.day + '"]';
    if (active && active.dataset && active.dataset.add) focusSelector = '[data-add="' + active.dataset.add + '"]';

    const minutes = Number(radioValue("minutes")) || 60;
    scheduleRows.replaceChildren(...DAYS.map((d) => createDayRow(d[0], d[1], minutes)));

    if (focusSelector) {
        const control = scheduleRows.querySelector(focusSelector);
        if (control) control.focus();
    }
}

function update() {
    const d = readForm();
    const ok = stepsOk(d);
    const current = [1, 2, 3, 4].find((n) => !ok[n]);        // first step not finished (undefined = all done)

    // steps bar: the state is a class (is-done / is-now), the CSS draws it
    document.querySelectorAll(".step").forEach((el) => {
        const n = Number(el.dataset.step);
        el.classList.toggle("is-done", ok[n]);
        el.classList.toggle("is-now", n === current);
        el.querySelector(".step-dot").replaceChildren(ok[n] ? icon("check", 16, 3) : String(n));
    });
    document.querySelectorAll(".form-card").forEach((el) => {
        el.classList.toggle("is-current", Number(el.dataset.card) === current);
    });
    document.querySelectorAll("[data-check]").forEach((el) => {
        el.classList.toggle("is-ok", ok[Number(el.dataset.check)]);
    });

    // money: what the client pays, ELVA's 15%, what the coach receives
    const price = d.price > 0 ? d.price : 0;
    $("payPrice").textContent = money(price);
    $("payCut").textContent = "- " + money(Math.round(price * COMMISSION));
    $("payMine").textContent = money(mine(price));

    // description counter and price message
    $("descCount").textContent = d.description.length + "/400";
    const priceBad = $("price").value !== "" && !priceIsValid(d.price);
    $("priceHint").classList.toggle("is-error", priceBad);
    $("priceHint").textContent = priceBad
        ? "The price must be a whole number between " + MIN_PRICE + " and 100,000 DA."
        : "The price the client pays. Between 500 and 100,000 DA.";

    renderSchedule();
    $("slotCount").textContent = plural(slotsPerWeek(), "time") + " per week";

    const all = ok[1] && ok[2] && ok[3] && ok[4];
    $("publishBtn").disabled = !all;                          // business rule: all 4 steps valid, or no publishing
    $("publishHint").hidden = all;
}

// ---------------------------------------------------------------- 3. PUBLISH
async function publish() {
    const d = readForm();
    const ok = stepsOk(d);
    if (!(ok[1] && ok[2] && ok[3] && ok[4])) return;

    
         // What the server needs (the same names as in offers.php)
    const offer = {
        title: d.title, kind: d.kind, level: d.level, description: d.description,
        minutes: d.minutes, price: d.price, schedule: readSchedule()
    };

    $("publishBtn").disabled = true;                    // no double click while we wait
    let item;
    try {
        item = editing ? await updateOffer(editing.id, offer)    // edit mode: PUT
                       : await createOffer(offer);               // create mode: POST
    } catch (err) {
        alert(err.message);                             // ex: "At 08:30 you already have ... on that day"
        $("publishBtn").disabled = false;
        return;                                         // we stay on the form, nothing is saved
    }  
    // the success card
    const iconBox = make("span", "done-icon");
    iconBox.append(icon("check", 30, 3));

    const text = make("p", "done-text");
    text.append(make("strong", "", item.title),
        " · " + item.minutes + " min · " + money(item.price) + " · " + plural(slotsPerWeek(), "time") + " per week",
        document.createElement("br"),
        "You receive " + money(mine(item.price)) + " per booking. " +
        (editing ? "The changes apply to new bookings." : "Clients can now book it from your profile."));

    const actions = make("div", "done-actions");
    const see = make("a", "btn-orange", "See my sessions");
    see.href = "coach-sessions.html#mine";
    actions.append(see);
    if (!editing) {
        const again = make("a", "btn-line", "Create another");
        again.href = "coach-create-session.html";
        actions.append(again);
    }

    $("doneCard").replaceChildren(iconBox, make("h2", "done-title", editing ? "Changes saved" : "Session published"), text, actions);
    $("steps").hidden = true;
    $("createGrid").hidden = true;
    $("doneCard").hidden = false;
    window.scrollTo(0, 0);
}

// ---------------------------------------------------------------- 4. EVENTS
// Typing and choosing update the page. The schedule controls wait for their "change" event,
// because update() draws the schedule rows again and would remove the control before it finishes.
form.addEventListener("input", (e) => {
    if (e.target.dataset.day || e.target.dataset.add) return;
    update();
});

form.addEventListener("change", (e) => {
    if (e.target.dataset.day) week[e.target.dataset.day].on = e.target.checked;                   // switch a day on / off
    if (e.target.dataset.add && e.target.value) week[e.target.dataset.add].times.push(e.target.value);   // add a time
    update();
});

form.addEventListener("click", (e) => {
    const remove = e.target.closest("[data-remove]");
    if (!remove) return;
    const parts = remove.dataset.remove.split("|");
    week[parts[0]].times = week[parts[0]].times.filter((t) => t !== parts[1]);   // 1. change the data
    update();                                                                     // 2. show it again
});

form.addEventListener("submit", (e) => e.preventDefault());   // Enter must not reload the page
$("publishBtn").addEventListener("click", publish);

// "Back" returns to the page the coach came from (dashboard or sessions). Without history: the Sessions page.
$("backBtn").addEventListener("click", (e) => {
    if (document.referrer && history.length > 1) { e.preventDefault(); history.back(); }
});

// Edit mode: fill the form with the existing session
// Start the page. In edit mode we first ask the database for the offer, then fill the form with it.
async function start() {
    if (editId) {
        try {
            editing = await getOffer(editId);
        } catch (err) {
            alert(err.message);                          // ex: "Offer not found"
            location.href = "coach-sessions.html#mine";
            return;
        }
    }

    if (editing) {
        document.title = "ELVA | Edit a session";
        $("pageTitle").textContent = "Edit session";
        $("pageSub").textContent = "Your changes apply to new bookings. Sessions already booked do not change.";
        $("publishBtn").textContent = "Save changes";
        $("title").value = editing.title;
        $("description").value = editing.description || "";
        $("price").value = editing.price;
        Object.keys(editing.schedule || {}).forEach((k) => { week[k] = { on: true, times: editing.schedule[k].slice() }; });
        ["kind", "level", "minutes"].forEach((name) => {
            const r = form.querySelector('input[name="' + name + '"][value="' + editing[name] + '"]');
            if (r) r.checked = true;
        });
    }
    update();                                            // first display
}

start();

