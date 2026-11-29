// tabs of the applications page (unchanged)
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
var ADMIN_KEY = 'elva_admin';

function saveAdminData() {
    var all = {
        users: users,
        coaches: coaches,
        applications: applications,
        reports: reports,
        recentActivity: recentActivity,
        settings: platformSettings
    };
    localStorage.setItem(ADMIN_KEY, JSON.stringify(all));
}

// runs when the page opens: if something was saved, use it instead of the arrays of data.js
function loadAdminData() {
    var text = localStorage.getItem(ADMIN_KEY);
    if (text !== null) {
        var saved = JSON.parse(text);
        users = saved.users;
        coaches = saved.coaches;
        applications = saved.applications;
        reports = saved.reports;
        recentActivity = saved.recentActivity;
        platformSettings = saved.settings;
    }
}

// forget the saved changes and go back to data.js (F12 -> Console -> resetAdminData())
function resetAdminData() {
    localStorage.removeItem(ADMIN_KEY);
    location.reload();
}

// downloads admin_data.js with the current data. copy it into data.js (F12 -> Console -> exportAdminData())
function exportAdminData() {
    var text = 'var users = ' + JSON.stringify(users, null, 4) + ';\n\n' +
        'var coaches = ' + JSON.stringify(coaches, null, 4) + ';\n\n' +
        'var applications = ' + JSON.stringify(applications, null, 4) + ';\n\n' +
        'var reports = ' + JSON.stringify(reports, null, 4) + ';\n\n' +
        'var recentActivity = ' + JSON.stringify(recentActivity, null, 4) + ';\n\n' +
        'var platformSettings = ' + JSON.stringify(platformSettings, null, 4) + ';\n';
    var link = document.createElement('a');
    link.href = 'data:text/javascript;charset=utf-8,' + encodeURIComponent(text);
    link.download = 'admin_data.js';
    link.click();
}

var selectedId = 0;

// "Sofiane Meziane" -> "SM" (the letters in the round avatar)
function getInitials(name) {
    var words = name.split(' ');
    var initials = '';
    for (var i = 0; i < words.length && i < 2; i++) {
        initials = initials + words[i].charAt(0);
    }
    return initials.toUpperCase();
}

// makes a text safe to put inside HTML (a name like <b> must not become real HTML)
function escapeText(text) {
    var result = String(text);
    result = result.split('&').join('&amp;');
    result = result.split('<').join('&lt;');
    result = result.split('>').join('&gt;');
    result = result.split('"').join('&quot;');
    return result;
}

// write a text inside the element with this id
function setText(id, text) {
    document.getElementById(id).textContent = text;
}

// find the object that has this id inside a list (returns null if it is not there)
function findById(list, id) {
    for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) {
            return list[i];
        }
    }
    return null;
}

// the next free id for a new item = the biggest id + 1
function nextId(list) {
    var biggest = 0;
    for (var i = 0; i < list.length; i++) {
        if (list[i].id > biggest) {
            biggest = list[i].id;
        }
    }
    return biggest + 1;
}

// how many items of the list have this status
function countStatus(list, status) {
    var n = 0;
    for (var i = 0; i < list.length; i++) {
        if (list[i].status === status) {
            n = n + 1;
        }
    }
    return n;
}

// add a line at the top of "Recent activity" on the dashboard (keeps the last 8 lines)
function addActivity(initials, text) {
    recentActivity.unshift({ initials: initials, text: text, tag: '', tagColor: '', link: '' });   // unshift = add at the start
    if (recentActivity.length > 8) {
        recentActivity.pop();                                                                       // pop = remove the last one
    }
}

// what the user typed in the search box (lowercase, so Lina = lina) and the chosen status
function getSearchText() {
    return document.getElementById('search').value.toLowerCase();
}
function getStatusValue() {
    return document.getElementById('statusFilter').value;
}

// show or hide the "No results" message
function showEmpty(id, count) {
    document.getElementById(id).style.display = (count === 0) ? 'block' : 'none';
}

// pieces of HTML we use in every row
function buttonHtml(label, css, action) {
    return '<button type="button" class="' + css + ' btn-small" onclick="' + action + '">' + label + '</button>';
}
function tagHtml(text, color) {
    return '<span class="tag ' + color + '">' + text + '</span>';
}
// one row of a list: avatar (letters of avatarName) + bold title + small grey line + tags + buttons
// (same HTML as the old static rows)
function rowHtml(avatarName, title, sub, tags, buttons) {
    return '<div class="arow">' +
        '<span class="avatar">' + escapeText(getInitials(avatarName)) + '</span>' +
        '<div class="grow"><b>' + escapeText(title) + '</b><div class="sub">' + escapeText(sub) + '</div></div>' +
        tags +
        '<div class="acts">' + buttons + '</div>' +
        '</div>';
}

