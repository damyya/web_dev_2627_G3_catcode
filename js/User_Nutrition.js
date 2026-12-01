
"use strict";

// ==========================================
// 0. CURRENT USER
// ==========================================

var currentUser = getCurrentUser();

if (!currentUser) {
    window.location.href = "login.html";
    throw new Error("No logged-in user.");
}

// Navbar avatar initials
var avatar = document.getElementById("nav-user-avatar");

if (avatar) {
    var fullName =
        currentUser.name ||
        currentUser.fullName ||
        [currentUser.firstName, currentUser.lastName]
            .filter(Boolean)
            .join(" ") ||
        currentUser.username ||
        "";

    var initials = fullName
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(function (word) {
            return word.charAt(0).toUpperCase();
        })
        .join("");

    avatar.textContent = initials || "U";
}

// Separate storage for each account
var nutritionStorageKey = "elva_nutrition_" + currentUser.id;

var nutritionData = [];

var bmiInfo = {
    height: 0,
    weight: 0
};

// ==========================================
// 1. SETTINGS
// ==========================================

var metrics = ["calories", "protein", "carbs", "fats"];

var units = {
    calories: "kcal",
    protein: "g",
    carbs: "g",
    fats: "g"
};

var ringColors = {
    calories: "#E86C2B",
    protein: "#121E3C",
    carbs: "#C2511A",
    fats: "#4A5675"
};

var GREEN = "#1F7A5A";
var TRACK = "#EEF3FA";

var monthNames = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
];

// Default goals, replaced by the user's data when available
var defaultGoals = {
    calories: 2000,
    protein: 100,
    carbs: 250,
    fats: 70
};

var today = dateToText(new Date());
var selectedDate = today;
var viewYear = new Date().getFullYear();
var viewMonth = new Date().getMonth();

// ==========================================
// 2. DATE HELPERS
// ==========================================

function pad(number) {
    return number < 10 ? "0" + number : "" + number;
}

function dateToText(date) {
    return date.getFullYear() + "-" +
        pad(date.getMonth() + 1) + "-" +
        pad(date.getDate());
}

function textToDate(text) {
    var parts = text.split("-");
    return new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
    );
}

function longDate(text) {
    return textToDate(text).toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long"
    });
}

function shortDate(text) {
    return textToDate(text).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short"
    });
}

// ==========================================
// 3. GENERAL HELPERS
// ==========================================

function getNumber(id) {
    var element = document.getElementById(id);

    if (!element || element.value === "") {
        return 0;
    }

    return Number(element.value);
}

function setText(id, text) {
    var element = document.getElementById(id);

    if (element) {
        element.textContent = text;
    }
}

// ==========================================
// 4. USER DEFAULT NUTRITION DATA
// ==========================================

function getUserNutrition() {
    if (!window.siteData || !Array.isArray(siteData.clientNutrition)) {
        return null;
    }

    return siteData.clientNutrition.find(function (item) {
        return String(item.accountId) === String(currentUser.id);
    }) || null;
}

function getUserGoals() {
    var userNutrition = getUserNutrition();

    if (!userNutrition) {
        return defaultGoals;
    }

    return {
        calories: Number(userNutrition.calorieGoal) || defaultGoals.calories,
        protein: Number(userNutrition.proteinGoal) || defaultGoals.protein,
        carbs: Number(userNutrition.carbsGoal) || defaultGoals.carbs,
        fats: Number(userNutrition.fatsGoal) || defaultGoals.fats
    };
}

function createInitialNutritionData() {
    var userNutrition = getUserNutrition();

    nutritionData = [];

    if (!userNutrition || !userNutrition.today) {
        return;
    }

    var goals = getUserGoals();

    nutritionData.push({
        date: today,
        intake: {
            calories: Number(userNutrition.today.calories) || 0,
            protein: Number(userNutrition.today.protein) || 0,
            carbs: Number(userNutrition.today.carbs) || 0,
            fats: Number(userNutrition.today.fats) || 0
        },
        goals: {
            calories: goals.calories,
            protein: goals.protein,
            carbs: goals.carbs,
            fats: goals.fats
        }
    });
}

// ==========================================
// 5. RECORDS & GOALS
// ==========================================

function getRecord(date) {
    for (var i = 0; i < nutritionData.length; i++) {
        if (nutritionData[i].date === date) {
            return nutritionData[i];
        }
    }

    return null;
}

