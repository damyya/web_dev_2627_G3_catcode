
// 1. Get the dashboard data
const dashboardData = siteData.clientDashboards[0];

// 2. Find the account linked to this dashboard
const currentAccount = siteData.accounts.find(
    account => account.id === dashboardData.accountId
);

// 3. Display the user's name
document.getElementById("user-name").textContent = currentAccount.name;

// 4. Get the user's initials
const initials = currentAccount.name
    .split(" ")
    .map(word => word[0])
    .join("");

// 5. Display the initials in the avatar
document.getElementById("user-avatar").textContent = initials;


// 6. Display dashboard statistics
document.getElementById("workouts-count").textContent =
    dashboardData.workoutsDone + " / " + dashboardData.workoutsGoal;

document.getElementById("calories-count").textContent =
    dashboardData.calories;

document.getElementById("protein-count").textContent =
    dashboardData.protein + "g";


// 7. Display weekly activity chart
const activityBars = document.querySelectorAll(".wc-bar");

activityBars.forEach(bar => {
    const day = bar.dataset.day;

    const activity = dashboardData.weeklyActivity.find(
        item => item.day === day
    );

    if (activity && activity.workouts > 0) {
        bar.classList.add("level-1");
        bar.classList.remove("level-0");
    } else {
        bar.classList.add("level-0");
        bar.classList.remove("level-1");
    }
});


// 8. Display weekly program
dashboardData.weeklyProgram.forEach((day, index) => {

    // Display day name
    const dayName = document.getElementById(`day-name-${index}`);

    if (dayName) {
        dayName.textContent = day.day;
    }

    // Get the exercise list for this day
    const exerciseList = document.getElementById(`exercises-${index}`);

    // Update exercises if the list exists
    if (exerciseList) {
        const exerciseItems = exerciseList.querySelectorAll(".ex-chip");

        exerciseItems.forEach((item, exerciseIndex) => {
            const exercise = day.exercises[exerciseIndex];

            if (exercise !== undefined) {
                item.textContent = exercise;
                item.title = exercise;
            }
        });
    }
});


// 9. Display upcoming session
const today = new Date();
const todayDate = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

const upcomingSession = siteData.coachSessions.find(
    session =>
        session.clientId === currentAccount.id &&
        session.date >= todayDate
);

console.log("Upcoming session:", upcomingSession);

if (upcomingSession) {
    document.getElementById("upcoming-coach").textContent =
        upcomingSession.title;

    document.getElementById("upcoming-details").textContent =
        upcomingSession.date + " • " +
        upcomingSession.time + " • " +
        upcomingSession.minutes + " min";
} else {
    document.getElementById("upcoming-coach").textContent =
        "No upcoming session";

    document.getElementById("upcoming-details").textContent =
        "Book a session with your coach";
}


// 10. Display greeting based on the current time
const currentHour = new Date().getHours();

let greeting;

if (currentHour < 12) {
    greeting = "Good morning";
} else if (currentHour < 18) {
    greeting = "Good afternoon";
} else {
    greeting = "Good evening";
}

document.getElementById("greeting").textContent = greeting;


// 11. Highlight today's day in the weekly program
const todayIndex = new Date().getDay();

const todayColumn = document.querySelector(
    `.day-col[data-day="${todayIndex}"]`
);

if (todayColumn) {
    todayColumn.classList.add("today");
}
