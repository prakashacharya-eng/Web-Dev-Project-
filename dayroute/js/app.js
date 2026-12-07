const storageKey = "dayroute.v1";
const today = getDateString(new Date());
const pages = ["home", "calendar", "journeys", "settings"];

let currentPage = "home";
let calendarDate = today;
let calendarView = "month";
let appointments = [];
let journeys = [];
let settings = { name: "", home: "", theme: "light" };
let journeyDraft = null;
let notificationTimer = null;
const notifiedStorageKey = "dayroute.notified.v1";

function getDateString(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
}

function getDateObject(dateText) {
    return new Date(dateText + "T00:00:00");
}

function showDate(dateText, options) {
    return getDateObject(dateText).toLocaleDateString("en", options);
}

function makeId() {
    return String(Date.now()) + Math.floor(Math.random() * 1000);
}

function safeText(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function findById(list, id) {
    return list.find(function (item) {
        return item.id === id;
    });
}

function showMessage(message, ms) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(function () {
        toast.classList.remove("show");
    }, ms || 2500);
}

function saveData() {
    const data = { settings: settings, appointments: appointments, journeys: journeys };
    localStorage.setItem(storageKey, JSON.stringify(data));
}

function loadData() {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null) {
        try {
            const data = JSON.parse(saved);
            appointments = data.appointments || data.activities || [];
            journeys = data.journeys || [];
            settings = Object.assign(settings, data.settings);
        } catch (error) {
            alert("Your saved information could not be opened.");
        }
    }

    addSampleDecemberSchedule();
}

