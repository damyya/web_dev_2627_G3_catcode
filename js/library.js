"use strict";

/* ELVA | library.js: exercise library with details window and "Add to my program" */

// Logged-in client. TODO: replace 2 with the real logged-in account id from auth.js
const user = siteData.accounts.find(function (a) { return a.id === 2; });

// Data source (free-exercise-db on GitHub)
const DATA_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json";
const IMG_BASE = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";
const PAGE_SIZE = 24;

// Our muscle chips -> muscle names used by the database
const MUSCLE_GROUPS = {
    chest: ["chest"],
    back: ["lats", "middle back", "lower back", "traps"],
    shoulders: ["shoulders"],
    biceps: ["biceps"],
    triceps: ["triceps"],
    legs: ["quadriceps", "hamstrings", "calves", "adductors", "abductors"],
    glutes: ["glutes"],
    core: ["abdominals"]
};

// Our select values -> database values
const LEVELS = { beginner: "beginner", intermediate: "intermediate", advanced: "expert" };
const EQUIPMENT = { barbell: "barbell", dumbbell: "dumbbell", bodyweight: "body only" };

let allExercises = [];
let filtered = [];
let shown = 0;
let current = null;           // exercise open in the window

function byId(id) { return document.getElementById(id); }
function cap(text) { return text.charAt(0).toUpperCase() + text.slice(1); }

// Navbar avatar initials
byId("user-avatar").textContent = user.name.split(" ").map(function (w) { return w[0]; }).join("");

/* ---------- filters ---------- */
function matches(ex) {
    const muscle = document.querySelector("#muscleChips .chip.active").dataset.muscle;
    const search = byId("searchInput").value.trim().toLowerCase();
    const level = byId("levelSelect").value;
    const equipment = byId("equipmentSelect").value;
    const type = byId("typeSelect").value;

    if (muscle !== "all" && !ex.primaryMuscles.some(function (m) { return MUSCLE_GROUPS[muscle].includes(m); })) return false;
    if (search && !ex.name.toLowerCase().includes(search)) return false;
    if (level && ex.level !== LEVELS[level]) return false;
    if (equipment && ex.equipment !== EQUIPMENT[equipment]) return false;
    if (type === "core" && !ex.primaryMuscles.includes("abdominals")) return false;
    if ((type === "strength" || type === "cardio") && ex.category !== type) return false;
    return true;
}

/* ---------- cards ---------- */
function buildThumb(ex) {
    const thumb = document.createElement("div");
    thumb.className = "exercise-thumb has-img thumb-anim";
    ex.images.slice(0, 2).forEach(function (path) {
        const img = document.createElement("img");
        img.src = IMG_BASE + path;
        img.alt = "";
        img.loading = "lazy";
        thumb.append(img);
    });
    return thumb;
}

function buildCard(ex) {
    const card = document.createElement("article");
    card.className = "card-white exercise-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "Open details of " + ex.name);

    const name = document.createElement("h3");
    name.className = "exercise-name";
    name.textContent = ex.name;

    const muscles = document.createElement("p");
    muscles.className = "exercise-muscles";
    muscles.textContent = ex.primaryMuscles.map(cap).join(", ");

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = cap(ex.level);

    card.append(buildThumb(ex), name, muscles, tag);
    card.addEventListener("click", function () { openModal(ex); });
    card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(ex); }
    });
    return card;
}

function showMore() {
    const grid = byId("exerciseGrid");
    filtered.slice(shown, shown + PAGE_SIZE).forEach(function (ex) { grid.append(buildCard(ex)); });
    shown = Math.min(shown + PAGE_SIZE, filtered.length);
    byId("loadMoreBtn").hidden = shown >= filtered.length;
}

function render() {
    filtered = allExercises.filter(matches);
    shown = 0;
    byId("exerciseGrid").textContent = "";
    byId("resultCount").textContent = filtered.length + (filtered.length === 1 ? " exercise" : " exercises");
    byId("emptyNote").hidden = filtered.length > 0;
    showMore();
}

/* ---------- details window ---------- */
const modal = new bootstrap.Modal(byId("exerciseModal"));

function openModal(ex) {
    current = ex;
    byId("exTitle").textContent = ex.name;

    const images = byId("exImages");
    images.textContent = "";
    ex.images.slice(0, 2).forEach(function (path) {
        const img = document.createElement("img");
        img.src = IMG_BASE + path;
        img.alt = ex.name;
        images.append(img);
    });

    const tags = byId("exTags");
    tags.textContent = "";
    [cap(ex.level), cap(ex.category), cap(ex.equipment || "no equipment")]
        .concat(ex.primaryMuscles.map(cap))
        .forEach(function (t) {
            const span = document.createElement("span");
            span.className = "tag";
            span.textContent = t;
            tags.append(span);
        });

    const steps = byId("exSteps");
    steps.textContent = "";
    ex.instructions.forEach(function (text) {
        const li = document.createElement("li");
        li.textContent = text;
        steps.append(li);
    });

    byId("exNote").textContent = "";
    byId("exNote").classList.remove("ok");
    modal.show();
}

/* ---------- my program (saved in localStorage) ---------- */
const PROGRAM_KEY = "elvaProgram_" + user.id;

function loadProgram() {
    try { return JSON.parse(localStorage.getItem(PROGRAM_KEY)) || {}; }
    catch (error) { return {}; }
}

byId("addBtn").addEventListener("click", function () {
    const note = byId("exNote");
    const day = byId("daySelect").value;
    const dayName = byId("daySelect").selectedOptions[0].textContent;
    const program = loadProgram();
    program[day] = program[day] || [];

    if (program[day].includes(current.name)) {
        note.classList.remove("ok");
        note.textContent = current.name + " is already in your " + dayName + " workout.";
        return;
    }

    program[day].push(current.name);
    try {
        localStorage.setItem(PROGRAM_KEY, JSON.stringify(program));
    } catch (error) {
        note.classList.remove("ok");
        note.textContent = "Could not save your program.";
        return;
    }
    note.classList.add("ok");
    note.textContent = "Added to " + dayName + ".";
});

/* ---------- events ---------- */
byId("muscleChips").addEventListener("click", function (e) {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    document.querySelectorAll("#muscleChips .chip").forEach(function (b) {
        b.classList.toggle("active", b === btn);
    });
    render();
});
byId("searchInput").addEventListener("input", render);
["levelSelect", "equipmentSelect", "typeSelect"].forEach(function (id) {
    byId(id).addEventListener("change", render);
});
byId("loadMoreBtn").addEventListener("click", showMore);

/* ---------- load the library ---------- */
byId("resultCount").textContent = "Loading exercises...";
fetch(DATA_URL)
    .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
    })
    .then(function (list) {
        allExercises = list.filter(function (ex) { return ex.images && ex.images.length > 0; });
        render();
    })
    .catch(function (error) {
        console.error("Could not load exercises.", error);
        byId("resultCount").textContent = "Could not load the exercise library. Check your connection and refresh.";
    });