function getGoals(date) {
    var record = getRecord(date);

    if (record !== null) {
        return record.goals;
    }

    var best = null;

    for (var i = 0; i < nutritionData.length; i++) {
        if (
            nutritionData[i].date < date &&
            (best === null || nutritionData[i].date > best.date)
        ) {
            best = nutritionData[i];
        }
    }

    if (best !== null) {
        return best.goals;
    }

    return getUserGoals();
}

function getDayTotals(date) {
    var record = getRecord(date);

    if (record !== null) {
        return record.intake;
    }

    return {
        calories: 0,
        protein: 0,
        carbs: 0,
        fats: 0
    };
}

function getOrCreateRecord(date) {
    var record = getRecord(date);

    if (record === null) {
        var goals = getGoals(date);

        record = {
            date: date,
            intake: {
                calories: 0,
                protein: 0,
                carbs: 0,
                fats: 0
            },
            goals: {
                calories: goals.calories,
                protein: goals.protein,
                carbs: goals.carbs,
                fats: goals.fats
            }
        };

        nutritionData.push(record);
    }

    return record;
}

function getLatestDate() {
    var latest = "";

    for (var i = 0; i < nutritionData.length; i++) {
        if (
            nutritionData[i].intake.calories > 0 &&
            nutritionData[i].date > latest
        ) {
            latest = nutritionData[i].date;
        }
    }

    return latest;
}

// ==========================================
// 6. SAVE & LOAD DATA
// ==========================================

function saveData() {
    localStorage.setItem(
        nutritionStorageKey,
        JSON.stringify({
            data: nutritionData,
            bmi: bmiInfo
        })
    );
}

function loadData() {
    try {
        var savedText = localStorage.getItem(nutritionStorageKey);

        if (savedText !== null) {
            var saved = JSON.parse(savedText);

            nutritionData = Array.isArray(saved.data)
                ? saved.data
                : [];

            bmiInfo = saved.bmi || {
                height: 0,
                weight: 0
            };

            // If this account has no saved records yet,
            // initialize it from siteData.
            if (nutritionData.length === 0) {
                createInitialNutritionData();
            }

        } else {
            createInitialNutritionData();

            bmiInfo = {
                height: 0,
                weight: 0
            };
        }

    } catch (error) {
        console.error("Could not load nutrition data:", error);

        createInitialNutritionData();

        bmiInfo = {
            height: 0,
            weight: 0
        };
    }
}

function resetData() {
    localStorage.removeItem(nutritionStorageKey);
    location.reload();
}

function exportData() {
    var text =
        "var nutritionData = " +
        JSON.stringify(nutritionData, null, 4) +
        ";\n\n" +
        "var bmiInfo = " +
        JSON.stringify(bmiInfo) +
        ";\n";

    var link = document.createElement("a");

    link.href =
        "data:text/javascript;charset=utf-8," +
        encodeURIComponent(text);

    link.download = "nutrition_data.js";
    link.click();
}

// ==========================================
// 7. NUTRITION RINGS
// ==========================================

function drawRings() {
    var totals = getDayTotals(selectedDate);
    var goals = getGoals(selectedDate);

    for (var i = 0; i < metrics.length; i++) {
        var m = metrics[i];

        var goal = goals[m];
        var value = totals[m];

        var percent = goal > 0
            ? Math.round(value / goal * 100)
            : 0;

        var left = goal - value;

        var degrees = goal > 0
            ? Math.min(value / goal, 1) * 360
            : 0;

        var color = percent >= 100 ? GREEN : ringColors[m];

        var ring = document.getElementById("ring-" + m);

        if (ring) {
            ring.style.background =
                "conic-gradient(" + color + " " +
                degrees + "deg, " + TRACK + " 0deg)";
        }

        setText("pct-" + m, percent + "%");
        setText("val-" + m, value);
        setText("goal-" + m, goal);

        var leftTag = document.getElementById("left-" + m);

        if (!leftTag) {
            continue;
        }

        if (left > 0) {
            leftTag.textContent = left + " " + units[m] + " left";
            leftTag.className = "tag tag-wait left";
        } else if (left === 0) {
            leftTag.textContent = "Goal reached";
            leftTag.className = "tag tag-ok left";
        } else {
            leftTag.textContent = (-left) + " " + units[m] + " over";
            leftTag.className = "tag tag-ok left";
        }
    }
}

// ==========================================
// 8. CALENDAR
// ==========================================

