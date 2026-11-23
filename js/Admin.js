// tabs of the applications page
function showTab(tabId, button) {
    var tabs = document.getElementsByClassName('tab');
    for (var i = 0; i < tabs.length; i++) {
        tabs[i].classList.remove('show');
    }
    var buttons = document.getElementsByClassName('chip');
    for (var j = 0; j < buttons.length; j++) {
        buttons[j].classList.remove('active');
    }
    document.getElementById(tabId).classList.add('show');
    button.classList.add('active');
}
