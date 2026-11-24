
"use strict";

const siteData = {

    // USER ACCOUNTS
    accounts: [
        {
            id: 1,
            name: "Nour Haddad",
            address: "Algiers",
            email: "nour@example.dz",
            username: "nour",
            password: "Nour2026!"
        },
        {
            id: 2,
            name: "Sami Belkacem",
            address: "Oran",
            email: "sami@example.dz",
            username: "sami",
            password: "Sami2026!"
        },
        {
            id: 3,
            name: "Lina Amrani",
            address: "Tizi Ouzou",
            email: "lina@example.dz",
            username: "lina",
            password: "Lina2026!"
        }
    ],

    // COACHES
    coaches: [
        {
            id: 1,
            name: "Sarah Benali",
            specialty: "Fitness",
            rating: 4.8,
            reviewsCount: 124,
            experience: 5,
            clients: 300,
            price: 2500,
            available: true,
            bio: "Certified fitness coach helping people build healthy habits.",
            initials: "SB"
        },
        {
            id: 2,
            name: "Yasmine Karim",
            specialty: "Yoga",
            rating: 4.9,
            reviewsCount: 98,
            experience: 7,
            clients: 250,
            price: 2000,
            available: true,
            bio: "Yoga instructor focused on flexibility and balance.",
            initials: "YK"
        },
        {
            id: 3,
            name: "Adam Haddad",
            specialty: "Strength",
            rating: 4.7,
            reviewsCount: 86,
            experience: 6,
            clients: 180,
            price: 3000,
            available: false,
            bio: "Strength coach helping clients improve their performance.",
            initials: "AH"
        },
        {
            id: 4,
            name: "Maya Karim",
            specialty: "Pilates",
            rating: 4.9,
            reviewsCount: 76,
            experience: 4,
            clients: 150,
            price: 2200,
            available: true,
            bio: "Pilates coach focused on mobility and posture.",
            initials: "MK"
        },
        {
            id: 5,
            name: "Adam Rahmani",
            specialty: "Cardio",
            rating: 4.6,
            reviewsCount: 65,
            experience: 3,
            clients: 120,
            price: 1800,
            available: true,
            bio: "Cardio coach helping clients improve endurance.",
            initials: "AR"
        }
    ],

    // COACHING CATEGORIES
    categories: [
        { id: 1, name: "Fitness" },
        { id: 2, name: "Yoga" },
        { id: 3, name: "Pilates" },
        { id: 4, name: "Strength" },
        { id: 5, name: "Cardio" },
        { id: 6, name: "Nutrition" }
    ],

    // BOOKING AVAILABILITY
    availability: [
        {
            id: 1,
            coachId: 1,
            date: "2026-11-25",
            time: "10:00",
            available: true
        },
        {
            id: 2,
            coachId: 1,
            date: "2026-11-25",
            time: "14:00",
            available: true
        },
        {
            id: 3,
            coachId: 1,
            date: "2026-11-26",
            time: "16:00",
            available: false
        },
        {
            id: 4,
            coachId: 2,
            date: "2026-11-26",
            time: "11:00",
            available: true
        }
    ],

    // REVIEWS
    reviews: [
        {
            id: 1,
            coachId: 1,
            username: "Nour",
            rating: 5,
            comment: "Amazing coaching experience!",
            date: "2026-11-10"
        },
        {
            id: 2,
            coachId: 1,
            username: "Lina",
            rating: 4,
            comment: "Very professional and motivating.",
            date: "2026-11-12"
        },
        {
            id: 3,
            coachId: 2,
            username: "Sami",
            rating: 5,
            comment: "Great yoga sessions.",
            date: "2026-11-15"
        }
    ]
};
