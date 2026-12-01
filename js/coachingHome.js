"use strict";

// Coaching home: the category chips come from the data.
// Each chip opens the browse page already filtered.

const categoryList = document.querySelector("#category-list");

function createChip(category) {
    const link = makeElement("a", "categoryChip", category.name);
    link.href = `UserBrowseCoaches.html?category=${encodeURIComponent(category.name)}`;
    return link;
}

if (categoryList && siteData.categories) {
    categoryList.replaceChildren(...siteData.categories.map(createChip));
}