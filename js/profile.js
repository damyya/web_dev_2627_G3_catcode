
"use strict";

// ELVA | profile.js

document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. GET CLIENT DATA
    // ==========================================

    const dashboard = siteData.clientDashboards[0];

    const account = siteData.accounts.find(function (acc) {
        return acc.id === dashboard.accountId;
    });

    if (!account) {
        console.error("Client account not found.");
        return;
    }

    const nutrition = siteData.clientNutrition.find(function (item) {
        return item.accountId === account.id;
    });

    const coachPage = siteData.clientCoachPages.find(function (item) {
        return item.accountId === account.id;
    });

    const coachClient = siteData.coachClients.find(function (client) {
        return client.name === account.name;
    });

    // ==========================================
    // 2. SELECT HTML ELEMENTS
    // ==========================================

    const form = document.getElementById("profileForm");
    const fields = document.getElementById("profileFields");

    const editBtn = document.getElementById("editBtn");
    const saveBtn = document.getElementById("saveBtn");
    const cancelBtn = document.getElementById("cancelBtn");

    const note = document.getElementById("profileNote");

    // Form inputs
    const fullName = document.getElementById("fullName");
    const email = document.getElementById("email");
    const phone = document.getElementById("phone");
    const birth = document.getElementById("birth");
    const gender = document.getElementById("gender");
    const city = document.getElementById("city");

    const height = document.getElementById("height");
    const weight = document.getElementById("weight");
    const targetWeight = document.getElementById("targetWeight");

    const goal = document.getElementById("goal");
    const level = document.getElementById("level");
    const days = document.getElementById("days");

    // ==========================================
    // 3. LOAD SAVED PROFILE INFORMATION
    // ==========================================

    const storageKey = "elvaProfile_" + account.id;

    let savedProfile = {};

    try {
        savedProfile = JSON.parse(
            localStorage.getItem(storageKey)
        ) || {};
    } catch (error) {
        console.error("Could not load saved profile.", error);
    }

    // Read initial values from the existing HTML
    function getInitialNumber(id) {
        const element = document.getElementById(id);

        return parseFloat(element.textContent) || "";
    }

    function getCityFromAddress(address) {
        if (!address) return "";

        const parts = address.split(",");
        return parts[parts.length - 1].trim();
    }

    // Create the profile object
    const profile = {

        fullName: account.name || "",
        email: account.email || "",
        phone: account.phone || "",
        birth: account.birth || "",
        gender: account.gender || "",

        city: account.city || getCityFromAddress(account.address),

        height: dashboard.height || getInitialNumber("sumHeight"),
        weight: dashboard.weight || getInitialNumber("sumWeight"),

        targetWeight: dashboard.targetWeight || "",

        goal: dashboard.goal || "Build muscle",
        level: dashboard.level || "Beginner",

        days: dashboard.workoutsGoal || 2,

        ...savedProfile
    };

    // ==========================================
    // 4. FILL THE FORM
    // ==========================================

    function fillForm() {

        fullName.value = profile.fullName;
        email.value = profile.email;
        phone.value = profile.phone;
        birth.value = profile.birth;
        gender.value = profile.gender;
        city.value = profile.city;

        height.value = profile.height;
        weight.value = profile.weight;
        targetWeight.value = profile.targetWeight;

        goal.value = profile.goal;
        level.value = profile.level;
        days.value = String(profile.days);

    }

    // Some information is optional because it
    // does not exist in the current data.js.

    birth.required = false;
    targetWeight.required = false;

    // ==========================================
    // 5. UPDATE PROFILE SUMMARY
    // ==========================================

    function getInitials(name) {

        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(function (part) {
                return part.charAt(0).toUpperCase();
            })
            .join("");
    }

    function calculateAge(date) {

        if (!date) return null;

        const birthDate = new Date(date + "T00:00:00");
        const today = new Date();

        let age = today.getFullYear() - birthDate.getFullYear();

        const monthDifference = today.getMonth() - birthDate.getMonth();

        if (
            monthDifference < 0 ||
            (monthDifference === 0 &&
             today.getDate() < birthDate.getDate())
        ) {
            age--;
        }

        return age;
    }

    function updateSummary() {

        const name = profile.fullName;
        const h = Number(profile.height);
        const w = Number(profile.weight);
        const target = Number(profile.targetWeight);

        // Initials
        document.getElementById("sumInitials").textContent =
            getInitials(name) || "?";

        // Name
        document.getElementById("sumName").textContent =
            name || "Client Name";

        // Age and city
        const age = calculateAge(profile.birth);

        const ageText = age !== null
            ? age + " years"
            : "20 years";

        document.getElementById("sumMeta").textContent =
            ageText + " · " + (profile.city || "City not set");

        // Goal and level
        document.getElementById("sumGoal").textContent =
            profile.goal;

        document.getElementById("sumLevel").textContent =
            profile.level;

        // Height and weight
        document.getElementById("sumHeight").textContent =
            h ? h + " cm" : "--";

        document.getElementById("sumWeight").textContent =
            w ? w + " kg" : "--";

        // BMI calculation
        if (h > 0 && w > 0) {

            const bmi = w / ((h / 100) ** 2);

            document.getElementById("sumBmi").textContent =
                bmi.toFixed(1);

            document.getElementById("sumBmiLabel").textContent =
                "Calculated";

        } else {

            document.getElementById("sumBmi").textContent = "--";

            document.getElementById("sumBmiLabel").textContent =
                "Not calculated";
        }

        // Difference between current and target weight
        if (target > 0 && w > 0) {

            const difference = target - w;

            document.getElementById("sumToGoal").textContent =
                (difference > 0 ? "+" : "") +
                difference.toFixed(1);

            document.getElementById("sumToGoalLabel").textContent =
                "kg to target";

        } else {

            document.getElementById("sumToGoal").textContent = "--";

            document.getElementById("sumToGoalLabel").textContent =
                "kg";
        }

        // Navbar avatar
        const navbarAvatar = document.getElementById("user-avatar");

        if (navbarAvatar) {
            navbarAvatar.textContent = getInitials(name);
        }
    }

    // ==========================================
    // 6. UPDATE DAILY TARGETS
    // ==========================================

    function updateNutrition() {

        if (!nutrition) return;

        const calorieElement = document.querySelector(
            ".target-box:nth-child(1) strong"
        );

        const proteinElement = document.querySelector(
            ".target-box:nth-child(2) strong"
        );

        if (calorieElement) {
            calorieElement.textContent =
                nutrition.calorieGoal.toLocaleString("en-US");
        }

        if (proteinElement) {
            proteinElement.textContent =
                nutrition.proteinGoal + " g";
        }
    }

    // ==========================================
    // 7. UPDATE ACCOUNT INFORMATION
    // ==========================================

    function updateAccountInfo() {

        const accountItems = document.querySelectorAll(
            ".account-list li strong"
        );

        // Account type
        accountItems[0].textContent = "Client";

        // Member since
        if (coachClient && coachClient.since) {

            const date = new Date(
                coachClient.since + "T00:00:00"
            );

            accountItems[1].textContent =
                date.toLocaleDateString("en-US", {
                    month: "short",
                    year: "numeric"
                });

        } else {

            accountItems[1].textContent = "Not available";
        }
    }

    // ==========================================
    // 8. EDIT MODE
    // ==========================================

    function enableEditMode() {

        fields.disabled = false;

        editBtn.hidden = true;
        saveBtn.hidden = false;
        cancelBtn.hidden = false;

        note.textContent = "You can now edit your profile.";

    }

    function disableEditMode() {

        fields.disabled = true;

        editBtn.hidden = false;
        saveBtn.hidden = true;
        cancelBtn.hidden = true;

    }

    // Edit button
    editBtn.addEventListener("click", function () {

        enableEditMode();

    });

    // ==========================================
    // 9. CANCEL CHANGES
    // ==========================================

    cancelBtn.addEventListener("click", function () {

        fillForm();

        disableEditMode();

        note.textContent = "Changes cancelled.";

    });

    // ==========================================
    // 10. SAVE CHANGES
    // ==========================================

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        // Check form validity
        if (!form.checkValidity()) {

            form.reportValidity();
            return;
        }

        // Read new values
        profile.fullName = fullName.value.trim();
        profile.email = email.value.trim();
        profile.phone = phone.value.trim();
        profile.birth = birth.value;
        profile.gender = gender.value;
        profile.city = city.value.trim();

        profile.height = Number(height.value);
        profile.weight = Number(weight.value);

        profile.targetWeight = targetWeight.value
            ? Number(targetWeight.value)
            : "";

        profile.goal = goal.value;
        profile.level = level.value;
        profile.days = Number(days.value);

        // Update shared data in memory
        account.name = profile.fullName;
        account.email = profile.email;
        account.phone = profile.phone;
        account.birth = profile.birth;
        account.gender = profile.gender;
        account.city = profile.city;

        dashboard.height = profile.height;
        dashboard.weight = profile.weight;
        dashboard.targetWeight = profile.targetWeight;
        dashboard.goal = profile.goal;
        dashboard.level = profile.level;
        dashboard.workoutsGoal = profile.days;

        // Save changes in localStorage
        try {

            localStorage.setItem(
                storageKey,
                JSON.stringify(profile)
            );

        } catch (error) {

            console.error("Could not save profile.", error);

            note.textContent = "Could not save your changes.";
            return;
        }

        // Refresh page information
        updateSummary();

        updateAccountInfo();

        disableEditMode();

        note.textContent = "Your profile has been updated successfully!";

    });

    // ==========================================
    // 11. INITIALIZE PAGE
    // ==========================================

    fillForm();

    updateSummary();

    updateNutrition();

    updateAccountInfo();

    disableEditMode();

});