function addSampleDecemberSchedule() {
    const sampleAppointments = [
        { id: "sample-dec08-gym", title: "Morning gym session", date: "2026-12-08", start: "06:30", end: "07:30", category: "Personal", location: "", notes: "Workout and stretching." },
        { id: "sample-dec08-breakfast", title: "Breakfast", date: "2026-12-08", start: "08:00", end: "08:30", category: "Personal", location: "Home", notes: "Breakfast and get ready for the day." },
        { id: "sample-dec08-study", title: "MCCT study and revision", date: "2026-12-08", start: "10:00", end: "12:00", category: "Study", location: "", notes: "Review important topics and class notes." },
        { id: "sample-dec08-lunch", title: "Lunch break", date: "2026-12-08", start: "13:00", end: "13:45", category: "Personal", location: "", notes: "Meal and short rest." },
        { id: "sample-dec08-visit", title: "Visit family", date: "2026-12-08", start: "17:00", end: "18:00", category: "Personal", location: "", notes: "Family visit." },

        { id: "sample-dec09-walk", title: "Morning walk", date: "2026-12-09", start: "06:45", end: "07:15", category: "Personal", location: "", notes: "Easy morning walk." },
        { id: "sample-dec09-breakfast", title: "Breakfast", date: "2026-12-09", start: "08:00", end: "08:30", category: "Personal", location: "Home", notes: "Breakfast." },
        { id: "sample-dec09-mcct", title: "MCCT exam preparation", date: "2026-12-09", start: "09:30", end: "11:30", category: "Study", location: "", notes: "Final revision before the MCCT exam." },
        { id: "sample-dec09-lunch", title: "Lunch", date: "2026-12-09", start: "13:00", end: "13:45", category: "Personal", location: "", notes: "Lunch break." },
        { id: "sample-dec09-gym", title: "Gym session", date: "2026-12-09", start: "17:00", end: "18:00", category: "Personal", location: "", notes: "Regular workout." },

        { id: "sample-dec10-breakfast", title: "Breakfast", date: "2026-12-10", start: "07:00", end: "07:30", category: "Personal", location: "Home", notes: "Have breakfast before the exam." },
        { id: "sample-dec10-mcct-exam", title: "MCCT examination", date: "2026-12-10", start: "09:00", end: "11:00", category: "Study", location: "College", notes: "MCCT exam. Carry required stationery and student ID." },
        { id: "sample-dec10-lunch", title: "Lunch and rest", date: "2026-12-10", start: "12:30", end: "13:30", category: "Personal", location: "", notes: "Take a break after the exam." },
        { id: "sample-dec10-farara", title: "FARARA RIDE project review", date: "2026-12-10", start: "14:00", end: "16:00", category: "Work", location: "Home", notes: "Review booking submission, driver request flow, fare calculation and project details. Note any remaining bugs." },
        { id: "sample-dec10-dinner", title: "Dinner", date: "2026-12-10", start: "19:00", end: "19:45", category: "Personal", location: "Home", notes: "Dinner and relax." },

        { id: "sample-dec11-fsc-exam", title: "FSC examination", date: "2026-12-11", start: "09:00", end: "11:00", category: "Study", location: "College", notes: "FSC exam. Bring required stationery and student ID." },
        { id: "sample-dec11-lunch", title: "Lunch break", date: "2026-12-11", start: "11:45", end: "12:30", category: "Personal", location: "", notes: "Lunch before the project viva." },
        { id: "sample-dec11-dayroute-viva", title: "DayRoute project viva", date: "2026-12-11", start: "13:00", end: "14:30", category: "Study", location: "College", notes: "Explain the HTML, CSS and JavaScript structure, calendar, appointment management, map and journey planner." },
        { id: "sample-dec11-viva-review", title: "Review viva feedback", date: "2026-12-11", start: "16:00", end: "16:30", category: "Study", location: "", notes: "Write down feedback and improvements." },

        { id: "sample-dec13-preexam", title: "Pre-exam", date: "2026-12-13", start: "09:00", end: "12:00", category: "Study", location: "College", notes: "Scheduled pre-exam. Review the syllabus beforehand." },
        { id: "sample-dec13-lunch", title: "Lunch with family", date: "2026-12-13", start: "13:00", end: "14:00", category: "Personal", location: "", notes: "Lunch and family time." },
        { id: "sample-dec13-revision", title: "Review difficult topics", date: "2026-12-13", start: "16:00", end: "17:30", category: "Study", location: "Home", notes: "Go through topics that need more practice." },

        { id: "sample-dec15-mainexam", title: "Main examination", date: "2026-12-15", start: "09:00", end: "12:00", category: "Study", location: "College", notes: "Main exam. Check exam requirements and arrive early." },
        { id: "sample-dec15-lunch", title: "Lunch and rest", date: "2026-12-15", start: "13:00", end: "14:00", category: "Personal", location: "", notes: "Lunch and take a proper break after the exam." },
        { id: "sample-dec15-visit", title: "Evening family visit", date: "2026-12-15", start: "17:00", end: "18:00", category: "Personal", location: "", notes: "Relax and spend time with family." }
    ];

    let added = false;
    sampleAppointments.forEach(function (item) {
        if (!findById(appointments, item.id)) {
            appointments.push(Object.assign({ done: false, locationLat: "", locationLon: "" }, item));
            added = true;
        }
    });

    if (added) saveData();
}

function applyTheme() {
    document.body.classList.toggle("dark", settings.theme === "dark");
}

function sortByTime(list) {
    return list.sort(function (a, b) {
        const first = a.date + (a.start || a.departure);
        const second = b.date + (b.start || b.departure);
        return first.localeCompare(second);
    });
}

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function occursOn(item, dateText) {
    const repeats = item.repeat && item.repeat.includes(getDateObject(dateText).getDay());
    return item.date === dateText || (repeats && dateText > item.date);
}

function getAppointments(dateText) {
    return sortByTime(appointments.filter(function (item) {
        return occursOn(item, dateText);
    }).map(function (item) {
        if (!item.repeat || item.repeat.length === 0) return item;
        return Object.assign({}, item, { date: dateText, done: (item.doneDates || []).includes(dateText) });
    }));
}

function getJourneys(dateText) {
    return sortByTime(journeys.filter(function (item) {
        return occursOn(item, dateText);
    }).map(function (item) {
        return Object.assign({}, item, { date: dateText });
    }));
}

