// ELVA | main.js  (loaded by every page)

// 1. Mark the navbar link of the current page as "active".
//    It compares the file name of the page with the file name in each link.
const currentFile = location.pathname.split("/").pop() || "index.html";

document.querySelectorAll(".site-nav .nav-link").forEach(function (link) {
    const linkFile = link.getAttribute("href").split("/").pop();
    if (linkFile === currentFile) {
        link.classList.add("active");
    }
});

// 2. Put the current year in the footer (<span id="year"></span>).
const yearSpan = document.getElementById("year");
if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
}