function drawCalendar() {
    var firstDay = new Date(viewYear, viewMonth, 1);

    var emptyCells = (firstDay.getDay() + 6) % 7;

    var daysInMonth = new Date(
        viewYear,
        viewMonth + 1,
        0
    ).getDate();

    var html = "";

    for (var i = 0; i < emptyCells; i++) {
        html += "<span></span>";
    }

    for (var day = 1; day <= daysInMonth; day++) {
        var date =
            viewYear + "-" +
            pad(viewMonth + 1) + "-" +
            pad(day);

        var css = "cal-day";

        if (date === today) {
            css += " today";
        }

        if (date === selectedDate) {
            css += " sel";
        }

        if (getDayTotals(date).calories > 0) {
            css += " has";
        }

        html +=
            '<button type="button" class="' + css +
            '" onclick="selectDay(\'' + date + '\')">' +
            day +
            "</button>";
    }

    setText("calTitle", monthNames[viewMonth] + " " + viewYear);

    var calendar = document.getElementById("calGrid");

    if (calendar) {
        calendar.innerHTML = html;
    }
}

function selectDay(date) {
    selectedDate = date;

    var d = textToDate(date);

    viewYear = d.getFullYear();
    viewMonth = d.getMonth();

    drawAll();
}

function changeMonth(step) {
    viewMonth += step;

    if (viewMonth < 0) {
        viewMonth = 11;
        viewYear--;
    }

    if (viewMonth > 11) {
        viewMonth = 0;
        viewYear++;
    }

    drawCalendar();
}

function goToday() {
    selectDay(today);
}

// ==========================================
// 9. SELECTED DAY
// ==========================================

function drawDay() {
    var totals = getDayTotals(selectedDate);

    setText("selTitle", longDate(selectedDate));

    var selTag = document.getElementById("selTag");

    if (selTag) {
        selTag.style.display =
            selectedDate === today ? "inline-block" : "none";
    }

    var selData = document.getElementById("selData");
    var selEmpty = document.getElementById("selEmpty");

    if (!selData || !selEmpty) {
        return;
    }

    if (totals.calories > 0) {
        selData.style.display = "block";
        selEmpty.style.display = "none";

        setText("selKcal", totals.calories);

        setText(
            "selMacros",
            "Protein " + totals.protein +
            " g · Carbs " + totals.carbs +
            " g · Fats " + totals.fats + " g"
        );

    } else {
        selData.style.display = "none";
        selEmpty.style.display = "block";
    }
}

// ==========================================
// 10. WEEK CHART
// ==========================================

function drawWeek() {
    var days = [];
    var values = [];

    var goals = getGoals(selectedDate);
    var biggest = goals.calories * 1.15;

    for (var i = 6; i >= 0; i--) {
        var d = textToDate(selectedDate);

        d.setDate(d.getDate() - i);

        var text = dateToText(d);
        var kcal = getDayTotals(text).calories;

        days.push(text);
        values.push(kcal);

        if (kcal > biggest) {
            biggest = kcal;
        }
    }

    if (biggest <= 0) {
        biggest = 1;
    }

    var goalPosition =
        goals.calories / biggest * 100 * 0.78;

    var html =
        '<div class="week-goal" style="bottom: calc(' +
        goalPosition + '% + 22px)"></div>';

    var total = 0;
    var daysWithData = 0;

    for (var k = 0; k < days.length; k++) {
        var css = days[k] === selectedDate ? "sel" : "";

        var label = "–";

        if (values[k] > 0) {
            label = values[k];
            total += values[k];
            daysWithData++;
        }

        var weekday = textToDate(days[k]).toLocaleDateString(
            "en-GB",
            { weekday: "short" }
        );

        html +=
            '<button type="button" class="' + css +
            '" onclick="selectDay(\'' + days[k] + '\')">' +
            "<span>" + label + "</span>" +
            '<i style="height: ' +
            (values[k] / biggest * 78) + '%"></i>' +
            "<span>" + weekday + "</span>" +
            "</button>";
    }

    var week = document.getElementById("week");

    if (week) {
        week.innerHTML = html;
    }

    setText("weekTitle", "Week ending " + shortDate(selectedDate));

    if (daysWithData > 0) {
        setText(
            "weekText",
            "Average " + Math.round(total / daysWithData) +
            " kcal on " + daysWithData +
            " logged day(s) · goal " +
            goals.calories + " kcal (dashed line)"
        );
    } else {
        setText("weekText", "No records this week yet.");
    }
}

// ==========================================
// 11. BMI
// ==========================================

