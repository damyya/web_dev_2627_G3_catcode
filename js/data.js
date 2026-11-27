"use strict";

/*
 * ELVA shared data file.
 * This is a front-end Lab 6 demonstration only. Never publish real passwords,
 * identity documents, or private user data in a client-side JavaScript file.
 */
const siteData = {
  accounts: [
    {
      id: 1,
      name: "Amira Benali",
      address: "Algiers, Algeria",
      email: "amira@example.com",
      username: "amira",
      password: "ElvaDemo1",
      role: "athlete",
      status: "approved",
      phone: "+213 555 000 001",
      goal: "stay_fit"
    },
    {
      id: 2,
      name: "Yacine Haddad",
      address: "Blida, Algeria",
      email: "yacine@example.com",
      username: "yacine",
      password: "ElvaDemo2",
      role: "athlete",
      status: "approved",
      phone: "+213 555 000 002",
      goal: "endurance"
    },
    {
      id: 3,
      name: "Coach Nadia",
      address: "Algiers, Algeria",
      email: "nadia@example.com",
      username: "nadia",
      password: "CoachDemo1",
      role: "coach",
      status: "approved",
      phone: "+213 555 000 003",
      specialty: "Strength training"
    }
  ],

  services: [
    { id: 1, number: "01", name: "Workouts", description: "Animated exercises with a timer, points and a daily streak." },
    { id: 2, number: "02", name: "Certified coaches", description: "Compare certificates and experience, then pick your coach." },
    { id: 3, number: "03", name: "Video calls", description: "Private sessions with your coach inside the site." },
    { id: 4, number: "04", name: "Food and water", description: "Log meals, count calories and fill the glass." },
    { id: 5, number: "05", name: "Booking", description: "Choose a coach, explore available times and book a session." }
  ],

  coachChecks: [
    { id: 1, name: "A coaching certificate", description: "We open it and read it." },
    { id: 2, name: "National ID", description: "Used only to match the name." },
    { id: 3, name: "A short intro video", description: "30 to 60 seconds." },
    { id: 4, name: "A link to their work", description: "Instagram, a gym page, a profile." }
  ],

  reviews: [
    { id: 1, quote: "Sample review. Replace with something an athlete really said.", author: "Athlete name", role: "Member", initials: "A", style: "" },
    { id: 2, quote: "Sample review from a coach about clients and calendar.", author: "Coach name", role: "Coach", initials: "C", style: "review--tint" },
    { id: 3, quote: "Sample review. Short, honest and a little specific.", author: "Athlete name", role: "Member", initials: "A", style: "" }
  ],

  coachApplications: [],
  ratings: [],
  reports: []
};