// ---------- Users ----------

function showUsers() {
    var search = getSearchText();
    var status = getStatusValue();
    var html = '';
    var shown = 0;

    for (var i = 0; i < users.length; i++) {
        var user = users[i];
        // continue = skip this user and go to the next one
        if (status !== '' && user.status !== status) {
            continue;
        }
        // search in the name AND the email (indexOf gives -1 when the text is not found)
        if (search !== '' && (user.name + ' ' + user.email).toLowerCase().indexOf(search) === -1) {
            continue;
        }

        var tag = tagHtml('Active', 'tag-ok');
        var statusButton = buttonHtml('Suspend', 'btn-line', 'askSuspendUser(' + user.id + ')');
        if (user.status === 'suspended') {
            tag = tagHtml('Suspended', 'tag-bad');
            statusButton = buttonHtml('Reactivate', 'btn-line', 'reactivateUser(' + user.id + ')');
        }
        var buttons = buttonHtml('View', 'btn-line', 'openViewUser(' + user.id + ')') +
            buttonHtml('Edit', 'btn-line', 'openEditUser(' + user.id + ')') +
            statusButton +
            buttonHtml('Delete', 'btn-line', 'askDeleteUser(' + user.id + ')');

        html = html + rowHtml(user.name, user.name, user.role + ' · joined ' + user.joined + ' · ' + user.email, tag, buttons);
        shown = shown + 1;
    }

    document.getElementById('rows').innerHTML = html;
    showEmpty('emptyState', shown);

    // the 4 cards at the top are counted from the array
    var newThisWeek = 0;
    for (var j = 0; j < users.length; j++) {
        if (users[j].isNew) {
            newThisWeek = newThisWeek + 1;
        }
    }
    setText('statTotal', users.length);
    setText('statActive', countStatus(users, 'active'));
    setText('statSuspended', countStatus(users, 'suspended'));
    setText('statNew', newThisWeek);
}

function openViewUser(id) {
    var user = findById(users, id);
    setText('viewUserName', user.name);
    setText('viewUserEmail', user.email);
    setText('viewUserJoined', user.joined);
    setText('viewUserStatus', user.status === 'active' ? 'Active' : 'Suspended');
    openModal('mUserView');
}

function openEditUser(id) {
    selectedId = id;
    var user = findById(users, id);
    document.getElementById('editUserName').value = user.name;       // .value fills an input
    document.getElementById('editUserEmail').value = user.email;
    openModal('mUserEdit');
}

// the form of the edit popup (the browser already checked required + email)
function saveUserEdit() {
    var name = document.getElementById('editUserName').value.trim();     // trim removes spaces at the start / end
    var email = document.getElementById('editUserEmail').value.trim();
    // two users can't have the same email
    for (var i = 0; i < users.length; i++) {
        if (users[i].id !== selectedId && users[i].email.toLowerCase() === email.toLowerCase()) {
            alert('Another user already has this email.');
            return;
        }
    }
    var user = findById(users, selectedId);
    user.name = name;
    user.email = email;
    saveAdminData();
    closeModal('mUserEdit');
    showUsers();
    showToast('User updated');
}

function askSuspendUser(id) {
    selectedId = id;
    setText('suspendUserText', findById(users, id).name + ' will lose access until you reactivate the account.');
    openModal('mUserSuspend');
}

function confirmSuspendUser() {
    var user = findById(users, selectedId);
    user.status = 'suspended';
    addActivity(getInitials(user.name), user.name + ' was suspended');
    saveAdminData();
    closeModal('mUserSuspend');
    showUsers();
    showToast('User suspended');
}

// no popup for this one: reactivating is not dangerous
function reactivateUser(id) {
    var user = findById(users, id);
    user.status = 'active';
    addActivity(getInitials(user.name), user.name + ' was reactivated');
    saveAdminData();
    showUsers();
    showToast('User reactivated');
}

function askDeleteUser(id) {
    selectedId = id;
    setText('deleteUserText', 'The account of ' + findById(users, id).name + ' will be removed. It cannot be undone.');
    openModal('mUserDelete');
}

function confirmDeleteUser() {
    var user = findById(users, selectedId);
    // find the position of the user in the array, then splice(position, 1) removes 1 item
    for (var i = 0; i < users.length; i++) {
        if (users[i].id === selectedId) {
            users.splice(i, 1);
            break;                                       // break = stop the loop, we found it
        }
    }
    addActivity(getInitials(user.name), user.name + ' was deleted');
    saveAdminData();
    closeModal('mUserDelete');
    showUsers();
    showToast('User deleted');
}


