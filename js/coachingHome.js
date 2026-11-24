
"use strict";

// Select all category links
const categoryLinks = document.querySelectorAll(".categoryChip");

// Fill categories using siteData
siteData.categories.forEach(function(category, index) {

    const link = categoryLinks[index];

    if (link) {

        link.querySelector(".categoryName").textContent = category.name;

        link.dataset.id = category.id;

    }

});