function ahead(getter, days) {
    let list = [];
    for (let i = 0; i < days; i++) {
        const day = new Date();
        day.setDate(day.getDate() + i);
        list = list.concat(getter(getDateString(day)));
    }
    return list;
}

function repeatDaysHtml(id, selected) {
    let html = '<div class="repeat-days" id="' + id + '">';
    dayNames.forEach(function (name, index) {
        html += '<button type="button" class="day-chip' + (selected.includes(index) ? " on" : "") + '" data-day="' + index + '">' + name + "</button>";
    });
    return html + "</div>";
}

function readRepeat(id) {
    return Array.from(document.querySelectorAll("#" + id + " .on")).map(function (chip) {
        return Number(chip.dataset.day);
    });
}

function repeatText(days) {
    return days.map(function (day) { return dayNames[day]; }).join(", ");
}

function goToPage(name) {
    if (location.hash === "#" + name) {
        renderPage();
    } else {
        location.hash = name;
    }
}

function openPageFromHash() {
    const name = location.hash.replace("#", "");
    currentPage = pages.includes(name) ? name : "home";
    renderPage();
}

function renderPage() {
    const page = document.getElementById("pageContent");
    const links = document.querySelectorAll("[data-page]");

    for (let i = 0; i < links.length; i++) {
        links[i].classList.toggle("active", links[i].dataset.page === currentPage);
    }

    document.getElementById("todayLabel").textContent = showDate(today, {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
    document.getElementById("profileName").textContent = settings.name || "My DayRoute";

    if (currentPage === "home") {
        page.innerHTML = showHome();
    } else if (currentPage === "calendar") {
        page.innerHTML = showCalendar();
    } else if (currentPage === "journeys") {
        page.innerHTML = showJourneyPlanner();
        startJourneyPage();
    } else {
        page.innerHTML = showSettings();
    }
    renderAgendaNotice();
}

function timelineHtml() {
    const items = getAppointments(today).map(function (item) {
        return { time: item.start, html: appointmentRow(item) };
    }).concat(getJourneys(today).map(function (item) {
        return { time: item.departure, html: journeyRow(item) };
    })).sort(function (a, b) {
        return a.time.localeCompare(b.time);
    });
    if (items.length === 0) return '<li class="empty">Nothing planned today. Tap + Add to plan your day.</li>';

    const nowText = new Date().toTimeString().slice(0, 5);
    const nowLine = '<li class="now-line"><span>Now ' + nowText + "</span></li>";
    let html = "";
    let placed = false;
    items.forEach(function (item) {
        if (!placed && item.time > nowText) {
            html += nowLine;
            placed = true;
        }
        html += item.html;
    });
    return placed ? html : html + nowLine;
}

function showHome() {
    const todayList = getAppointments(today);
    const todayJourneys = getJourneys(today);
    const upcoming = ahead(getAppointments, 30).filter(function (item) {
        return item.date > today && !item.done;
    }).slice(0, 5);
    const doneCount = todayList.filter(function (item) { return item.done; }).length;
    const percent = todayList.length ? Math.round(doneCount / todayList.length * 100) : 0;
    const tracked = todayJourneys.find(function (item) { return journeyProgress(item).percent < 100; }) || todayJourneys[todayJourneys.length - 1];
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const upcomingHtml = upcoming.map(function (item) { return appointmentRow(item); }).join("") || '<li class="empty">Nothing coming up.</li>';
    const welcome = appointments.length === 0 && journeys.length === 0
        ? '<section class="panel welcome"><h2>Welcome to DayRoute</h2><p>Add your first appointment, then plan the trip to it. Gym, school or work can repeat every week.</p><button class="button button-primary" data-add-appointment="' + today + '">+ Add your first appointment</button></section>'
        : "";

    return `
        <section class="hero">
            <h1>${greeting}${settings.name ? ", " + safeText(settings.name) : ""} 👋</h1>
            <p>${showDate(today, { weekday: "long", day: "numeric", month: "long" })}</p>
            <div class="progress"><span style="width: ${percent}%"></span></div>
            <small>${todayList.length ? doneCount + " of " + todayList.length + " appointments done today" : "Nothing planned yet today"}</small>
        </section>

        ${welcome}
        ${tracked ? journeyTracker(tracked) : ""}
        <div class="home-grid">
            <section class="panel">
                <div class="panel-heading">
                    <h2>Today's timeline</h2>
                    <button class="button button-primary button-small" data-add-appointment="${today}">+ Add</button>
                </div>
                <ul class="list">${timelineHtml()}</ul>
            </section>
            <section class="panel">
                <div class="panel-heading"><h2>Coming up</h2></div>
                <ul class="list">${upcomingHtml}</ul>
            </section>
        </div>`;
}

document.addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (button === null) return;
    const data = button.dataset;

    if (button.id === "quickAddButton") openAppointmentForm("", calendarDate);
    if (button.id === "pickAppointmentLocation") openLocationPicker();
    if (button.id === "closeLocationPicker" || button.id === "cancelLocationPicker") closeLocationPicker();
    if (button.id === "useAppointmentLocation") useAppointmentLocation();
    if (button.id === "appointmentDelete") deleteAppointment(document.getElementById("appointmentId").value);
    if (button.id === "saveJourney") saveJourney();
    if (button.id === "saveSettings") saveSettings();
    if (button.id === "clearData") clearData();
    if (button.id === "enableNotifications") enableAppointmentNotifications();
    if (button.id === "testReminder") showReminder("DayRoute", "This is a test reminder. Reminders are working.", "test");
    if (data.day !== undefined) button.classList.toggle("on");
    if (data.closeDialog !== undefined) document.getElementById("appointmentDialog").close();

    if (data.addAppointment) openAppointmentForm("", data.addAppointment);
    if (data.editAppointment) openAppointmentForm(data.editAppointment, "");
    if (data.deleteAppointment) deleteAppointment(data.deleteAppointment);
    if (data.complete) toggleDone(data.complete, data.date);
    if (data.planRoute) planRouteFor(data.planRoute);
    if (data.showJourney) showSavedJourney(data.showJourney);
    if (data.deleteJourney) deleteJourney(data.deleteJourney);

    if (data.openDay) {
        calendarDate = data.openDay;
        calendarView = "day";
        renderPage();
    }
    if (data.calendarView) {
        calendarView = data.calendarView;
        renderPage();
    }
    if (data.calendarMove) moveCalendar(data.calendarMove);
});