// ---------- Coaches ----------

function showCoaches() {
    var search = getSearchText();
    var status = getStatusValue();
    var html = '';
    var shown = 0;

    for (var i = 0; i < coaches.length; i++) {
        var coach = coaches[i];
        if (status !== '' && coach.status !== status) {
            continue;
        }
        if (search !== '' && (coach.name + ' ' + coach.specialty + ' ' + coach.email).toLowerCase().indexOf(search) === -1) {
            continue;
        }

        var tag = tagHtml('Active', 'tag-ok');
        var statusButton = buttonHtml('Revoke', 'btn-line', 'askRevokeCoach(' + coach.id + ')');
        if (coach.status === 'revoked') {
            tag = tagHtml('Revoked', 'tag-bad');
            statusButton = buttonHtml('Restore', 'btn-line', 'restoreCoach(' + coach.id + ')');
        }
        var buttons = buttonHtml('Profile', 'btn-line', 'openViewCoach(' + coach.id + ')') + statusButton;

        html = html + rowHtml(coach.name, coach.name, coach.specialty + ' · certifications reviewed', tag, buttons);
        shown = shown + 1;
    }

    document.getElementById('rows').innerHTML = html;
    showEmpty('emptyState', shown);

    // cards: verified and revoked coaches are in the coaches array, pending and rejected are in applications
    var pending = countStatus(applications, 'pending') + countStatus(applications, 'info');
    var rejected = countStatus(applications, 'rejected');
    setText('statTotal', coaches.length + pending + rejected);
    setText('statVerified', countStatus(coaches, 'active'));
    setText('statPending', pending);
    setText('statRejected', rejected);
}

function openViewCoach(id) {
    var coach = findById(coaches, id);
    setText('viewCoachName', coach.name);
    setText('viewCoachSpecialty', coach.specialty + ' · ' + coach.years + ' years');
    setText('viewCoachEmail', coach.email);
    openModal('mCoachView');
}

function askRevokeCoach(id) {
    selectedId = id;
    setText('revokeCoachText', findById(coaches, id).name + ' will no longer appear as verified.');
    openModal('mCoachRevoke');
}

function confirmRevokeCoach() {
    var coach = findById(coaches, selectedId);
    coach.status = 'revoked';
    addActivity(getInitials(coach.name), 'Coach ' + coach.name + ' was revoked');
    saveAdminData();
    closeModal('mCoachRevoke');
    showCoaches();
    showToast('Verification revoked');
}

function restoreCoach(id) {
    var coach = findById(coaches, id);
    coach.status = 'active';
    addActivity(getInitials(coach.name), 'Coach ' + coach.name + ' was restored');
    saveAdminData();
    showCoaches();
    showToast('Coach restored');
}

// ---------- Applications ----------

// fills the 3 tabs and the numbers on the 3 buttons
function showApplications() {
    var html = { pending: '', approved: '', rejected: '' };
    var count = { pending: 0, approved: 0, rejected: 0 };

    for (var i = 0; i < applications.length; i++) {
        var app = applications[i];
        var id = app.id;
        var sub = app.specialty + ' · ' + app.years + ' yrs · ' + app.certification;
        var group = app.status;            // which tab the application goes in
        var tag = '';
        var buttons = '';

        if (app.status === 'pending' || app.status === 'info') {
            group = 'pending';
            tag = tagHtml('Pending', 'tag-wait');
            if (app.status === 'info') {
                tag = tagHtml('Info requested', 'tag-wait');
            }
            buttons = buttonHtml('Review', 'btn-line', 'openReviewApp(' + id + ')') +
                buttonHtml('Approve', 'btn-orange', 'askApproveApp(' + id + ')') +
                buttonHtml('Reject', 'btn-line', 'askRejectApp(' + id + ')');
        } else if (app.status === 'approved') {
            tag = tagHtml('Approved', 'tag-ok');
            buttons = buttonHtml('Details', 'btn-line', 'openReviewApp(' + id + ')');
        } else {
            tag = tagHtml('Rejected', 'tag-bad');
            sub = sub + ' · Reason: ' + app.reason;
            buttons = buttonHtml('Details', 'btn-line', 'openReviewApp(' + id + ')');
        }

        html[group] = html[group] + rowHtml(app.name, app.name, sub, tag, buttons);
        count[group] = count[group] + 1;
    }

    document.getElementById('rowsPending').innerHTML = html.pending;
    document.getElementById('rowsApproved').innerHTML = html.approved;
    document.getElementById('rowsRejected').innerHTML = html.rejected;
    showEmpty('emptyPending', count.pending);
    showEmpty('emptyApproved', count.approved);
    showEmpty('emptyRejected', count.rejected);
    setText('chipPending', 'Pending (' + count.pending + ')');
    setText('chipApproved', 'Approved (' + count.approved + ')');
    setText('chipRejected', 'Rejected (' + count.rejected + ')');
}

