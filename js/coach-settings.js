"use strict";
// ELVA | js/coach-settings.js  (only for coach/coach-settings.html)
// Load order: data.js, coach-common.js, coach-settings.js (all with defer).
//   1. STATE and small functions (the coach's account, the checks of each form)
//   2. create*() build small elements; render*() write each card from the data
//   3. EVENTS: switches, the 3 forms, log out, delete
// Pattern of the lab: an event changes the data, then calls render() again.
// Only a simulation: a real site never keeps passwords in JavaScript, the server checks them (PHP, later).

// ---------------------------------------------------------------- 1. STATE AND FUNCTIONS
const MIN_PASSWORD = 8;
const settings = siteData.coachSettings[0];
const account = siteData.accounts.find((a) => a.role === "coach");     // the account of the logged-in coach


// The switches of the Notifications card: [key in the data, title, explanation]
const NOTIFICATIONS = [
    ["notifyBooking", "New booking", "When a client books and pays for a session."],
    ["notifyReminder", "Session reminder", "10 minutes before a session starts."],
    ["notifyPayout", "Payout sent", "When ELVA pays you after a session."],
    ["notifyNews", "News from ELVA", "Tips and product news, once a month."]
];

// ---- the checks of each form: return a message, or "" when everything is fine
function checkEmail(v) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) return "Write a valid email, for example you@email.com.";
    const taken = siteData.accounts.some((a) => a.email.toLowerCase() === v.email.toLowerCase() && a.id !== account.id);
    if (taken) return "This email is already used by another account.";
    return "";
}
function checkPassword(v) {
    if (v.current !== account.password) return "The current password is not correct.";
    if (v.next.length < MIN_PASSWORD) return "The new password needs at least " + MIN_PASSWORD + " characters.";
    if (v.next === v.current) return "The new password must be different from the current one.";
    if (v.next !== v.confirm) return "The two new passwords are not the same.";
    return "";
}
function checkPayout(v) {
    const digits = v.number.replace(/ /g, "");
    if (v.holder.length < 3) return "Write the name of the account holder.";
    if (!/^[0-9]+$/.test(digits)) return "The account number contains digits only.";
    if (v.method === "CCP" && (digits.length < 10 || digits.length > 12)) return "A CCP number has 10 to 12 digits.";
    if (v.method === "Baridi Mob" && digits.length !== 20) return "A Baridi Mob RIP has 20 digits.";
    return "";
}

// ---------------------------------------------------------------- 2. CREATE ELEMENTS
function cardHead(id, title, subtitle) {
    const head = make("div", "st-card-head");
    const h2 = make("h2", "st-card-title", title);
    h2.id = id;
    head.append(h2);
    if (subtitle) head.append(make("p", "st-card-sub", subtitle));
    return head;
}

// One form field: label + input
function createField(name, label, value, type, extra) {
    const wrap = make("div", "st-field");
    const lab = make("label", "st-label", label);
    lab.htmlFor = "f-" + name;
    const input = make("input", "st-input");
    input.type = type || "text";
    input.id = "f-" + name;
    input.name = name;
    input.value = value;
    if (extra && extra.autocomplete) input.autocomplete = extra.autocomplete;
    if (extra && extra.placeholder) input.placeholder = extra.placeholder;
    wrap.append(lab, input);
    if (extra && extra.hint) wrap.append(make("p", "st-hint", extra.hint));
    return wrap;
}

// A form: fields + a message line (error or success) + one button
function createForm(key, fields, buttonText, className) {
    const form = make("form", "st-form" + (className ? " " + className : ""));
    form.dataset.form = key;
    form.noValidate = true;                                  // our own checks write the message in the page
    const message = make("p", "st-message");
    message.setAttribute("role", "alert");
    const button = make("button", "btn-orange st-save", buttonText);
    button.type = "submit";
    const actions = make("div", "st-actions");
    actions.append(button);
    form.append(...fields, message, actions);
    return form;
}

