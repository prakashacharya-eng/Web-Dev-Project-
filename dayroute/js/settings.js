function showSettings() {
    return `
        <div class="intro">
            <h1>Settings</h1>
            <p>Add your name and usual starting place. Your saved plans stay in this browser.</p>
        </div>
        <section class="panel settings-box">
            <label for="settingName">Your name</label>
            <input id="settingName" placeholder="e.g. Prakash" value="${safeText(settings.name)}">

            <label for="settingHome">Usual starting place</label>
            <p class="field-help">This place will be filled in automatically when you plan a new journey.</p>
            <input id="settingHome" value="${safeText(settings.home)}" placeholder="e.g. Patan, Lalitpur">

            <label for="settingTheme">Theme</label>
            <select id="settingTheme">
                <option value="light" ${settings.theme === "light" ? "selected" : ""}>Light</option>
                <option value="dark" ${settings.theme === "dark" ? "selected" : ""}>Dark</option>
            </select>

            <label for="settingLead">Remind me before an appointment or journey</label>
            <select id="settingLead">
                ${[5, 10, 15, 30, 60].map(function (m) { return `<option value="${m}" ${(settings.reminderLead || 15) === m ? "selected" : ""}>${m} minutes</option>`; }).join("")}
            </select>

            <button class="button button-primary full-button" id="saveSettings">Save settings</button>

            <hr>
            <h3>Appointment reminders</h3>
            <p class="muted">DayRoute always shows a pop-up message, plays a beep and changes the tab title before an appointment or journey, and again when it starts. Browser notifications are optional. DayRoute must stay open in a tab.</p>
            <p class="muted" id="notificationPermissionStatus">${getNotificationStatusText()}</p>
            <button class="button" id="enableNotifications">${settings.notificationsEnabled ? "Manage browser reminders" : "Enable browser reminders"}</button>
            <button class="button" id="testReminder">Send test reminder</button>

            <hr>
            <h3>Planner data</h3>
            <p class="muted">${appointments.length} appointments and ${journeys.length} journeys are saved in this browser.</p>
            <button class="button button-danger" id="clearData">Clear all data</button>
        </section>`;
}

function saveSettings() {
    settings.name = document.getElementById("settingName").value.trim();
    settings.home = document.getElementById("settingHome").value.trim();
    settings.theme = document.getElementById("settingTheme").value;
    settings.reminderLead = Number(document.getElementById("settingLead").value);
    saveData();
    applyTheme();
    renderPage();
    showMessage("Settings saved.");
}

function clearData() {
    if (!confirm("Delete all appointments and journeys?")) return;

    appointments = [];
    journeys = [];
    saveData();
    renderPage();
    showMessage("All planner data was deleted.");
}