function drawBmi() {
    if (!bmiInfo.height || !bmiInfo.weight) {
        setText("bmiVal", "--");
        setText("bmiTag", "Not set");
        setText("bmiInfo", "Add your profile details");

        var emptyTag = document.getElementById("bmiTag");
        var emptyMark = document.getElementById("bmiMark");

        if (emptyTag) {
            emptyTag.className = "tag tag-wait";
        }

        if (emptyMark) {
            emptyMark.style.left = "0%";
        }

        return;
    }

    var heightInMeters = bmiInfo.height / 100;

    var bmi =
        bmiInfo.weight /
        (heightInMeters * heightInMeters);

    setText("bmiVal", bmi.toFixed(1));
    setText("bmiTag", "Reference only");

    setText(
        "bmiInfo",
        bmiInfo.height + " cm · " + bmiInfo.weight + " kg"
    );

    var tag = document.getElementById("bmiTag");
    var mark = document.getElementById("bmiMark");

    if (tag) {
        tag.className = "tag tag-wait";
    }

    var position = (bmi - 15) / 25 * 100;

    position = Math.max(0, Math.min(100, position));

    if (mark) {
        mark.style.left = position + "%";
    }
}

// ==========================================
// 12. REDRAW EVERYTHING
// ==========================================

function drawAll() {
    drawRings();
    drawCalendar();
    drawDay();
    drawWeek();
    drawBmi();
}

// ==========================================
// 13. INTAKE MODAL
// ==========================================

function openIntake() {
    document.getElementById("intakeDate").max = today;

    document.getElementById("intakeDate").value =
        selectedDate > today ? today : selectedDate;

    document.getElementById("intakeCalories").value = "";
    document.getElementById("intakeProtein").value = "";
    document.getElementById("intakeCarbs").value = "";
    document.getElementById("intakeFats").value = "";

    openModal("intakeModal");
}

function addIntake() {
    var protein = getNumber("intakeProtein");
    var carbs = getNumber("intakeCarbs");
    var fats = getNumber("intakeFats");
    var calories = getNumber("intakeCalories");

    if (
        document.getElementById("intakeCalories").value === "" &&
        (protein > 0 || carbs > 0 || fats > 0)
    ) {
        calories = Math.round(
            protein * 4 + carbs * 4 + fats * 9
        );
    }

    if (calories <= 0) {
        alert(
            "Please enter the calories or at least one of protein, carbs, fats."
        );
        return;
    }

    var date = document.getElementById("intakeDate").value;

    if (!date || date > today) {
        alert("Please select a valid date.");
        return;
    }

    var record = getOrCreateRecord(date);

    record.intake.calories += calories;
    record.intake.protein += protein;
    record.intake.carbs += carbs;
    record.intake.fats += fats;

    saveData();

    closeModal("intakeModal");
    selectDay(date);

    showToast("Intake added to your day");
}

// ==========================================
// 14. GOALS MODAL
// ==========================================

function openGoals() {
    var goals = getGoals(selectedDate);

    document.getElementById("goalCalories").value = goals.calories;
    document.getElementById("goalProtein").value = goals.protein;
    document.getElementById("goalCarbs").value = goals.carbs;
    document.getElementById("goalFats").value = goals.fats;

    openModal("goalsModal");
}

function saveGoals() {
    var record = getOrCreateRecord(selectedDate);

    record.goals.calories = getNumber("goalCalories");
    record.goals.protein = getNumber("goalProtein");
    record.goals.carbs = getNumber("goalCarbs");
    record.goals.fats = getNumber("goalFats");

    saveData();

    closeModal("goalsModal");
    drawAll();

    showToast("Daily goals updated");
}

// ==========================================
// 15. BMI MODAL
// ==========================================

function openBmi() {
    document.getElementById("bmiHeight").value = bmiInfo.height;
    document.getElementById("bmiWeight").value = bmiInfo.weight;

    openModal("bmiModal");
}

function saveBmi() {
    bmiInfo.height = getNumber("bmiHeight");
    bmiInfo.weight = getNumber("bmiWeight");

    saveData();

    closeModal("bmiModal");
    drawBmi();

    showToast("BMI updated");
}

// ==========================================
// 16. INITIALIZE PAGE
// ==========================================

loadData();

// If today has no data, display the latest day with data
if (
    getDayTotals(today).calories === 0 &&
    nutritionData.length > 0
) {
    selectedDate = getLatestDate() || today;

    var start = textToDate(selectedDate);

    viewYear = start.getFullYear();
    viewMonth = start.getMonth();
}

drawAll();
// ==========================================
// 17. MODAL & TOAST HELPERS
// ==========================================

function openModal(id) {
    var modal = document.getElementById(id);

    if (modal) {
        modal.classList.add("show");
    }
}

function closeModal(id) {
    var modal = document.getElementById(id);

    if (modal) {
        modal.classList.remove("show");
    }
}

function showToast(message) {
    var toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(function () {
        toast.classList.remove("show");
    }, 2500);
}