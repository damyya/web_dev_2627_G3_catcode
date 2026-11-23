// data (written here for now, later it can come from data.js: delete these 3 variables then)
var nutritionGoals = { calories: 2200, protein: 140, carbs: 250, fats: 70 };
var bmiInfo = { height: 175, weight: 72 };
var nutritionEntries = [
    { date: "2026-10-28", time: "08:00", calories: 450,  protein: 25, carbs: 52,  fats: 14 },
    { date: "2026-10-28", time: "19:00", calories: 800,  protein: 48, carbs: 85,  fats: 26 },
    { date: "2026-10-30", time: "13:00", calories: 1100, protein: 60, carbs: 120, fats: 36 },
    { date: "2026-11-06", time: "09:00", calories: 500,  protein: 30, carbs: 55,  fats: 15 },
    { date: "2026-11-06", time: "14:00", calories: 900,  protein: 55, carbs: 100, fats: 28 },
    { date: "2026-11-06", time: "19:45", calories: 820,  protein: 50, carbs: 82,  fats: 30 },
    { date: "2026-11-07", time: "12:30", calories: 1250, protein: 70, carbs: 140, fats: 40 },
    { date: "2026-11-09", time: "08:30", calories: 350,  protein: 20, carbs: 40,  fats: 10 },
    { date: "2026-11-09", time: "13:00", calories: 810,  protein: 50, carbs: 88,  fats: 25 },
    { date: "2026-11-09", time: "20:15", calories: 700,  protein: 42, carbs: 65,  fats: 22 },
    { date: "2026-11-10", time: "12:40", calories: 900,  protein: 52, carbs: 95,  fats: 30 },
    { date: "2026-11-10", time: "19:30", calories: 760,  protein: 48, carbs: 70,  fats: 26 },
    { date: "2026-11-11", time: "08:00", calories: 480,  protein: 28, carbs: 50,  fats: 16 },
    { date: "2026-11-11", time: "13:15", calories: 720,  protein: 45, carbs: 80,  fats: 22 },
    { date: "2026-11-11", time: "20:00", calories: 640,  protein: 40, carbs: 60,  fats: 24 },
    { date: "2026-11-12", time: "08:10", calories: 420,  protein: 24, carbs: 48,  fats: 14 }
];

// settings
var metrics = ['calories', 'protein', 'carbs', 'fats'];
var units = { calories: 'kcal', protein: 'g', carbs: 'g', fats: 'g' };
var ringColors = { calories: '#E86C2B', protein: '#121E3C', carbs: '#C2511A', fats: '#4A5675' };
var GREEN = '#1F7A5A';
var TRACK = '#EEF3FA';
var monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
var today = dateToText(new Date());
var selectedDate = today;
var viewYear = new Date().getFullYear();
var viewMonth = new Date().getMonth();

// small helpers
function pad(number) {
    if (number < 10) {
        return '0' + number;
    }
    return '' + number;
}

