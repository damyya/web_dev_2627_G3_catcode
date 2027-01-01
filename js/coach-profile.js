"use strict";
// ELVA | js/coach-profile.js  (only for coach/coach-profile.html)
// Load order: data.js, coach-common.js, coach-profile.js (all with defer).
//   1. STATE and small functions (names, checks of each form)
//   2. create*() build the small elements; render*() write each card of the page from the data
//   3. EVENTS: Edit / Cancel / Save, live counter, Replace a document
// Pattern of the lab: an event changes the data, then calls render() again.
// Each card has a VIEW mode and an EDIT mode (a form). Only one card is in edit mode at a time.

// ---------------------------------------------------------------- 1. STATE AND FUNCTIONS
const SPECIALTIES = ["Fitness and conditioning", "Strength training", "Yoga", "Pilates", "Running and cardio", "Boxing and martial arts", "Nutrition", "Other"];
const MIN_BIO = 20, MAX_BIO = 500;
const FILE_TYPES = { certificate: ["pdf", "jpg", "jpeg", "png"], id: ["pdf", "jpg", "jpeg", "png"], video: ["mp4", "mov", "webm"] };

let editing = null;                         // which card is a form now: "bio", "details", "contact" or null
let replacingId = null;                     // the document whose "Replace" button was clicked

const coach = COACH;                        // the logged-in coach (siteData.coaches[0])
const documents = siteData.coachDocuments;

// Demo only: changes are kept in the browser so they stay after a refresh. PHP + the database will do this later.
try {
    const saved = JSON.parse(localStorage.getItem("elva_coach_profile") || "null");
    if (saved) {
        
        saved.documents.forEach((d) => Object.assign(documents.find((x) => x.id === d.id) || {}, d));
    }
} catch (e) { /* no storage: we keep the data of data.js */ }

function save() {
    try { localStorage.setItem("elva_coach_profile", JSON.stringify({ coach: coach, documents: documents })); } catch (e) { /* ignore */ }
}