// A switch (a button with role="switch"): the CSS draws it from aria-checked
function createSwitch(key, label, on) {
    const button = makeButton("st-switch", "", { toggle: key });
    button.setAttribute("role", "switch");
    button.setAttribute("aria-checked", on);
    button.setAttribute("aria-label", label);
    return button;
}

function createSwitchRow(key, title, description, on) {
    const row = make("div", "st-row");
    const text = make("div", "st-row-text");
    text.append(make("p", "st-row-title", title), make("p", "st-row-sub", description));
    row.append(text, createSwitch(key, title, on));
    return row;
}

// Payment method: two radio buttons drawn as a segmented control
function createMethod() {
    const wrap = make("div", "st-field");
    wrap.append(make("span", "st-label", "Payment method"));
    const group = make("div", "st-seg");
    group.setAttribute("role", "radiogroup");
    ["CCP", "Baridi Mob"].forEach((m) => {
        const label = make("label", "st-seg-option");
        const radio = make("input");
        radio.type = "radio";
        radio.name = "method";
        radio.value = m;
        radio.checked = settings.payoutMethod === m;
        label.append(radio, make("span", "", m));
        group.append(label);
    });
    wrap.append(group);
    return wrap;
}

// ---------------------------------------------------------------- 3. RENDER
function renderAccount() {
    const emailForm = createForm("email", [createField("email", "Email", account.email, "email", { autocomplete: "email" })], "Change email");
    const passwordForm = createForm("password", [
        createField("current", "Current password", "", "password", { autocomplete: "current-password" }),
        createField("next", "New password", "", "password", { autocomplete: "new-password", placeholder: "At least " + MIN_PASSWORD + " characters" }),
        createField("confirm", "Confirm new password", "", "password", { autocomplete: "new-password", placeholder: "Repeat the new password" })
    ], "Update password", "st-form-block");
    const title = make("h3", "st-sub-title", "Password");
    $("accountCard").replaceChildren(cardHead("accountTitle", "Account", "How you sign in."), emailForm, title, passwordForm);
}

function renderPayout() {
    const current = make("p", "st-current", settings.payoutLast4
    ? "Now: " + settings.payoutMethod + " · •••• " + settings.payoutLast4
    : "No payout details yet.");
    const form = createForm("payout", [
        createMethod(),
        createField("holder", "Account holder", settings.payoutHolder, "text", { autocomplete: "name" }),
        createField("number", "Account number", "", "text", { placeholder: "Write the full number to change it", hint: "Only the last 4 digits are kept and shown. ELVA pays you 85% of each session, after it ends." })
    ], "Save payout details");
    $("payoutCard").replaceChildren(cardHead("payoutTitle", "Payout details", "Where ELVA sends your money."), current, form);
}

function renderNotifications() {
    const list = make("div", "st-rows");
    list.append(...NOTIFICATIONS.map((n) => createSwitchRow(n[0], n[1], n[2], settings[n[0]])));
    const note = make("p", "st-note", "Changes are saved as soon as you switch.");
    note.setAttribute("role", "status");
    note.id = "notifNote";
    $("notifCard").replaceChildren(cardHead("notifTitle", "Notifications", "By email, and in the bell on top."), list, note);
}

function renderActions() {
    const pause = createSwitchRow("paused", "Pause new bookings", settings.paused
        ? "Paused: clients cannot book. Booked sessions stay."
        : "Your profile stays visible, but clients cannot book. Booked sessions stay.", settings.paused);

    const logout = makeButton("st-btn-line", "", { logout: "1" });
    logout.append(icon("out", 17, 2), "Log out");
    const remove = makeButton("st-btn-line is-danger", "", { delete: "1" });
    remove.append(icon("trash", 17, 2), "Delete my account");
    const buttons = make("div", "st-buttons");
    buttons.append(logout, remove);

    $("actionsCard").replaceChildren(cardHead("actionsTitle", "Your account", null), pause, buttons);
}