function dateToText(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

function textToDate(text) {
    var parts = text.split('-');
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

function longDate(text) {
    return textToDate(text).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

function shortDate(text) {
    return textToDate(text).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function getNumber(id) {
    var value = document.getElementById(id).value;
    if (value === '') {
        return 0;
    }
    return Number(value);
}

function setText(id, text) {
    document.getElementById(id).textContent = text;
}

// data functions
function getDayEntries(date) {
    var result = [];
    for (var i = 0; i < nutritionEntries.length; i++) {
        if (nutritionEntries[i].date === date) {
            result.push(nutritionEntries[i]);
        }
    }
    return result;
}

function getDayTotals(date) {
    var totals = { calories: 0, protein: 0, carbs: 0, fats: 0 };
    var entries = getDayEntries(date);
    for (var i = 0; i < entries.length; i++) {
        totals.calories = totals.calories + entries[i].calories;
        totals.protein = totals.protein + entries[i].protein;
        totals.carbs = totals.carbs + entries[i].carbs;
        totals.fats = totals.fats + entries[i].fats;
    }
    return totals;
}

function getLatestDate() {
    var latest = '';
    for (var i = 0; i < nutritionEntries.length; i++) {
        if (nutritionEntries[i].date > latest) {
            latest = nutritionEntries[i].date;
        }
    }
    return latest;
}

// nut-circles
function drawRings() {
    var totals = getDayTotals(selectedDate);
    for (var i = 0; i < metrics.length; i++) {
        var m = metrics[i];
        var goal = nutritionGoals[m];
        var value = totals[m];
        var percent = Math.round(value / goal * 100);
        var left = goal - value;
        var degrees = Math.min(value / goal, 1) * 360;
        var color = ringColors[m];
        // green when the goal is reached
        if (percent >= 100) {
            color = GREEN;
        }
        document.getElementById('ring-' + m).style.background =
            'conic-gradient(' + color + ' ' + degrees + 'deg, ' + TRACK + ' 0deg)';
        setText('pct-' + m, percent + '%');
        setText('val-' + m, value);
        setText('goal-' + m, goal);
        var leftTag = document.getElementById('left-' + m);
        if (left > 0) {
            leftTag.textContent = left + ' ' + units[m] + ' left';
            leftTag.className = 'tag tag-wait left';
        } else if (left === 0) {
            leftTag.textContent = 'Goal reached';
            leftTag.className = 'tag tag-ok left';
        } else {
            leftTag.textContent = (-left) + ' ' + units[m] + ' over';
            leftTag.className = 'tag tag-ok left';
        }
    }
}

// calendar
function drawCalendar() {
    var firstDay = new Date(viewYear, viewMonth, 1);
    // week starts on monday
    var emptyCells = (firstDay.getDay() + 6) % 7;
    var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    var html = '';
    for (var i = 0; i < emptyCells; i++) {
        html = html + '<span></span>';
    }
    for (var day = 1; day <= daysInMonth; day++) {
        var date = viewYear + '-' + pad(viewMonth + 1) + '-' + pad(day);
        var css = 'cal-day';
        if (date === today) {
            css = css + ' today';
        }
        if (date === selectedDate) {
            css = css + ' sel';
        }
        if (getDayEntries(date).length > 0) {
            css = css + ' has';
        }
        html = html + '<button type="button" class="' + css + '" onclick="selectDay(\'' + date + '\')">' + day + '</button>';
    }
    setText('calTitle', monthNames[viewMonth] + ' ' + viewYear);
    document.getElementById('calGrid').innerHTML = html;
}

// click on a day
function selectDay(date) {
    selectedDate = date;
    var d = textToDate(date);
    viewYear = d.getFullYear();
    viewMonth = d.getMonth();
    drawAll();
}

function changeMonth(step) {
    viewMonth = viewMonth + step;
    if (viewMonth < 0) {
        viewMonth = 11;
        viewYear = viewYear - 1;
    }
    if (viewMonth > 11) {
        viewMonth = 0;
        viewYear = viewYear + 1;
    }
    drawCalendar();
}

function goToday() {
    selectDay(today);
}

// selected day + list of entries
function drawDay() {
    var entries = getDayEntries(selectedDate);
    var totals = getDayTotals(selectedDate);
    setText('selTitle', longDate(selectedDate));
    document.getElementById('selTag').style.display = (selectedDate === today) ? 'inline-block' : 'none';
    if (entries.length > 0) {
        document.getElementById('selData').style.display = 'block';
        document.getElementById('selEmpty').style.display = 'none';
        setText('selKcal', totals.calories);
        if (entries.length === 1) {
            setText('selCount', '1 entry');
        } else {
            setText('selCount', entries.length + ' entries');
        }
        setText('selMacros', 'Protein ' + totals.protein + ' g · Carbs ' + totals.carbs + ' g · Fats ' + totals.fats + ' g');
    } else {
        document.getElementById('selData').style.display = 'none';
        document.getElementById('selEmpty').style.display = 'block';
    }
    if (selectedDate === today) {
        setText('entTitle', 'Today’s entries');
    } else {
        setText('entTitle', 'Entries · ' + shortDate(selectedDate));
    }
    var list = [];
    for (var i = 0; i < nutritionEntries.length; i++) {
        if (nutritionEntries[i].date === selectedDate) {
            list.push({ index: i, entry: nutritionEntries[i] });
        }
    }
    list.sort(function (a, b) {
        if (a.entry.time < b.entry.time) { return 1; }
        if (a.entry.time > b.entry.time) { return -1; }
        return 0;
    });
    var html = '';
    for (var j = 0; j < list.length; j++) {
        var e = list[j].entry;
        html = html + '<div class="entry">' +
            '<span class="time">' + e.time + '</span>' +
            '<b>' + e.calories + ' kcal</b>' +
            '<span class="macros">P ' + e.protein + ' g · C ' + e.carbs + ' g · F ' + e.fats + ' g</span>' +
            '<button type="button" class="x" onclick="deleteEntry(' + list[j].index + ')">×</button>' +
            '</div>';
    }
    document.getElementById('entries').innerHTML = html;
    document.getElementById('entriesEmpty').style.display = (list.length === 0) ? 'block' : 'none';
}

function deleteEntry(index) {
    nutritionEntries.splice(index, 1);
    drawAll();
    showToast('Entry deleted');
}

// week chart (7 days ending on the selected day)
function drawWeek() {
    var days = [];
    var values = [];
    var biggest = nutritionGoals.calories * 1.15;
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
    var goalPosition = nutritionGoals.calories / biggest * 100 * 0.78;
    var html = '<div class="week-goal" style="bottom: calc(' + goalPosition + '% + 22px)"></div>';
    var total = 0;
    var daysWithData = 0;
    for (var k = 0; k < days.length; k++) {
        var css = '';
        if (days[k] === selectedDate) {
            css = 'sel';
        }
        var label = '–';
        if (values[k] > 0) {
            label = values[k];
            total = total + values[k];
            daysWithData = daysWithData + 1;
        }
        var weekday = textToDate(days[k]).toLocaleDateString('en-GB', { weekday: 'short' });
        html = html + '<button type="button" class="' + css + '" onclick="selectDay(\'' + days[k] + '\')">' +
            '<span>' + label + '</span>' +
            '<i style="height: ' + (values[k] / biggest * 78) + '%"></i>' +
            '<span>' + weekday + '</span></button>';
    }
    document.getElementById('week').innerHTML = html;
    setText('weekTitle', 'Week ending ' + shortDate(selectedDate));
    if (daysWithData > 0) {
        setText('weekText', 'Average ' + Math.round(total / daysWithData) + ' kcal on ' + daysWithData +
            ' logged day(s) · goal ' + nutritionGoals.calories + ' kcal (dashed line)');
    } else {
        setText('weekText', 'No records this week yet.');
    }
}

// bmi = weight / height squared
function drawBmi() {
    var heightInMeters = bmiInfo.height / 100;
    var bmi = bmiInfo.weight / (heightInMeters * heightInMeters);
    var category = 'Healthy range';
    var tagColor = 'tag-ok';
    if (bmi < 18.5) {
        category = 'Underweight';
        tagColor = 'tag-wait';
    } else if (bmi >= 30) {
        category = 'Obese';
        tagColor = 'tag-wait';
    } else if (bmi >= 25) {
        category = 'Overweight';
        tagColor = 'tag-wait';
    }
    var position = (bmi - 15) / 25 * 100;
    if (position < 0) { position = 0; }
    if (position > 100) { position = 100; }
    setText('bmiVal', bmi.toFixed(1));
    setText('bmiTag', category);
    document.getElementById('bmiTag').className = 'tag ' + tagColor;
    setText('bmiInfo', bmiInfo.height + ' cm · ' + bmiInfo.weight + ' kg');
    document.getElementById('bmiMark').style.left = position + '%';
}

// redraw everything after any change
function drawAll() {
    drawRings();
    drawCalendar();
    drawDay();
    drawWeek();
    drawBmi();
}

// popups (open + save)
function openIntake() {
    var now = new Date();
    document.getElementById('intakeDate').max = today;
    if (selectedDate > today) {
        document.getElementById('intakeDate').value = today;
    } else {
        document.getElementById('intakeDate').value = selectedDate;
    }
    document.getElementById('intakeTime').value = pad(now.getHours()) + ':' + pad(now.getMinutes());
    document.getElementById('intakeCalories').value = '';
    document.getElementById('intakeProtein').value = '';
    document.getElementById('intakeCarbs').value = '';
    document.getElementById('intakeFats').value = '';
    openModal('intakeModal');
}

function addIntake() {
    var protein = getNumber('intakeProtein');
    var carbs = getNumber('intakeCarbs');
    var fats = getNumber('intakeFats');
    var calories = getNumber('intakeCalories');
    
    if (document.getElementById('intakeCalories').value === '' && (protein > 0 || carbs > 0 || fats > 0)) {
        calories = Math.round(protein * 4 + carbs * 4 + fats * 9);
    }
    if (calories <= 0) {
        alert('Please enter the calories or at least one of protein, carbs, fats.');
        return;
    }
    var date = document.getElementById('intakeDate').value;
    
    nutritionEntries.push({
        date: date,
        time: document.getElementById('intakeTime').value,
        calories: calories,
        protein: protein,
        carbs: carbs,
        fats: fats
    });
    closeModal('intakeModal');
    selectDay(date);
    showToast('Intake added to your day');
}

function openGoals() {
    document.getElementById('goalCalories').value = nutritionGoals.calories;
    document.getElementById('goalProtein').value = nutritionGoals.protein;
    document.getElementById('goalCarbs').value = nutritionGoals.carbs;
    document.getElementById('goalFats').value = nutritionGoals.fats;
    openModal('goalsModal');
}

function saveGoals() {
    nutritionGoals.calories = getNumber('goalCalories');
    nutritionGoals.protein = getNumber('goalProtein');
    nutritionGoals.carbs = getNumber('goalCarbs');
    nutritionGoals.fats = getNumber('goalFats');
    closeModal('goalsModal');
    drawAll();
    showToast('Daily goals updated');
}

function openBmi() {
    document.getElementById('bmiHeight').value = bmiInfo.height;
    document.getElementById('bmiWeight').value = bmiInfo.weight;
    openModal('bmiModal');
}

function saveBmi() {
    bmiInfo.height = getNumber('bmiHeight');
    bmiInfo.weight = getNumber('bmiWeight');
    closeModal('bmiModal');
    drawBmi();
    showToast('BMI updated');
}

// if today is empty show the last day that has data
if (getDayEntries(today).length === 0 && nutritionEntries.length > 0) {
    selectedDate = getLatestDate();
    var start = textToDate(selectedDate);
    viewYear = start.getFullYear();
    viewMonth = start.getMonth();
}
drawAll();