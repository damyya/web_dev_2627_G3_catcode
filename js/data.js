"use strict";
// ELVA | js/data.js  -  THE data file of the whole website (one file, one object).
// Rules of the lab: one object siteData; one key per list; each list is an array of objects;
// every object of a list has the same keys and an id; numbers are numbers (6000, not "6000").
// Formats: date = "YYYY-MM-DD", time = "HH:MM" (24h), price = in DA.
//
// TEAM RULE (to avoid Git conflic=ts): each member writes ONLY inside his own section below.
//   Section 1  accounts          -> login / sign-up owner
//   Section 2  coach pages       -> coach-... keys (Amina's part)
//   Section 3  client / booking  -> keys of the booking and public pages (to add by the teammate)
// Never create a second data file or a second siteData object. Explanations of each key: README.md.
const siteData = {

    // ======================= SECTION 1 - ACCOUNTS (login / sign-up owner) =======================
    // At least 3 accounts (lab, Task 2). role = "coach" or "client". Demo values only: a real site never
    // keeps passwords in JavaScript, the server checks them (PHP, later).
        accounts: [
        { id: 1, name: "Amina Khelifi", address: "12 rue Didouche, Algiers", email: "amina@example.dz", username: "amina", password: "Elva2026!", role: "coach", status: "approved", phone: "+213 555 12 34 56", goal: "", specialty: "Strength training" },
        { id: 2, name: "Sofiane Meziane", address: "5 avenue de l'ALN, Oran", email: "sofiane@example.dz", username: "sofiane", password: "Strong4ever", role: "client", status: "approved", phone: "", goal: "lose_weight", specialty: "" },
        { id: 3, name: "Lina Cherif", address: "8 rue Larbi Ben M'hidi, Constantine", email: "lina@example.dz", username: "lina", password: "Flow2026", role: "client", status: "approved", phone: "0772176228", goal: "lost_weight", specialty: "" }
    ],

    // ======================= SECTION 2 - COACH PAGES =======================

    // The coach who is logged in (one object in a list, like the other lists)
    coaches: [
        { id: 1, firstName: "Amina", lastName: "Belkacem", email: "amina@example.dz", phone: "+213 555 12 34 56",
          specialty: "Strength training", experienceYears: 8, languages: "Arabic, French, English",
          bio: "Certified strength and mobility coach with 8 years of experience. I build every session around your goal, your level and your week. Expect clear cues, steady progress and no judgment.",
          workLink: "https://instagram.com/amina.fit", reference: "",
          totalClients: 12, newClients: 3,

          // ---- DAMYA: keys added to this coach for the public coaching pages (Browse, Profile, Availability, Reviews, Booking) ----
          // ratingCounts = number of reviews with [5, 4, 3, 2, 1] stars. dayOff: 0 = Sunday ... 6 = Saturday
          name: "Amina Belkacem", initials: "AB", color: "", price: 5000,
          availability: "week", ratingCounts: [8, 3, 1, 0, 0], dayOff: 0, takenTimes: ["11:00", "17:00"],
          about: "Certified strength and mobility coach with 8 years of experience. I build every session around your goal, your level and your week. Expect clear cues, steady progress and no judgment.",
          tags: ["Strength", "Mobility", "HIIT"], years: 8, clients: 12,
          certifications: ["Certified Strength & Conditioning Coach", "Mobility and Flexibility Coaching", "Postnatal Core Training"],
          specialties: ["Strength Training", "Mobility", "HIIT", "Postnatal Core"],
          quote: "Clear cues, steady progress, no judgment." },

        // ---- DAMYA: coaches 2 to 9 (same keys as the added keys above) ----
        { id: 2, name: "Karim B.", initials: "KB", color: "blueAvatar", specialty: "Strength", price: 3000,
          availability: "today", ratingCounts: [70, 16, 1, 0, 0], dayOff: 5, takenTimes: ["09:30", "18:30"],
          bio: "Progressive strength plans for beginners and beyond.",
          about: "Strength coach who builds clear, progressive programmes. We start with good technique, then add weight step by step.",
          tags: ["Strength", "Technique", "Mobility"], languages: "French, Arabic", years: 6, clients: 220,
          certifications: ["Strength and Conditioning Certificate", "First Aid Certification"],
          specialties: ["Beginner Strength", "Powerlifting", "Mobility", "Home Training"],
          quote: "Small steps, repeated often, make you strong." },
        { id: 3, name: "Lina A.", initials: "LA", color: "orangeAvatar", specialty: "Pilates", price: 2800,
          availability: "week", ratingCounts: [64, 0, 0, 0, 0], dayOff: 2, takenTimes: ["08:00", "15:30"],
          bio: "Core-focused sessions with clear, careful guidance.",
          about: "Pilates instructor focused on posture, breathing and core control, with careful corrections in every session.",
          tags: ["Pilates", "Core", "Posture"], languages: "English, French", years: 4, clients: 180,
          certifications: ["Mat Pilates Instructor Certification", "Posture and Core Training"],
          specialties: ["Mat Pilates", "Core Strength", "Posture", "Breathing"],
          quote: "Control comes before speed." },
        { id: 4, name: "Yanis D.", initials: "YD", color: "blueAvatar", specialty: "Cardio", price: 2200,
          availability: "weekend", ratingCounts: [40, 12, 2, 0, 0], dayOff: 3, takenTimes: ["12:30", "19:30"],
          bio: "Energetic plans to build stamina and keep you moving.",
          about: "Cardio coach who mixes intervals and endurance work so that training stays fun and effective.",
          tags: ["Cardio", "Endurance", "HIIT"], languages: "French, Arabic", years: 3, clients: 140,
          certifications: ["Group Fitness Instructor", "HIIT Coaching Certificate"],
          specialties: ["HIIT", "Running", "Endurance", "Fat Loss"],
          quote: "Keep moving, even slowly." },
        { id: 5, name: "Amel H.", initials: "AH", color: "orangeAvatar", specialty: "Nutrition", price: 3500,
          availability: "today", ratingCounts: [51, 0, 0, 0, 0], dayOff: 0, takenTimes: ["08:00", "14:00"],
          bio: "Simple, realistic meal habits that support your training.",
          about: "Nutrition coach who helps you build simple meal habits that fit your daily life and your training.",
          tags: ["Nutrition", "Habits", "Wellness"], languages: "English, French, Arabic", years: 7, clients: 260,
          certifications: ["Sports Nutrition Certificate", "Nutrition Coaching Diploma"],
          specialties: ["Meal Planning", "Sports Nutrition", "Healthy Habits"],
          quote: "A good habit beats a perfect plan." },
        { id: 6, name: "Nour K.", initials: "NK", color: "", specialty: "Fitness", price: 2700,
          availability: "week", ratingCounts: [58, 12, 1, 0, 0], dayOff: 4, takenTimes: ["11:00", "12:30"],
          bio: "All-round coaching shaped around your goals and schedule.",
          about: "Fitness coach offering all-round training shaped around your goals, your level and your schedule.",
          tags: ["Fitness", "Strength", "Cardio"], languages: "English, Arabic", years: 4, clients: 190,
          certifications: ["Personal Trainer Certification", "First Aid Certification"],
          specialties: ["Full Body", "Home Training", "Weight Management"],
          quote: "Train for the life you want." },
        { id: 7, name: "Rania T.", initials: "RT", color: "blueAvatar", specialty: "Yoga", price: 2400,
          availability: "weekend", ratingCounts: [22, 16, 2, 0, 0], dayOff: 1, takenTimes: ["09:30", "17:00"],
          bio: "Relaxing flows to release tension after a busy week.",
          about: "Yoga coach who offers slow, relaxing sessions to release tension and sleep better.",
          tags: ["Yoga", "Relaxation", "Breathing"], languages: "French, Arabic", years: 3, clients: 90,
          certifications: ["200h Yoga Teacher Training"],
          specialties: ["Yin Yoga", "Breathing", "Relaxation"],
          quote: "Rest is part of the practice." },
        { id: 8, name: "Mehdi L.", initials: "ML", color: "orangeAvatar", specialty: "Strength", price: 2000,
          availability: "today", ratingCounts: [8, 10, 8, 2, 0], dayOff: 2, takenTimes: ["14:00", "18:30"],
          bio: "Straightforward weight training for busy students.",
          about: "Strength coach with short, efficient programmes designed for students.",
          tags: ["Strength", "Beginners"], languages: "Arabic", years: 2, clients: 45,
          certifications: ["Gym Instructor Certificate"],
          specialties: ["Beginner Strength", "Short Workouts"],
          quote: "Show up first. The rest follows." },
        { id: 9, name: "Ines Z.", initials: "IZ", color: "", specialty: "Pilates", price: 2600,
          availability: "later", ratingCounts: [18, 10, 1, 0, 0], dayOff: 6, takenTimes: ["12:30", "19:30"],
          bio: "Low-impact Pilates to move comfortably again.",
          about: "Pilates coach specialised in gentle, low-impact sessions for all levels.",
          tags: ["Pilates", "Mobility"], languages: "English, French", years: 5, clients: 120,
          certifications: ["Mat Pilates Instructor Certification"],
          specialties: ["Gentle Pilates", "Mobility", "Posture"],
          quote: "Move well, then move more." }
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

    // ---- DAMYA: coaching pages (Coaching home, Browse coaches, Profile, Availability, Reviews, Booking, Payment) ----
    // The coaches themselves are in the "coaches" list of Section 2 (same list, one coach = one object).

    // Category chips of the coaching home + the Category filter. A coach's "specialty" must start with one of these names.
    categories: [
        { id: 1, name: "Fitness" },
        { id: 2, name: "Yoga" },
        { id: 3, name: "Pilates" },
        { id: 4, name: "Strength" },
        { id: 5, name: "Cardio" },
        { id: 6, name: "Nutrition" }
    ],

    // The start times a client can book (one session = 60 minutes, see SESSION_MINUTES in common.js)
    timeSlots: [
        { id: 1, time: "08:00", period: "morning" },
        { id: 2, time: "09:30", period: "morning" },
        { id: 3, time: "11:00", period: "morning" },
        { id: 4, time: "12:30", period: "afternoon" },
        { id: 5, time: "14:00", period: "afternoon" },
        { id: 6, time: "15:30", period: "afternoon" },
        { id: 7, time: "17:00", period: "evening" },
        { id: 8, time: "18:30", period: "evening" },
        { id: 9, time: "19:30", period: "evening" }
    ],

    // Written reviews of the coaches (coachId = id in "coaches"). rating = 1 to 5
        // Home page: the 3 sample reviews of the site (NOT the reviews of a coach: those are in "reviews")
    testimonials: [
        { id: 1, quote: "Sample review. Replace with something an athlete really said.", author: "Athlete name", role: "Member", initials: "A", style: "" },
        { id: 2, quote: "Sample review from a coach about clients and calendar.", author: "Coach name", role: "Coach", initials: "C", style: "review--tint" },
        { id: 3, quote: "Sample review. Short, honest and a little specific.", author: "Athlete name", role: "Member", initials: "A", style: "" }
    ],
    reviews: [
        { id: 1, coachId: 1, name: "Maya R.", date: "12 October 2026", rating: 5, tag: "Strength Training", text: "Amina makes every session clear and well paced. I feel stronger after only a few weeks." },
        { id: 2, coachId: 1, name: "Nadia K.", date: "11 October 2026", rating: 5, tag: "Mobility", text: "Clear cues, gentle corrections and a lovely atmosphere. My back and shoulders feel so much looser." },
        { id: 3, coachId: 1, name: "Yasmine S.", date: "14 October 2026", rating: 5, tag: "Postnatal Core", text: "Safe and gentle core work after pregnancy. She adapted every exercise to how I felt that day." },
        { id: 4, coachId: 1, name: "Omar T.", date: "9 October 2026", rating: 5, tag: "Strength Training", text: "I was a complete beginner and never felt lost. Amina explains every movement with patience." },
        { id: 5, coachId: 1, name: "Lina M.", date: "8 October 2026", rating: 5, tag: "Mobility", text: "Very professional and kind. The sessions are well paced and easy to follow online." },
        { id: 6, coachId: 1, name: "Karim D.", date: "7 October 2026", rating: 4, tag: "HIIT", text: "Great energy and good explanations. I would have liked a little more time for one-on-one feedback." },
        { id: 7, coachId: 1, name: "Samia B.", date: "5 October 2026", rating: 4, tag: "Strength Training", text: "Well planned sessions. The sound was not always perfect, but the guidance was." },
        { id: 8, coachId: 1, name: "Adel F.", date: "2 October 2026", rating: 3, tag: "Mobility", text: "Nice session, although the pace was a bit slow for me." },
        { id: 9, coachId: 1, name: "Hana L.", date: "28 September 2026", rating: 5, tag: "HIIT", text: "I feel stronger and more energetic after every class." },
        { id: 10, coachId: 2, name: "Walid S.", date: "10 October 2026", rating: 5, tag: "Technique", text: "Karim fixed my squat technique in two sessions." },
        { id: 11, coachId: 2, name: "Meriem A.", date: "3 October 2026", rating: 4, tag: "Beginner Strength", text: "A clear plan that is easy to follow." },
        { id: 12, coachId: 3, name: "Sofia R.", date: "9 October 2026", rating: 5, tag: "Posture", text: "My posture has really improved." },
        { id: 13, coachId: 4, name: "Amine K.", date: "6 October 2026", rating: 5, tag: "HIIT", text: "Intense and fun. The time flies." },
        { id: 14, coachId: 4, name: "Sara M.", date: "1 October 2026", rating: 4, tag: "Running", text: "Helpful advice to prepare my first run." },
        { id: 15, coachId: 5, name: "Rym H.", date: "8 October 2026", rating: 5, tag: "Meal Planning", text: "Realistic advice, with no strict diet." },
        { id: 16, coachId: 6, name: "Yacine B.", date: "4 October 2026", rating: 5, tag: "Full Body", text: "Nour adapts every session to my schedule." },
        { id: 17, coachId: 7, name: "Lydia N.", date: "7 October 2026", rating: 4, tag: "Relaxation", text: "Very relaxing after a long week." },
        { id: 18, coachId: 8, name: "Anis T.", date: "2 October 2026", rating: 3, tag: "Short Workouts", text: "Useful workouts, but sessions sometimes start late." },
        { id: 19, coachId: 9, name: "Kenza O.", date: "30 September 2026", rating: 5, tag: "Mobility", text: "Gentle and effective." }
    ],

     
clientDashboards: [
    {
        id: 1,
        accountId: 2,
        goal: "Lose weight",
        level: "Beginner",
        workoutsGoal: 4,
        calories: 1640,
        protein: 96,
        height: 163,
        weight: 55,
        targetWeight: null,

        upcomingSession: {
            coachName: "Yacine Benali",
            date: "Tomorrow",
            time: "18:30",
            duration: 60
        },

        weeklyActivity: [
            { day: "Tu", workouts: 0 },
            { day: "We", workouts: 1 },
            { day: "Th", workouts: 1 },
            { day: "Fr", workouts: 1 },
            { day: "Sa", workouts: 0 },
            { day: "Su", workouts: 0 },
            { day: "Mo", workouts: 0 }
        ],

        weeklyProgram: [
            { day: "Sun", exercises: [] },
            { day: "Mon", exercises: ["Jumping jacks", "High knees", "Bodyweight squats"] },
            { day: "Tue", exercises: [] },
            { day: "Wed", exercises: ["Bodyweight squats", "Reverse lunges", "Forearm plank"] },
            { day: "Thu", exercises: [] },
            { day: "Fri", exercises: ["Forearm plank", "Jumping jacks", "High knees"] },
            { day: "Sat", exercises: [] }
        ]
    },

    {
        id: 2,
        accountId: 3,
        goal: "Build strength and consistency",
        level: "Beginner",
        workoutsGoal: 4,
        calories: 1520,
        protein: 75,
        height: 165,
        weight: 60,
        targetWeight: null,

        upcomingSession: {
            coachName: "Amina Khelifi",
            date: "Tomorrow",
            time: "18:30",
            duration: 60
        },

        weeklyActivity: [
            { day: "Tu", workouts: 0 },
            { day: "We", workouts: 1 },
            { day: "Th", workouts: 1 },
            { day: "Fr", workouts: 1 },
            { day: "Sa", workouts: 0 },
            { day: "Su", workouts: 0 },
            { day: "Mo", workouts: 0 }
        ],

        weeklyProgram: [
            { day: "Sun", exercises: [] },
            { day: "Mon", exercises: ["Jumping jacks", "Bodyweight squats", "Forearm plank"] },
            { day: "Tue", exercises: [] },
            { day: "Wed", exercises: ["Reverse lunges", "Glute bridges", "Dead bug"] },
            { day: "Thu", exercises: [] },
            { day: "Fri", exercises: ["High knees", "Bodyweight squats", "Forearm plank"] },
            { day: "Sat", exercises: [] }
        ]
    },
        {
    id: 3,
    accountId: 4,

    goal: "Build strength and consistency",
    level: "Beginner",

    workoutsGoal: 4,
    calories: 1800,
    protein: 90,
    height: 165,
    weight: 60,
    targetWeight: null,

    upcomingSession: {
        coachName: "Amina Belkacem",
        date: "Tomorrow",
        time: "18:30",
        duration: 60
    },

    weeklyActivity: [
        { day: "Tu", workouts: 0 },
        { day: "We", workouts: 1 },
        { day: "Th", workouts: 1 },
        { day: "Fr", workouts: 1 },
        { day: "Sa", workouts: 0 },
        { day: "Su", workouts: 0 },
        { day: "Mo", workouts: 0 }
    ],

    weeklyProgram: [
        { day: "Sun", exercises: [] },
        { day: "Mon", exercises: ["Bodyweight squats", "Glute bridges"] },
        { day: "Tue", exercises: [] },
        { day: "Wed", exercises: ["Reverse lunges", "Dead bug"] },
        { day: "Thu", exercises: [] },
        { day: "Fri", exercises: ["Jumping jacks", "Forearm plank"] },
        { day: "Sat", exercises: [] }
    ]
}
],

     clientCoachPages: [
        {
            id: 1,
            accountId: 2,                       // Sofiane (same id as in accounts)
            coach: {
                name: "Amina Khelifi",
                specialty: "Strength & Mobility Coach",
                rating: 4.9,
                reviews: 128,
                verified: true,
                experienceYears: 6,
                clients: 120,
                since: 2020,
                bio: "I help beginners build strength safely, with clear plans and steady progress.",
                certs: ["NASM-CPT", "Mobility Specialist"],
                languages: "Arabic Γö¼Γòû French Γö¼Γòû English"
            },
            trainingPlan: {
                week: 3,
                totalWeeks: 8,
                text: "Foundation phase: learn the movements and build a routine.",
                days: [
                    { day: "Mon", title: "Full-Body Strength", details: "Squats, presses, rows" },
                    { day: "Wed", title: "Mobility & Flow",    details: "Hips, back and shoulders" },
                    { day: "Fri", title: "HIIT Fat Burn",      details: "4 rounds, 45 seconds on" }
                ]
            },
            note: {
                opening: "Great work this week",
                text: "Keep your form clean and add a little weight on squats next session.",
                date: "Nov 24"
            },
            goals: [
                { title: "Train 4 times a week",  detail: "3 of 4 done this week", done: false },
                { title: "Learn the basic squat", detail: "Completed in week 2",   done: true  }
            ]
        },
        {
    id: 2,
    accountId: 3, // Lina Cherif

    coach: {
        name: "Amina Belkacem",
        specialty: "Strength & Mobility Coach",
        rating: 4.9,
        reviews: 128,
        verified: true,
        experienceYears: 8,
        clients: 120,
        since: 2020,
        bio: "I help beginners build strength safely, with clear plans and steady progress.",
        certs: ["Strength & Conditioning", "Mobility Specialist"],
        languages: "Arabic, French, English"
    },

    trainingPlan: {
        week: 1,
        totalWeeks: 8,
        text: "Build strength and consistency with a progressive training plan.",
        days: [
            { day: "Mon", title: "Full-Body Strength", details: "Squats and bodyweight exercises" },
            { day: "Wed", title: "Mobility & Flow", details: "Mobility and controlled movements" },
            { day: "Fri", title: "Strength Basics", details: "Basic strength exercises" }
        ]
    },

    note: {
        opening: "Welcome Lina!",
        text: "Focus on consistency and learn each movement with good technique.",
        date: "Dec 1"
    },

    goals: [
        { title: "Build a weekly routine", detail: "Complete your planned sessions", done: false },
        { title: "Improve exercise technique", detail: "Practice the basic movements", done: false }
    ]
},
        {
    id: 2,
    accountId: 4,

    coach: {
        name: "Amina Belkacem",
        specialty: "Strength & Mobility Coach",
        rating: 4.9,
        reviews: 128,
        verified: true,
        experienceYears: 8,
        clients: 120,
        since: 2020,
        bio: "I help beginners build strength safely, with clear plans and steady progress.",
        certs: ["Strength & Conditioning", "Mobility Specialist"],
        languages: "Arabic, French, English"
    },

    trainingPlan: {
        week: 1,
        totalWeeks: 8,
        text: "Foundation phase: learn the movements and build a routine.",
        days: [
            { day: "Mon", title: "Full-Body Strength", details: "Squats, presses and rows" },
            { day: "Wed", title: "Mobility & Flow", details: "Hips, back and shoulders" },
            { day: "Fri", title: "Strength Basics", details: "Controlled exercises" }
        ]
    },

    note: {
        opening: "Welcome to your training plan",
        text: "Focus on learning each movement and keeping a comfortable pace.",
        date: "Dec 1"
    },

    goals: [
        { title: "Build a weekly routine", detail: "Complete your planned sessions", done: false },
        { title: "Learn the basic movements", detail: "Work on technique", done: false }
    ]
}
    ],

    // Nutrition goals and today's intake of each client
    clientNutrition: [
    {
        id: 1,
        accountId: 2,
        calorieGoal: 2000,
        proteinGoal: 120,
        today: { calories: 1640, protein: 96 }
    },
    {
        id: 2,
        accountId: 3, // Lina Cherif
        calorieGoal: 2100,
        proteinGoal: 110,
        today: { calories: 1520, protein: 75 }
    }
],

    // Sessions of each client (status: upcoming | completed | cancelled)
    clientSessions: [
        { id: 1, accountId: 2, title: "Full-Body Strength", date: "2026-11-28", time: "17:30", duration: 60, status: "upcoming",  confirmed: true  },
        { id: 2, accountId: 2, title: "Mobility & Flow",    date: "2026-12-01", time: "08:00", duration: 60, status: "upcoming",  confirmed: false },
        { id: 3, accountId: 2, title: "HIIT Fat Burn",      date: "2026-11-20", time: "18:00", duration: 45, status: "completed", confirmed: true  }
    ],
        // Notifications of each client
    // type: "coaching" | "workouts" | "nutrition"
    // date: "YYYY-MM-DD" (the page groups them into Today / Yesterday)
    clientNotifications: [
    { id: 1, accountId: 2, type: "coaching",  title: "New note from your coach",    text: "Amina left you a note about your squat form.",   daysAgo: 0, time: "09:15", unread: true  },
    { id: 2, accountId: 2, type: "workouts",  title: "Workout completed",           text: "You finished Full-Body Strength. Great job!",     daysAgo: 0, time: "08:00", unread: true  },
    { id: 3, accountId: 2, type: "nutrition", title: "Protein goal almost reached", text: "You ate 96 g of your 120 g protein goal today.", daysAgo: 0, time: "07:30", unread: false },
    { id: 4, accountId: 2, type: "coaching",  title: "Session confirmed",           text: "Your session on Nov 28 at 17:30 is confirmed.",   daysAgo: 1, time: "18:40", unread: false },
    { id: 5, accountId: 2, type: "workouts",  title: "Weekly goal: 3 of 4",         text: "One more workout to reach your weekly goal.",     daysAgo: 1, time: "12:10", unread: false },
    { id: 6, accountId: 2, type: "nutrition", title: "Meal logged",                 text: "Lunch added: 640 kcal.",                          daysAgo: 1, time: "13:05", unread: false }
],

};

    //======================== NUTRITION PAGE DATA ====================================
var defaultGoals = { calories: 2200, protein: 140, carbs: 250, fats: 70 };

var nutritionData = [
    { date: "2026-10-28", intake: { calories: 1250, protein: 73,  carbs: 137, fats: 40 }, goals: { calories: 2000, protein: 130, carbs: 230, fats: 65 } },
    { date: "2026-10-30", intake: { calories: 1100, protein: 60,  carbs: 120, fats: 36 }, goals: { calories: 2000, protein: 130, carbs: 230, fats: 65 } },
    { date: "2026-11-06", intake: { calories: 2220, protein: 135, carbs: 237, fats: 73 }, goals: { calories: 2200, protein: 140, carbs: 250, fats: 70 } },
    { date: "2026-11-07", intake: { calories: 1250, protein: 70,  carbs: 140, fats: 40 }, goals: { calories: 2200, protein: 140, carbs: 250, fats: 70 } },
    { date: "2026-11-09", intake: { calories: 1860, protein: 112, carbs: 193, fats: 57 }, goals: { calories: 2200, protein: 140, carbs: 250, fats: 70 } },
    { date: "2026-11-10", intake: { calories: 1660, protein: 100, carbs: 165, fats: 56 }, goals: { calories: 2200, protein: 140, carbs: 250, fats: 70 } },
    { date: "2026-11-11", intake: { calories: 1840, protein: 113, carbs: 190, fats: 62 }, goals: { calories: 2200, protein: 140, carbs: 250, fats: 70 } },
    { date: "2026-11-12", intake: { calories: 420,  protein: 24,  carbs: 48,  fats: 14 }, goals: { calories: 2200, protein: 140, carbs: 250, fats: 70 } }
];

var bmiInfo = { height: 175, weight: 72 };

//========================ADMIN SECTION DATA ====================================
// settings page
var platformSettings = {
    adminEmail: "admin@elva.com",
    supportEmail: "support@elva.com",
    acceptNewCoaches: true,
    notifyUrgentReports: true
};

// new registrations of the last 7 days (value = height of the bar in %)
var registrations = [
    { day: "Mon", value: 40 },
    { day: "Tue", value: 55 },
    { day: "Wed", value: 48 },
    { day: "Thu", value: 72 },
    { day: "Fri", value: 64 },
    { day: "Sat", value: 95 },
    { day: "Sun", value: 80 }
];

var recentActivity = [
    { initials: "SM", text: "Sara M. registered", tag: "", tagColor: "", link: "" },
    { initials: "YH", text: "Coach application from Yacine H.", tag: "Pending", tagColor: "tag-wait", link: "Admin_Applications.html" },
    { initials: "!", text: "Report filed: harassment", tag: "Urgent", tagColor: "tag-bad", link: "Admin_Reports.html" },
    { initials: "NF", text: "Coach Nadia F. was verified", tag: "", tagColor: "", link: "" }
];

// users
var users = [
    { id: 1, name: "Sofiane Meziane", email: "sofiane@mail.com", role: "Client", joined: "Sep 14", isNew: false, status: "active" },
    { id: 2, name: "Lina Cherif", email: "lina@mail.com", role: "Client", joined: "Oct 2", isNew: false, status: "active" },
    { id: 3, name: "Rayan Omari", email: "rayan@mail.com", role: "Client", joined: "Nov 3", isNew: false, status: "suspended" },
    { id: 4, name: "Sara Mansour", email: "sara@mail.com", role: "Client", joined: "Nov 2", isNew: false, status: "active" },
    { id: 5, name: "Amine Hadj", email: "amine@mail.com", role: "Client", joined: "Sep 3", isNew: false, status: "active" },
    { id: 6, name: "Meriem Bouzid", email: "meriem@mail.com", role: "Client", joined: "Oct 18", isNew: false, status: "active" },
    { id: 7, name: "Anis Kaddour", email: "anis@mail.com", role: "Client", joined: "Oct 25", isNew: false, status: "active" },
    { id: 8, name: "Yasmine Rahal", email: "yasmine@mail.com", role: "Client", joined: "Nov 5", isNew: false, status: "active" },
    { id: 9, name: "Walid Gharbi", email: "walid@mail.com", role: "Client", joined: "Aug 21", isNew: false, status: "suspended" },
    { id: 10, name: "Ines Lakhdar", email: "ines@mail.com", role: "Client", joined: "Nov 8", isNew: true, status: "active" },
    { id: 11, name: "Karima Ziani", email: "karima@mail.com", role: "Client", joined: "Nov 9", isNew: true, status: "active" },
    { id: 12, name: "Bilal Aouadi", email: "bilal@mail.com", role: "Client", joined: "Nov 10", isNew: true, status: "active" },
    { id: 13, name: "Hadjer Slimani", email: "hadjer@mail.com", role: "Client", joined: "Nov 11", isNew: true, status: "active" },
    { id: 14, name: "Mourad Belhadj", email: "mourad@mail.com", role: "Client", joined: "Jul 30", isNew: false, status: "suspended" },
    { id: 15, name: "Rania Khelil", email: "rania@mail.com", role: "Client", joined: "Oct 11", isNew: false, status: "active" },
    { id: 16, name: "Zakaria Mebarki", email: "zakaria@mail.com", role: "Client", joined: "Sep 27", isNew: false, status: "active" },
    { id: 17, name: "Nesrine Dahmani", email: "nesrine@mail.com", role: "Client", joined: "Oct 29", isNew: false, status: "active" },
    { id: 18, name: "Adel Chaoui", email: "adel@mail.com", role: "Client", joined: "Sep 9", isNew: false, status: "active" }
];

// coaches
var coaches = [
    { id: 1, name: "Amina Belkacem", specialty: "Strength", email: "amina@mail.com", years: 6, status: "active" },
    { id: 2, name: "Karim Boudiaf", specialty: "Mobility", email: "karim@mail.com", years: 4, status: "active" },
    { id: 3, name: "Nadia Ferhat", specialty: "Weight loss", email: "nadia@mail.com", years: 5, status: "active" },
    { id: 4, name: "Samir Bensalem", specialty: "Cardio", email: "samir@mail.com", years: 3, status: "revoked" },
    { id: 5, name: "Hocine Rezig", specialty: "Yoga", email: "hocine@mail.com", years: 8, status: "active" },
    { id: 6, name: "Dalila Mekki", specialty: "Nutrition", email: "dalila@mail.com", years: 7, status: "active" },
    { id: 7, name: "Tarek Saidi", specialty: "Strength", email: "tarek@mail.com", years: 2, status: "active" },
    { id: 8, name: "Souad Hamidi", specialty: "Pilates", email: "souad@mail.com", years: 5, status: "active" },
    { id: 9, name: "Hanane Toumi", specialty: "Yoga", email: "hanane@mail.com", years: 6, status: "active" },
    { id: 10, name: "Farid Hamdi", specialty: "Boxing", email: "farid@mail.com", years: 9, status: "revoked" }
];

// applications
var applications = [
    { id: 1, name: "Yacine Haddad", specialty: "Mobility", years: 4, certification: "NASM-CPT", email: "yacine@example.com", document: "NASM-CPT.pdf", status: "pending", reason: "" },
    { id: 2, name: "Lydia Saadi", specialty: "Weight loss", years: 3, certification: "ACE-CPT", email: "lydia@example.com", document: "ACE-CPT.pdf", status: "pending", reason: "" },
    { id: 3, name: "Mehdi Rahmani", specialty: "Nutrition", years: 5, certification: "ISSN-SNS", email: "mehdi@example.com", document: "ISSN-SNS.pdf", status: "pending", reason: "" },
    { id: 4, name: "Nadia Ferhat", specialty: "Weight loss", years: 5, certification: "NASM-CPT", email: "nadia@mail.com", document: "NASM-CPT.pdf", status: "approved", reason: "" },
    { id: 5, name: "Hanane Toumi", specialty: "Yoga", years: 6, certification: "RYT-200", email: "hanane@mail.com", document: "RYT-200.pdf", status: "approved", reason: "" },
    { id: 6, name: "Omar Kaci", specialty: "Strength", years: 1, certification: "None", email: "omar@example.com", document: "none", status: "rejected", reason: "Certificate missing" },
    { id: 7, name: "Ikram Larbi", specialty: "Pilates", years: 2, certification: "PMA-CPT", email: "ikram@example.com", document: "PMA-CPT.pdf", status: "rejected", reason: "Document is not readable" }
];

// reports
var reports = [
    { id: 1, reporter: "Sara M.", target: "User @fit_dz", category: "Harassment", date: "02 Nov", priority: "urgent", status: "pending", text: "User sends repeated unwanted messages after being blocked." },
    { id: 2, reporter: "Yacine B.", target: "Coach Karim", category: "Misleading info", date: "01 Nov", priority: "high", status: "review", text: "Coach profile claims a certification that is not listed." },
    { id: 3, reporter: "Lina K.", target: "Coach Tarek", category: "Late arrival", date: "29 Oct", priority: "low", status: "resolved", text: "Coach arrived 20 minutes late to the session." },
    { id: 4, reporter: "Amine H.", target: "Comment 882", category: "Spam", date: "27 Oct", priority: "low", status: "dismissed", text: "Promotional link in a comment." },
    { id: 5, reporter: "Meriem B.", target: "Coach Souad", category: "No-show", date: "26 Oct", priority: "high", status: "resolved", text: "Coach did not come to the booked session." },
    { id: 6, reporter: "Anis K.", target: "User @gym_king", category: "Fake profile", date: "24 Oct", priority: "low", status: "dismissed", text: "Profile uses someone else's photos." },
    { id: 7, reporter: "Rania K.", target: "User @mass_man", category: "Harassment", date: "03 Nov", priority: "urgent", status: "pending", text: "Sends insulting private messages to other members." },
    { id: 8, reporter: "Zakaria M.", target: "Coach Hocine", category: "Billing", date: "30 Oct", priority: "high", status: "pending", text: "Was charged twice for the same session." }
];