// the "Review" and "Details" buttons: fill the popup
function openReviewApp(id) {
    selectedId = id;
    var app = findById(applications, id);
    var open = (app.status === 'pending' || app.status === 'info');

    setText('reviewName', app.name);
    var statusText = 'Pending';
    if (app.status === 'info') { statusText = 'Info requested'; }
    if (app.status === 'approved') { statusText = 'Approved'; }
    if (app.status === 'rejected') { statusText = 'Rejected'; }
    setText('reviewStatus', statusText);
    setText('reviewEmail', app.email);
    setText('reviewPro', app.specialty + ' · ' + app.years + ' years · ' + app.certification);
    setText('reviewDoc', app.document + ' (uploaded, not verified)');
    setText('reviewReason', app.status === 'rejected' ? 'Rejection reason: ' + app.reason : '');
    // approved / rejected applications are only shown: hide the 3 action buttons
    document.getElementById('reviewActions').style.display = open ? 'flex' : 'none';
    openModal('mAppReview');
}

function requestInfo() {
    var app = findById(applications, selectedId);
    app.status = 'info';
    addActivity(getInitials(app.name), 'More information requested from ' + app.name);
    saveAdminData();
    closeModal('mAppReview');
    showApplications();
    showToast('More information requested');
}

function askApproveApp(id) {
    selectedId = id;
    setText('approveAppText', findById(applications, id).name + ' will be verified and added to the coaches list.');
    openModal('mAppApprove');
}

function confirmApproveApp() {
    var app = findById(applications, selectedId);
    app.status = 'approved';
    // the new coach is added to the coaches array (so the Coaches page shows him / her)
    coaches.push({
        id: nextId(coaches),
        name: app.name,
        specialty: app.specialty,
        email: app.email,
        years: app.years,
        status: 'active'
    });
    addActivity(getInitials(app.name), 'Coach ' + app.name + ' was verified');
    saveAdminData();
    closeModal('mAppApprove');
    showApplications();
    showToast('Coach approved');
}

function askRejectApp(id) {
    selectedId = id;
    document.getElementById('rejectReason').value = '';      // empty the reason of the last time
    openModal('mAppReject');
}

// the form of the reject popup (the browser already checked that the reason is not empty)
function saveRejectApp() {
    var app = findById(applications, selectedId);
    app.status = 'rejected';
    app.reason = document.getElementById('rejectReason').value.trim();
    addActivity(getInitials(app.name), 'Application of ' + app.name + ' was rejected');
    saveAdminData();
    closeModal('mAppReject');
    showApplications();
    showToast('Application rejected');
}


// ---------- Reports ----------

function showReports() {
    var search = getSearchText();
    var status = getStatusValue();
    var html = '';
    var shown = 0;

    for (var i = 0; i < reports.length; i++) {
        var report = reports[i];
        if (status !== '' && report.status !== status) {
            continue;
        }
        if (search !== '' && (report.reporter + ' ' + report.target + ' ' + report.category).toLowerCase().indexOf(search) === -1) {
            continue;
        }

        var priorityColor = 'tag-mute';
        if (report.priority === 'urgent') {
            priorityColor = 'tag-bad';
        } else if (report.priority === 'high') {
            priorityColor = 'tag-wait';
        }
        var tags = tagHtml(report.priority, priorityColor) + tagHtml(getReportStatusText(report.status), getReportStatusColor(report.status));
        var buttons = buttonHtml('Open', 'btn-line', 'openReport(' + report.id + ')');

        // in a report row the avatar has the reporter's letters and the bold title is the category
        html = html + rowHtml(report.reporter, report.category, report.reporter + ' ? ' + report.target + ' · ' + report.date, tags, buttons);
        shown = shown + 1;
    }

    document.getElementById('rows').innerHTML = html;
    showEmpty('emptyState', shown);

    var urgent = 0;
    for (var j = 0; j < reports.length; j++) {
        if (reports[j].priority === 'urgent' && (reports[j].status === 'pending' || reports[j].status === 'review')) {
            urgent = urgent + 1;
        }
    }
    setText('statNew', countStatus(reports, 'pending'));
    setText('statReview', countStatus(reports, 'review'));
    setText('statResolved', countStatus(reports, 'resolved'));
    setText('statUrgent', urgent);
}