document.addEventListener("submit", function (event) {
    if (event.target.id === "appointmentForm") saveAppointment(event);
    if (event.target.id === "locationSearchForm") searchAppointmentLocation(event);
    if (event.target.id === "journeyForm") findRoute(event);
});

window.addEventListener("hashchange", openPageFromHash);

loadData();
applyTheme();
openPageFromHash();
checkAppointmentNotifications();
notificationTimer = setInterval(function () {
    checkAppointmentNotifications();
    if (currentPage === "home") renderPage();
}, 30000);

function getNotificationStatusText() {
    if (!("Notification" in window)) return "This browser does not support desktop notifications.";
    if (Notification.permission === "granted") return "Browser notifications are allowed.";
    if (Notification.permission === "denied") return "Notifications are blocked in browser settings. You can still see reminders inside DayRoute.";
    return "Browser permission has not been requested yet.";
}

function getPlannedEvents() {
    const fromAppointments = ahead(getAppointments, 30).filter(function (item) {
        return !item.done;
    }).map(function (item) {
        return { id: item.id, title: item.title, date: item.date, time: item.start, detail: "Appointment", location: item.location || "" };
    });
    const fromJourneys = ahead(getJourneys, 30).map(function (item) {
        return { id: item.id, title: item.from + " → " + item.to, date: item.date, time: item.departure, detail: "Journey", location: "" };
    });
    return fromAppointments.concat(fromJourneys).filter(function (item) {
        return item.date && item.time;
    }).sort(function (a, b) {
        return (a.date + a.time).localeCompare(b.date + b.time);
    });
}

