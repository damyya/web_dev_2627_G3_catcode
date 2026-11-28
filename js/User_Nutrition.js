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
        if (nutritionData[i].date < date && (best === null || nutritionData[i].date > best.date)) {
            best = nutritionData[i];
        }
    }
    if (best !== null) {
        return best.goals;
    }
    return defaultGoals;
}

function getDayTotals(date) {
    var record = getRecord(date);
    if (record !== null) {
        return record.intake;
    }
    return { calories: 0, protein: 0, carbs: 0, fats: 0 };
}

function getOrCreateRecord(date) {
    var record = getRecord(date);
    if (record === null) {
        var g = getGoals(date);
        record = {
            date: date,
            intake: { calories: 0, protein: 0, carbs: 0, fats: 0 },
            goals: { calories: g.calories, protein: g.protein, carbs: g.carbs, fats: g.fats }
        };
        nutritionData.push(record);
    }
    return record;
}

function getLatestDate() {
    var latest = '';
    for (var i = 0; i < nutritionData.length; i++) {
        if (nutritionData[i].intake.calories > 0 && nutritionData[i].date > latest) {
            latest = nutritionData[i].date;
        }
    }
    return latest;
}

function saveData() {
    localStorage.setItem('elva_nutrition', JSON.stringify({ data: nutritionData, bmi: bmiInfo }));
}

function loadData() {
    var text = localStorage.getItem('elva_nutrition');
    if (text !== null) {
        var saved = JSON.parse(text);
        nutritionData = saved.data;
        bmiInfo = saved.bmi;
    }
}

function resetData() {
    localStorage.removeItem('elva_nutrition');
    location.reload();
}

function exportData() {
    var text = 'var nutritionData = ' + JSON.stringify(nutritionData, null, 4) + ';\n\n' +
        'var bmiInfo = ' + JSON.stringify(bmiInfo) + ';\n';
    var link = document.createElement('a');
    link.href = 'data:text/javascript;charset=utf-8,' + encodeURIComponent(text);
    link.download = 'nutrition_data.js';
    link.click();
}


// nut-circles
function drawRings() {
    var totals = getDayTotals(selectedDate);
    var goals = getGoals(selectedDate);
    for (var i = 0; i < metrics.length; i++) {
        var m = metrics[i];
        var goal = goals[m];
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
        if (getDayTotals(date).calories > 0) {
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

//on selecting day 
function drawDay() {
    var totals = getDayTotals(selectedDate);
    setText('selTitle', longDate(selectedDate));
    document.getElementById('selTag').style.display = (selectedDate === today) ? 'inline-block' : 'none';
    // no intake on that day? show the empty message
    if (totals.calories > 0) {
        document.getElementById('selData').style.display = 'block';
        document.getElementById('selEmpty').style.display = 'none';
        setText('selKcal', totals.calories);
        setText('selMacros', 'Protein ' + totals.protein + ' g · Carbs ' + totals.carbs + ' g · Fats ' + totals.fats + ' g');
    } else {
        document.getElementById('selData').style.display = 'none';
        document.getElementById('selEmpty').style.display = 'block';
    }
}

// week chart (7 days ending on the selected day)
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
    var goalPosition = goals.calories / biggest * 100 * 0.78;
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
        setText('weekText', 'Average ' + Math.round(total / daysWithData) + ' kcal on ' + daysWithData + ' logged day(s) · goal ' + goals.calories + ' kcal (dashed line)');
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
    document.getElementById('intakeDate').max = today;
    if (selectedDate > today) {
        document.getElementById('intakeDate').value = today;
    } else {
        document.getElementById('intakeDate').value = selectedDate;
    }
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
    var record = getOrCreateRecord(date);
    record.intake.calories = record.intake.calories + calories;
    record.intake.protein = record.intake.protein + protein;
    record.intake.carbs = record.intake.carbs + carbs;
    record.intake.fats = record.intake.fats + fats;
    saveData();
    closeModal('intakeModal');
    selectDay(date);
    showToast('Intake added to your day');
}

function openGoals() {
    var goals = getGoals(selectedDate);
    document.getElementById('goalCalories').value = goals.calories;
    document.getElementById('goalProtein').value = goals.protein;
    document.getElementById('goalCarbs').value = goals.carbs;
    document.getElementById('goalFats').value = goals.fats;
    openModal('goalsModal');
}

function saveGoals() {
    var record = getOrCreateRecord(selectedDate);
    record.goals.calories = getNumber('goalCalories');
    record.goals.protein = getNumber('goalProtein');
    record.goals.carbs = getNumber('goalCarbs');
    record.goals.fats = getNumber('goalFats');
    saveData();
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
    saveData();
    closeModal('bmiModal');
    drawBmi();
    showToast('BMI updated');
}

// if today is empty show the last day that has data
if (getDayTotals(today).calories === 0 && nutritionData.length > 0) {
    selectedDate = getLatestDate();
    var start = textToDate(selectedDate);
    viewYear = start.getFullYear();
    viewMonth = start.getMonth();
}
drawAll();