"use strict";
// ELVA | js/data.js  -  THE data file of the whole website (one file, one object).
// Rules of the lab: one object siteData; one key per list; each list is an array of objects;
// every object of a list has the same keys and an id; numbers are numbers (6000, not "6000").
// Formats: date = "YYYY-MM-DD", time = "HH:MM" (24h), price = in DA.
//
// TEAM RULE (to avoid Git conflicts): each member writes ONLY inside his own section below.
//   Section 1  accounts          -> login / sign-up owner
//   Section 2  coach pages       -> coach-... keys (Amina's part)
//   Section 3  client / booking  -> keys of the booking and public pages (to add by the teammate)
// Never create a second data file or a second siteData object. Explanations of each key: README.md.
const siteData = {

    // ======================= SECTION 1 - ACCOUNTS (login / sign-up owner) =======================
    // At least 3 accounts (lab, Task 2). role = "coach" or "client". Demo values only: a real site never
    // keeps passwords in JavaScript, the server checks them (PHP, later).
    accounts: [
        { id: 1, name: "Amina Khelifi", address: "12 rue Didouche, Algiers", email: "amina@example.dz", username: "amina", password: "Elva2026!", role: "coach" },
        { id: 2, name: "Sofiane Meziane", address: "5 avenue de l'ALN, Oran", email: "sofiane@example.dz", username: "sofiane", password: "Strong4ever", role: "client" },
        { id: 3, name: "Lina Cherif", address: "8 rue Larbi Ben M'hidi, Constantine", email: "lina@example.dz", username: "lina", password: "Flow2026", role: "client" }
    ],

    // ======================= SECTION 2 - COACH PAGES =======================

    // The coach who is logged in (one object in a list, like the other lists)
    coaches: [
        { id: 1, firstName: "Amina", lastName: "Belkacem", email: "amina@example.dz", phone: "+213 555 12 34 56",
          specialty: "Strength training", experienceYears: 8, languages: "Arabic, French, English",
          bio: "Certified strength and mobility coach with 8 years of experience. I build every session around your goal, your level and your week. Expect clear cues, steady progress and no judgment.",
          workLink: "https://instagram.com/amina.fit", reference: "",
          totalClients: 12, newClients: 3 }
    ],
    // ---------- B) new lists, add them next to the other coach lists ----------
    // The documents sent with the application. status: "verified" or "pending" (replaced, ELVA checks it again)
    // isPrivate: true = only ELVA sees it, never the clients
    coachDocuments: [
        { id: 1, coachId: 1, kind: "certificate", title: "Coaching certificate", fileName: "coaching-certificate.pdf", note: "sent with your application", status: "verified", isPrivate: false },
        { id: 2, coachId: 1, kind: "id", title: "National ID", fileName: "national-id.jpg", note: "used only to match your name", status: "verified", isPrivate: true },
        { id: 3, coachId: 1, kind: "video", title: "Intro video", fileName: "intro-video.mp4", note: "42 seconds", status: "verified", isPrivate: false }
    ],

    // Settings of the coach (switches, payout account). Only the LAST 4 digits of the payout account are kept.
    coachSettings: [
        { id: 1, coachId: 1, notifyBooking: true, notifyReminder: true, notifyPayout: true, notifyNews: false,
          paused: false, payoutMethod: "CCP", payoutHolder: "Amina Belkacem", payoutLast4: "4821" }
    ],
    // The clients of the coach (only 6 are shown as a demo, totalClients says 12)
    coachClients: [
        { id: 1, name: "Sofiane Meziane", kind: "Strength", since: "2026-09-15" },
        { id: 2, name: "Lina Cherif", kind: "Mobility", since: "2026-10-07" },
        { id: 3, name: "Karim Bouzid", kind: "HIIT", since: "2026-10-22" },
        { id: 4, name: "Nour Saadi", kind: "Postnatal Core", since: "2026-10-08" },
        { id: 5, name: "Meriem Aït Ahmed", kind: "HIIT", since: "2026-11-02" },
        { id: 6, name: "Yanis Haddad", kind: "Mobility", since: "2026-11-06" }
    ],

    // Booked sessions still to come (the client already paid, ELVA holds the money)
    coachSessions: [
        { id: 1, clientId: 1, title: "Full-Body Strength", date: "2026-11-08", time: "17:30", minutes: 60, price: 6000, isNew: false },
        { id: 2, clientId: 2, title: "Mobility & Flow", date: "2026-11-10", time: "08:00", minutes: 60, price: 5000, isNew: false },
        { id: 3, clientId: 3, title: "HIIT Fat Burn", date: "2026-11-12", time: "18:00", minutes: 45, price: 4000, isNew: false },
        { id: 4, clientId: 4, title: "Postnatal Core", date: "2026-11-13", time: "10:00", minutes: 60, price: 5000, isNew: false },
        { id: 5, clientId: 5, title: "HIIT Fat Burn", date: "2026-11-17", time: "09:00", minutes: 45, price: 4000, isNew: true },
        { id: 6, clientId: 6, title: "Mobility & Flow", date: "2026-11-21", time: "18:00", minutes: 60, price: 5000, isNew: true },
        { id: 7, clientId: 1, title: "Full-Body Strength", date: "2026-11-24", time: "17:30", minutes: 60, price: 6000, isNew: false }
    ],

    // Sessions that already happened.
    // status: "completed" (ELVA will pay the coach), "paid" (ELVA paid the coach), "cancelled" (client refunded)
    coachPastSessions: [
        { id: 101, clientId: 6, title: "Mobility & Flow", date: "2026-11-06", time: "18:00", minutes: 60, price: 5000, status: "completed", note: "held by ELVA" },
        { id: 107, clientId: 3, title: "HIIT Fat Burn", date: "2026-11-05", time: "18:00", minutes: 45, price: 4000, status: "completed", note: "held by ELVA" },
        { id: 102, clientId: 2, title: "Mobility & Flow", date: "2026-11-04", time: "08:00", minutes: 60, price: 5000, status: "paid", note: "sent Nov 7" },
        { id: 103, clientId: 1, title: "Full-Body Strength", date: "2026-11-03", time: "17:30", minutes: 60, price: 6000, status: "paid", note: "sent Nov 5" },
        { id: 105, clientId: 5, title: "HIIT Fat Burn", date: "2026-10-31", time: "09:00", minutes: 45, price: 4000, status: "cancelled", note: "client refunded" },
        { id: 106, clientId: 4, title: "Postnatal Core", date: "2026-10-29", time: "10:00", minutes: 60, price: 5000, status: "paid", note: "sent Oct 31" }
    ],

    // Finished sessions of each client (the "History together" list). status: "paid" or "completed"
    clientHistory: [
        { id: 1, clientId: 1, date: "2026-11-03", title: "Full-Body Strength", minutes: 60, price: 6000, status: "paid" },
        { id: 2, clientId: 1, date: "2026-10-27", title: "Full-Body Strength", minutes: 60, price: 6000, status: "paid" },
        { id: 3, clientId: 1, date: "2026-10-20", title: "Full-Body Strength", minutes: 60, price: 6000, status: "paid" },
        { id: 4, clientId: 1, date: "2026-10-13", title: "Full-Body Strength", minutes: 60, price: 6000, status: "paid" },
        { id: 5, clientId: 1, date: "2026-10-06", title: "Full-Body Strength", minutes: 60, price: 6000, status: "paid" },
        { id: 6, clientId: 1, date: "2026-09-29", title: "Full-Body Strength", minutes: 60, price: 6000, status: "paid" },
        { id: 7, clientId: 1, date: "2026-09-22", title: "Full-Body Strength", minutes: 60, price: 6000, status: "paid" },
        { id: 8, clientId: 1, date: "2026-09-15", title: "Full-Body Strength", minutes: 60, price: 6000, status: "paid" },
        { id: 9, clientId: 2, date: "2026-11-04", title: "Mobility & Flow", minutes: 60, price: 5000, status: "paid" },
        { id: 10, clientId: 2, date: "2026-10-28", title: "Mobility & Flow", minutes: 60, price: 5000, status: "paid" },
        { id: 11, clientId: 2, date: "2026-10-21", title: "Mobility & Flow", minutes: 60, price: 5000, status: "paid" },
        { id: 12, clientId: 2, date: "2026-10-14", title: "Mobility & Flow", minutes: 60, price: 5000, status: "paid" },
        { id: 13, clientId: 2, date: "2026-10-07", title: "Mobility & Flow", minutes: 60, price: 5000, status: "paid" },
        { id: 14, clientId: 3, date: "2026-11-05", title: "HIIT Fat Burn", minutes: 45, price: 4000, status: "completed" },
        { id: 15, clientId: 3, date: "2026-10-29", title: "HIIT Fat Burn", minutes: 45, price: 4000, status: "paid" },
        { id: 16, clientId: 3, date: "2026-10-22", title: "HIIT Fat Burn", minutes: 45, price: 4000, status: "paid" },
        { id: 17, clientId: 4, date: "2026-10-29", title: "Postnatal Core", minutes: 60, price: 5000, status: "paid" },
        { id: 18, clientId: 4, date: "2026-10-22", title: "Postnatal Core", minutes: 60, price: 5000, status: "paid" },
        { id: 19, clientId: 4, date: "2026-10-15", title: "Postnatal Core", minutes: 60, price: 5000, status: "paid" },
        { id: 20, clientId: 4, date: "2026-10-08", title: "Postnatal Core", minutes: 60, price: 5000, status: "paid" },
        { id: 21, clientId: 6, date: "2026-11-06", title: "Mobility & Flow", minutes: 60, price: 5000, status: "completed" }

    ],

    // The sessions the coach offers (clients book them from her profile).
    // schedule = the times she is available EVERY WEEK: day (mon..sun) -> list of start times
    coachOffers: [
        { id: 201, title: "Full-Body Strength Foundations", kind: "Strength", level: "All levels", minutes: 60, price: 6000, booked: 3, published: true,
          description: "Build a strong base with squats, presses and rows. Perfect if you are starting or coming back.",
          schedule: { mon: ["18:00", "19:30"], wed: ["18:00"], fri: ["17:00"] } },
        { id: 202, title: "HIIT Fat Burn 45", kind: "Cardio", level: "All levels", minutes: 45, price: 4000, booked: 2, published: true,
          description: "Short and intense cardio intervals to burn fat and raise your energy.",
          schedule: { tue: ["07:30"], thu: ["07:30"] } },
        { id: 203, title: "Mobility & Flow", kind: "Mobility", level: "Beginner", minutes: 60, price: 5000, booked: 2, published: true,
          description: "Slow mobility work to loosen your hips, back and shoulders.",
          schedule: { mon: ["08:00"], wed: ["08:00"], sat: ["10:00"] } },
        { id: 204, title: "Postnatal Core", kind: "Core", level: "Beginner", minutes: 60, price: 5000, booked: 1, published: true,
          description: "Safe, gentle core rebuilding after pregnancy, at your own pace.",
          schedule: { tue: ["10:00"], fri: ["10:00"] } },
        { id: 205, title: "Beginner Yoga Reset", kind: "Mobility", level: "Beginner", minutes: 60, price: 4500, booked: 0, published: false,
          description: "A calm yoga routine to reset your body and your mind.",
          schedule: { sun: ["09:00"] } }
    ],

    // ======================= SECTION 3 - CLIENT / BOOKING / PUBLIC PAGES =======================
    // (to be added by the teammate who builds those pages: coaches list, bookings...)


    //========================SECTION 4 - NUTRITION PAGE DATA ====================================
// var defaultGoals = { calories: 2200, protein: 140, carbs: 250, fats: 70 };

// var nutritionData = [
//     { date: "2026-10-28", intake: { calories: 1250, protein: 73,  carbs: 137, fats: 40 }, goals: { calories: 2000, protein: 130, carbs: 230, fats: 65 } },
//     { date: "2026-10-30", intake: { calories: 1100, protein: 60,  carbs: 120, fats: 36 }, goals: { calories: 2000, protein: 130, carbs: 230, fats: 65 } },
//     { date: "2026-11-06", intake: { calories: 2220, protein: 135, carbs: 237, fats: 73 }, goals: { calories: 2200, protein: 140, carbs: 250, fats: 70 } },
//     { date: "2026-11-07", intake: { calories: 1250, protein: 70,  carbs: 140, fats: 40 }, goals: { calories: 2200, protein: 140, carbs: 250, fats: 70 } },
//     { date: "2026-11-09", intake: { calories: 1860, protein: 112, carbs: 193, fats: 57 }, goals: { calories: 2200, protein: 140, carbs: 250, fats: 70 } },
//     { date: "2026-11-10", intake: { calories: 1660, protein: 100, carbs: 165, fats: 56 }, goals: { calories: 2200, protein: 140, carbs: 250, fats: 70 } },
//     { date: "2026-11-11", intake: { calories: 1840, protein: 113, carbs: 190, fats: 62 }, goals: { calories: 2200, protein: 140, carbs: 250, fats: 70 } },
//     { date: "2026-11-12", intake: { calories: 420,  protein: 24,  carbs: 48,  fats: 14 }, goals: { calories: 2200, protein: 140, carbs: 250, fats: 70 } }
// ];

// var bmiInfo = { height: 175, weight: 72 };
};