function render() {
    renderAccount();
    renderPayout();
    renderNotifications();
    renderActions();
    document.querySelector(".user-name").textContent = COACH.firstName + " " + COACH.lastName;   // the chip of the top bar
    document.querySelector(".user-avatar").textContent = (COACH.firstName[0] + COACH.lastName[0]).toUpperCase();
}

// ---------------------------------------------------------------- 4. EVENTS
// One listener for the whole page (event delegation): it also works for the buttons created by render().
document.addEventListener("click", (e) => {
    const toggle = e.target.closest("[data-toggle]");
        if (toggle) {                                            // a switch: ask the database, then show it again
        const key = toggle.dataset.toggle;
        updateCoachSettings({ [key]: !settings[key] })       // 1. ask the database
            .then((saved) => {
                Object.assign(settings, saved);              // 2. change the data
                render();                                    // 3. show it again
                $("notifNote").textContent = "Saved.";
            })
            .catch((err) => alert(err.message));
        return;
    }

    if (e.target.closest("[data-logout]")) {
        window.location.href = "../html/index.html";              // simulation: the login page belongs to a teammate
        return;
    }

    if (e.target.closest("[data-delete]")) {
        const text = make("p", "mb-0", "Your profile and your sessions will be removed. Sessions already paid by clients are still honored.");
        openModal("Delete your account?", [text], [
            { label: "Delete my account", cls: "btn-navy", onClick: () => {
                siteData.accounts = siteData.accounts.filter((a) => a.id !== account.id);   // change the data
                window.location.href = "../index.html";                                     // then go to the home page
            } },
            { label: "Keep it", cls: "btn-line" }
        ]);
    }
});

// The three forms: read, check, change the data, show again
document.addEventListener("submit", (e) => {
    const form = e.target.closest("form[data-form]");
    if (!form) return;
    e.preventDefault();                                      // no page reload

    const v = {};
    Array.from(form.elements).forEach((el) => {
        if (!el.name || (el.type === "radio" && !el.checked)) return;
        v[el.name] = el.type === "password" ? el.value : el.value.trim();   // spaces count in a password
    });
    const message = form.querySelector(".st-message");
    message.classList.remove("is-ok");

    let problem = "";
    if (form.dataset.form === "email") problem = checkEmail(v);
    if (form.dataset.form === "password") problem = checkPassword(v);
    if (form.dataset.form === "payout") problem = v.number === "" ? "" : checkPayout(v);
    if (form.dataset.form === "payout" && v.holder.length < 3) problem = "Write the name of the account holder.";
        if (form.dataset.form === "payout") {
        updateCoachSettings({ payoutMethod: v.method, payoutHolder: v.holder, payoutNumber: v.number })
            .then((saved) => {
                Object.assign(settings, saved);
                render();
                const done = document.querySelector('form[data-form="payout"] .st-message');
                done.textContent = "Payout details saved.";
                done.classList.add("is-ok");
            })
            .catch((err) => { message.textContent = err.message; });     // the server's message, in the page
        return;
    }
    let done = "";
    if (form.dataset.form === "email") {
        account.email = v.email;                             // the same email in the account and in the profile
        COACH.email = v.email;
        done = "Email changed.";
    }
    if (form.dataset.form === "password") {
        account.password = v.next;                           // in memory only: after a reload the demo data comes back
        done = "Password updated.";
    }
    if (form.dataset.form === "payout") {
        settings.payoutMethod = v.method;
        settings.payoutHolder = v.holder;
        if (v.number !== "") settings.payoutLast4 = v.number.replace(/ /g, "").slice(-4);   // never keep the full number
        saveSettings();
        done = "Payout details saved.";
    }

    render();
    const newForm = document.querySelector('form[data-form="' + form.dataset.form + '"] .st-message');
    newForm.textContent = done;
    newForm.classList.add("is-ok");
});

getCoachSettings()
    .then((saved) => { Object.assign(settings, saved); render(); })
    .catch((err) => { console.error(err.message); render(); });