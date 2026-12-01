
"use strict";

// ELVA | Display logged-in user's initials

function displayUserInitials() {

    // Support both possible navbar avatar selectors
    const avatar = document.querySelector("#user-avatar, .nav-avatar");

    if (!avatar) {
        console.warn("ELVA: Navbar avatar element not found.");
        return;
    }

    // Make sure the account helper is available
    if (typeof getCurrentUser !== "function") {
        console.error("ELVA: getCurrentUser() is not loaded. Check script order.");
        return;
    }

    const currentUser = getCurrentUser();

    if (!currentUser || !currentUser.name) {
        avatar.textContent = "?";
        return;
    }

    // Generate initials from the user's full name
    const initials = currentUser.name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part.charAt(0).toUpperCase())
        .join("");

    avatar.textContent = initials || "?";

    avatar.setAttribute("aria-label", currentUser.name);
    avatar.setAttribute("title", currentUser.name);
}

// Works whether the DOM is still loading or already ready
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", displayUserInitials, { once: true });
} else {
    displayUserInitials();
}


// On attend que tout soit fini (les autres scripts ont déjà écrit)
window.addEventListener("load", displayUserInitials);