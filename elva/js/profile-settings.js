 "use strict";

const settingsForm = document.querySelector("#settings-form");

if (settingsForm) {
  const currentUser = getCurrentUser();
  const savedSettings = JSON.parse(localStorage.getItem("elvaProfileSettings") || "{}");

  if (currentUser) {
    const nameParts = (currentUser.name || "").split(" ");
    settingsForm.elements.first_name.value = nameParts.shift() || "";
    settingsForm.elements.last_name.value = nameParts.join(" ");
    settingsForm.elements.email.value = currentUser.email || "";
    settingsForm.elements.phone.value = currentUser.phone || "";
  }

  if (savedSettings.height_cm) settingsForm.elements.height_cm.value = savedSettings.height_cm;
  if (savedSettings.weight_kg) settingsForm.elements.weight_kg.value = savedSettings.weight_kg;
  if (savedSettings.goal) {
    const goalInput = settingsForm.querySelector('input[name="goal"][value="' + savedSettings.goal + '"]');
    if (goalInput) goalInput.checked = true;
  }

  const photoInput = document.querySelector("#photo");
  const removePhotoButton = document.querySelector('button[type="button"]');
  if (photoInput) {
    photoInput.addEventListener("change", function () {
      const file = photoInput.files[0];
      if (!file) return;
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
        alert("Choose a JPG, PNG or WEBP image smaller than 5 MB.");
        photoInput.value = "";
      } else {
        alert("Photo selected. In this frontend demo it is not uploaded to a server.");
      }
    });
  }
  if (removePhotoButton) {
    removePhotoButton.addEventListener("click", function () {
      if (photoInput) photoInput.value = "";
      alert("The selected photo has been cleared.");
    });
  }

  settingsForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const settings = {
      first_name: settingsForm.elements.first_name.value.trim(),
      last_name: settingsForm.elements.last_name.value.trim(),
      email: settingsForm.elements.email.value.trim(),
      phone: settingsForm.elements.phone.value.trim(),
      height_cm: settingsForm.elements.height_cm.value,
      weight_kg: settingsForm.elements.weight_kg.value,
      goal: settingsForm.elements.goal.value,
      units: settingsForm.elements.units.value,
      language: settingsForm.elements.language.value,
      n_workout: settingsForm.elements.n_workout.checked,
      n_water: settingsForm.elements.n_water.checked,
      n_coach: settingsForm.elements.n_coach.checked,
      n_shop: settingsForm.elements.n_shop.checked
    };
    localStorage.setItem("elvaProfileSettings", JSON.stringify(settings));
    const message = document.querySelector("#settings-message");
    showMessage(message, "Your profile settings have been saved in this browser.", false);
  });
}