function renderAgendaNotice() {
    const area = document.getElementById("agendaNotice");
    if (!area) return;
    const now = new Date();
    const dateText = getDateString(now);
    const upcoming = getPlannedEvents().filter(function (item) {
        return new Date(item.date + "T" + item.time + ":00") >= now;
    });
    const todayCount = upcoming.filter(function (item) { return item.date === dateText; }).length;
    let message = todayCount ? "You have " + todayCount + (todayCount === 1 ? " item" : " items") + " planned today." : "No more appointments or journeys planned for today.";
    let urgent = false;

    if (upcoming.length) {
        const next = upcoming[0];
        const minutes = Math.ceil((new Date(next.date + "T" + next.time + ":00") - now) / 60000);
        urgent = minutes <= (Number(settings.reminderLead) || 15);
        message += " Next: " + next.detail.toLowerCase() + " — " + next.title + " at " + next.time;
        if (next.date !== dateText) message += " on " + showDate(next.date, { day: "numeric", month: "short" });
        message += minutes < 60 ? " (in " + minutes + " min)." : ".";
    }
    area.className = "agenda-notice" + (urgent ? " urgent" : "");
    area.innerHTML = '<div class="agenda-notice-text"><strong>' + (urgent ? "Coming up soon" : "Today and upcoming") + '</strong><span>' + safeText(message) + '</span></div><button type="button" class="button button-small" id="agendaOpenCalendar">View calendar</button>';
    document.getElementById("agendaOpenCalendar").addEventListener("click", function () { goToPage("calendar"); });
}

function beep() {
    try {
        const audio = new AudioContext();
        const tone = audio.createOscillator();
        tone.connect(audio.destination);
        tone.start();
        tone.stop(audio.currentTime + 0.5);
    } catch (error) {}
}

function showReminder(title, text, key) {
    showMessage("⏰ " + text, 20000);
    document.title = "⏰ " + text;
    beep();
    if (!("Notification" in window) || Notification.permission !== "granted" || !settings.notificationsEnabled) return;
    try {
        const note = new Notification(title, { body: text, tag: key });
        note.onclick = function () {
            window.focus();
            goToPage("home");
            note.close();
        };
    } catch (error) {}
}

async function enableAppointmentNotifications() {
    if (!("Notification" in window)) {
        showMessage("This browser does not support desktop notifications.");
        return;
    }
    const permission = await Notification.requestPermission();
    settings.notificationsEnabled = permission === "granted";
    saveData();
    renderPage();
    showMessage(permission === "granted" ? "Appointment reminders enabled." : "Notification permission was not granted.");
    checkAppointmentNotifications();
}

function checkAppointmentNotifications() {
    renderAgendaNotice();
    const now = new Date();
    const lead = Number(settings.reminderLead) || 15;
    let notified = {};
    try { notified = JSON.parse(localStorage.getItem(notifiedStorageKey) || "{}"); } catch (error) { notified = {}; }

    getPlannedEvents().forEach(function (item) {
        const minutesLeft = (new Date(item.date + "T" + item.time + ":00") - now) / 60000;
        const stage = minutesLeft <= 0 && minutesLeft > -2 ? "start" : minutesLeft > 0 && minutesLeft <= lead ? "soon" : "";
        const key = item.detail + "-" + item.id + "-" + item.date + "-" + item.time + "-" + stage;
        if (stage === "" || notified[key]) return;

        notified[key] = true;
        const text = stage === "start"
            ? item.title + " is starting now."
            : item.title + " starts in about " + Math.ceil(minutesLeft) + " min." + (item.location ? " Location: " + item.location : "");
        showReminder(item.detail + " reminder", text, key);
    });
    localStorage.setItem(notifiedStorageKey, JSON.stringify(notified));
}

window.addEventListener("focus", function () {
    document.title = "DayRoute - Daily Journey and Activity Planner";
});