function fullName() { return coach.firstName + " " + coach.lastName; }
function initials() { return (coach.firstName[0] + coach.lastName[0]).toUpperCase(); }
function shortLink(url) { return url.replace(/^https?:\/\//, "").replace(/\/$/, ""); }
function fileExtension(name) { return name.split(".").pop().toLowerCase(); }
function startingPrice() {                  // the lowest price of the published sessions (set on each session)
    const prices = siteData.coachOffers.filter((o) => o.published).map((o) => o.price);
    return prices.length ? Math.min(...prices) : 0;
}

// ---- the checks of each form: return a message, or "" when everything is fine
function checkBio(v) {
    if (v.bio.length < MIN_BIO) return "Write at least " + MIN_BIO + " characters about yourself.";
    if (v.bio.length > MAX_BIO) return "The bio is limited to " + MAX_BIO + " characters.";
    return "";
}
function checkDetails(v) {
    if (!SPECIALTIES.includes(v.specialty)) return "Choose a specialty.";
    const years = Number(v.experienceYears);
    if (v.experienceYears === "" || !Number.isInteger(years) || years < 0 || years > 60) return "Years of experience: a whole number between 0 and 60.";
    if (v.languages.length === 0) return "Write at least one language.";
    if (!/^https?:\/\/\S+\.\S+/i.test(v.workLink)) return "The link to your work must start with http:// or https://";
    return "";
}
function checkContact(v) {
    if (v.firstName.length < 2 || v.lastName.length < 2) return "First name and last name need at least 2 letters.";
    if (!/^\+?[0-9]{9,13}$/.test(v.phone.replace(/ /g, ""))) return "Phone: 9 to 13 digits, for example +213 555 12 34 56.";   // spaces are ignored
    return "";
}

// ---------------------------------------------------------------- 2. CREATE ELEMENTS
function cardHead(id, title, editKey) {
    const head = make("div", "pf-card-head");
    head.append(make("h2", "pf-card-title", title));
    head.lastChild.id = id;
    if (editKey && editing !== editKey) {
        const edit = makeButton("pf-btn-line pf-btn-small", "", { edit: editKey });
        edit.append(icon("pen", 15, 2), "Edit");
        edit.setAttribute("aria-label", "Edit " + title.toLowerCase());
        head.append(edit);
    }
    return head;
}

function createRow(iconName, label, value) {
    const row = make("div", "pf-row");
    const box = make("span", "pf-row-icon");
    box.append(icon(iconName, 19));
    row.append(box, make("span", "pf-row-label", label), value instanceof Node ? value : make("span", "pf-row-value", value));
    return row;
}

// One form field: label + input (kind: "text", "number", "select", "area", "readonly")
function createField(name, label, value, kind) {
    const wrap = make("div", "pf-field");
    const lab = make("label", "pf-label", label);
    lab.htmlFor = "f-" + name;

    let input;
    if (kind === "select") {
        input = make("select", "pf-input");
        SPECIALTIES.forEach((s) => {
            const option = make("option", "", s);
            option.selected = s === value;
            input.append(option);
        });
    } else if (kind === "area") {
        input = make("textarea", "pf-input pf-area", "");
        input.value = value;
        input.rows = 6;
    } else {
        input = make("input", "pf-input");
        input.type = kind === "number" ? "number" : "text";
        input.value = value;
        if (kind === "readonly") { input.readOnly = true; input.classList.add("is-readonly"); }
    }
    input.id = "f-" + name;
    input.name = name;
    wrap.append(lab, input);
    return wrap;
}

// The form of a card: fields + an error line + Cancel / Save
function createForm(key, fields) {
    const form = make("form", "pf-form");
    form.dataset.form = key;
    form.noValidate = true;                                  // our own checks write the message in the page
    const error = make("p", "pf-error");
    error.setAttribute("role", "alert");
    const actions = make("div", "pf-actions");
    const save = make("button", "btn-orange pf-save", "Save");
    save.type = "submit";
    actions.append(makeButton("pf-btn-line", "Cancel", { cancel: "1" }), save);
    form.append(...fields, error, actions);
    return form;
}

function createDocument(d) {
    const item = make("div", "pf-doc");
    const box = make("span", "pf-doc-icon");
    box.append(icon(d.kind === "video" ? "cam" : d.kind === "id" ? "idcard" : "file", 21));

    const text = make("div", "pf-doc-text");
    text.append(make("p", "pf-doc-title", d.title), make("p", "pf-doc-sub", d.fileName + " · " + d.note));
    if (d.isPrivate) {
        const lock = make("p", "pf-doc-private");
        lock.append(icon("lock", 13, 2.2), "Private: only ELVA sees it");
        text.append(lock);
    }

    const verified = d.status === "verified";
    const tag = make("span", "pf-tag " + (verified ? "is-ok" : "is-wait"));
    if (verified) tag.append(icon("check", 11, 3));
    tag.append(verified ? "Verified" : "Being checked");

    const replace = makeButton("pf-btn-line pf-btn-small", "", { replace: d.id });
    replace.append(icon("upload", 15, 2), "Replace");
    replace.setAttribute("aria-label", "Replace " + d.title.toLowerCase());

    item.append(box, text, tag, replace);
    return item;
}

// ---------------------------------------------------------------- 3. RENDER
function renderHero() {
    const allVerified = documents.every((d) => d.status === "verified");
    const avatar = make("span", "pf-avatar", initials());

    const name = make("div", "pf-name-line");
    name.append(make("span", "pf-name", fullName()),
                make("span", "pf-tag " + (allVerified ? "is-ok" : "is-wait"), allVerified ? "Verified coach" : "Documents being checked"));
    const text = make("div", "pf-hero-text");
    text.append(name, make("p", "pf-hero-sub", coach.specialty + " · " + plural(coach.experienceYears, "year") + " of experience"));

    const view = make("a", "pf-btn-line", "View as a client");
    view.href = "#";                                         // the public coach page is built by another teammate
    $("heroCard").replaceChildren(avatar, text, view);

    // the small chip of the top bar shows the same name
    document.querySelector(".user-name").textContent = fullName();
    document.querySelector(".user-avatar").textContent = initials();
}

function renderBio() {
    const card = $("bioCard");
    card.classList.toggle("is-editing", editing === "bio");
    const head = cardHead("bioTitle", "About you", "bio");
    if (editing !== "bio") {
        card.replaceChildren(head, make("p", "pf-bio", coach.bio));
        return;
    }
    const counter = make("p", "pf-counter", coach.bio.length + "/" + MAX_BIO + " characters");
    counter.id = "bioCount";
    const form = createForm("bio", [createField("bio", "Short bio", coach.bio, "area"), counter]);
    card.replaceChildren(head, form);
}

function renderDetails() {
    const card = $("detailsCard");
    card.classList.toggle("is-editing", editing === "details");
    const head = cardHead("detailsTitle", "Coaching details", "details");
    if (editing !== "details") {
        const link = make("a", "pf-link", shortLink(coach.workLink));
        link.href = coach.workLink;                          // checked: it starts with http:// or https://
        link.target = "_blank";
        link.rel = "noopener";
        const list = make("div", "pf-rows");
        list.append(
            createRow("user", "Specialty", coach.specialty),
            createRow("clock", "Experience", plural(coach.experienceYears, "year")),
            createRow("user", "Languages", coach.languages),
            createRow("link", "Link to your work", link),
            createRow("phone", "Reference", coach.reference || "Not added")
        );
        card.replaceChildren(head, list);
        return;
    }
    const form = createForm("details", [
        createField("specialty", "Specialty", coach.specialty, "select"),
        createField("experienceYears", "Years of experience", coach.experienceYears, "number"),
        createField("languages", "Languages (separated by commas)", coach.languages, "text"),
        createField("workLink", "Link to your work", coach.workLink, "text"),
        createField("reference", "Reference (optional)", coach.reference, "text")
    ]);
    card.replaceChildren(head, form);
}

function renderContact() {
    const card = $("contactCard");
    card.classList.toggle("is-editing", editing === "contact");
    const head = cardHead("contactTitle", "Contact", "contact");
    if (editing !== "contact") {
        const list = make("div", "pf-rows");
        list.append(createRow("user", "Name", fullName()), createRow("phone", "Phone / WhatsApp", coach.phone), createRow("mail", "Email", coach.email));
        card.replaceChildren(head, list, make("p", "pf-note", "Email and password are changed in Settings."));
        return;
    }
    const form = createForm("contact", [
        createField("firstName", "First name", coach.firstName, "text"),
        createField("lastName", "Last name", coach.lastName, "text"),
        createField("phone", "Phone / WhatsApp", coach.phone, "text"),
        createField("email", "Email (change it in Settings)", coach.email, "readonly")
    ]);
    card.replaceChildren(head, form);
}

function renderPrice() {
    const box = make("span", "pf-row-icon");
    box.append(icon("coin", 22));
    const text = make("div");
    const price = startingPrice();
    text.append(make("p", "pf-doc-title", "Your prices"),
                make("p", "pf-doc-sub", "You set the price of each session when you create it." + (price ? " Currently from " + money(price) + "." : "")));
    $("priceCard").replaceChildren(box, text);
}

function renderDocuments() {
    const message = make("p", "pf-note", "Replacing a document sends it to ELVA for a new check.");
    message.id = "docMessage";
    message.setAttribute("role", "status");
    const list = make("div", "pf-docs");
    list.append(...documents.map(createDocument));
    $("docsCard").replaceChildren(cardHead("docsTitle", "Documents", null), message, list);
}

function render() {
    renderHero();
    renderBio();
    renderDetails();
    renderContact();
    renderPrice();
    renderDocuments();
}

// ---------------------------------------------------------------- 4. EVENTS
// One listener for the whole page (event delegation): it also works for the buttons created by render().
document.addEventListener("click", (e) => {
    const edit = e.target.closest("[data-edit]");
    if (edit) { editing = edit.dataset.edit; render(); return; }          // open the form of a card

    if (e.target.closest("[data-cancel]")) { editing = null; render(); return; }

    const replace = e.target.closest("[data-replace]");
    if (replace) {
        replacingId = Number(replace.dataset.replace);
        $("docInput").accept = FILE_TYPES[documents.find((d) => d.id === replacingId).kind].map((x) => "." + x).join(",");
        $("docInput").value = "";
        $("docInput").click();                                            // opens the file chooser
    }
});

// Save: read the form, check it, change the data, show it again
document.addEventListener("submit", (e) => {
    const form = e.target.closest("form[data-form]");
    if (!form) return;
    e.preventDefault();                                                   // no page reload

    const v = {};
    Array.from(form.elements).forEach((el) => { if (el.name) v[el.name] = el.value.trim(); });
    const checks = { bio: checkBio, details: checkDetails, contact: checkContact };
    const problem = checks[form.dataset.form](v);
    if (problem) {
        form.querySelector(".pf-error").textContent = problem;            // the message is written in the page, not in alert()
        return;
    }

       if (form.dataset.form === "details") v.experienceYears = Number(v.experienceYears);
    delete v.email;                                                       // the email is read-only here
    updateMyCoachProfile(v)                                               // 1. ask the database
        .then((saved) => {
            Object.assign(coach, saved);                                  // 2. change the data
            editing = null;
            render();                                                     // 3. show it again
        })
        .catch((err) => { form.querySelector(".pf-error").textContent = err.message; });   // the server said no                                                             // 2. show it again
});

// Live counter of the bio
document.addEventListener("input", (e) => {
    if (e.target.id === "f-bio") {
        const counter = $("bioCount");
        counter.textContent = e.target.value.trim().length + "/" + MAX_BIO + " characters";
        counter.classList.toggle("is-error", e.target.value.trim().length > MAX_BIO);
    }
});

// A file was chosen for "Replace": check its type, then the document waits for ELVA's check
$("docInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const doc = documents.find((d) => d.id === replacingId);
    if (!FILE_TYPES[doc.kind].includes(fileExtension(file.name))) {
        $("docMessage").textContent = "This file type is not accepted for the " + doc.title.toLowerCase() + ". Use: " + FILE_TYPES[doc.kind].join(", ") + ".";
        $("docMessage").classList.add("is-error");
        return;
    }
    doc.fileName = file.name;
    doc.note = "replaced today";
    doc.status = "pending";
    save();
    render();
    $("docMessage").textContent = doc.title + " sent. ELVA will check it again.";
});

// First display: ask the database for my profile, copy it into the page's data, then draw the page
getMyCoachProfile()
    .then((saved) => {
        Object.assign(coach, saved);        // 1. change the data (the real values replace the demo ones)
        render();                           // 2. show it
    })
    .catch((err) => {
        console.error(err.message);
        render();
    });