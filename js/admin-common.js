// popups: add / remove the class open
function openModal(id) {
    document.getElementById(id).classList.add('open');
}

function closeModal(id) {
    document.getElementById(id).classList.remove('open');
}

// menu on phones
function toggleMenu(id) {
    document.getElementById(id).classList.toggle('open');
}

// small message at the bottom, disappears after 2.5s
function showToast(message) {
    var toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(function () {
        toast.classList.remove('show');
    }, 2500);
}

// click on the dark background closes the popup
window.onclick = function (event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('open');
    }
};