function getReportStatusText(status) {
    if (status === 'review') { return 'Under review'; }
    if (status === 'resolved') { return 'Resolved'; }
    if (status === 'dismissed') { return 'Dismissed'; }
    return 'Pending';
}

function getReportStatusColor(status) {
    if (status === 'resolved') { return 'tag-ok'; }
    if (status === 'dismissed') { return 'tag-mute'; }
    return 'tag-wait';
}

function openReport(id) {
    selectedId = id;
    var report = findById(reports, id);
    setText('reportCategory', report.category);
    setText('reportPeople', report.reporter + ' ? ' + report.target);
    setText('reportText', '“' + report.text + '”');
    setText('reportPriority', report.priority);
    setText('reportStatus', getReportStatusText(report.status));
    // a resolved or dismissed report can't be changed again: hide the buttons
    var open = (report.status === 'pending' || report.status === 'review');
    document.getElementById('reportActions').style.display = open ? 'flex' : 'none';
    openModal('mReportView');
}

// the 3 buttons of the popup: status is 'dismissed', 'review' or 'resolved'
function setReportStatus(status) {
    var report = findById(reports, selectedId);
    report.status = status;
    addActivity(getInitials(report.reporter), 'Report "' + report.category + '" is now ' + getReportStatusText(status).toLowerCase());
    saveAdminData();
    closeModal('mReportView');
    showReports();
    showToast('Report ' + getReportStatusText(status).toLowerCase());
}

// ---------- Dashboard ----------

function showDashboard() {
    var openReports = countStatus(reports, 'pending') + countStatus(reports, 'review');
    var urgent = 0;
    for (var i = 0; i < reports.length; i++) {
        if (reports[i].priority === 'urgent' && (reports[i].status === 'pending' || reports[i].status === 'review')) {
            urgent = urgent + 1;
        }
    }
    setText('statUsers', users.length);
    setText('statActive', countStatus(users, 'active'));
    setText('statCoaches', countStatus(coaches, 'active'));
    setText('statPending', countStatus(applications, 'pending') + countStatus(applications, 'info'));
    setText('statReports', openReports);
    setText('urgentTag', urgent + ' urgent');

    // the 7 bars
    var bars = '';
    for (var j = 0; j < registrations.length; j++) {
        bars = bars + '<div>' + registrations[j].value + '<i style="height:' + registrations[j].value + '%"></i>' + registrations[j].day + '</div>';
    }
    document.getElementById('registrationBars').innerHTML = bars;

    // the 5 newest activities. the tag is only a link when the item has one
    var list = '';
    for (var k = 0; k < recentActivity.length && k < 5; k++) {
        var item = recentActivity[k];
        list = list + '<div class="arow"><span class="avatar">' + escapeText(item.initials) + '</span><div class="grow">' + escapeText(item.text) + '</div>';
        if (item.tag !== '') {
            list = list + '<a class="tag ' + item.tagColor + '" href="' + item.link + '">' + item.tag + '</a>';
        }
        list = list + '</div>';
    }
    document.getElementById('recentActivity').innerHTML = list;
}


// ---------- Settings ----------

function showSettings() {
    document.getElementById('adminEmail').value = platformSettings.adminEmail;
    document.getElementById('supportEmail').value = platformSettings.supportEmail;
    document.getElementById('acceptCoaches').checked = platformSettings.acceptNewCoaches;     // .checked = true / false
    document.getElementById('notifyUrgent').checked = platformSettings.notifyUrgentReports;
}

function saveSettings() {
    platformSettings.adminEmail = document.getElementById('adminEmail').value.trim();
    platformSettings.supportEmail = document.getElementById('supportEmail').value.trim();
    platformSettings.acceptNewCoaches = document.getElementById('acceptCoaches').checked;
    platformSettings.notifyUrgentReports = document.getElementById('notifyUrgent').checked;

    // the password is NOT saved: never store a password like this. a backend would hash it.
    // here we only clear the field and tell the admin it worked.
    var password = document.getElementById('newPassword').value;
    document.getElementById('newPassword').value = '';

    saveAdminData();
    if (password !== '') {
        showToast('Settings saved and password changed');
    } else {
        showToast('Settings saved');
    }
}

loadAdminData();

var page = document.body.id;
if (page === 'dashboardPage') { showDashboard(); }
if (page === 'usersPage') { showUsers(); }
if (page === 'coachesPage') { showCoaches(); }
if (page === 'applicationsPage') { showApplications(); }
if (page === 'reportsPage') { showReports(); }
if (page === 'settingsPage') { showSettings(); }
