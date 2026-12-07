function showCalendar() {
    const date = getDateObject(calendarDate);
    let title = "";
    let calendar = "";

    if (calendarView === "month") {
        title = date.toLocaleDateString("en", { month: "long", year: "numeric" });
        calendar = showMonth(date);
    } else if (calendarView === "week") {
        title = "Week of " + showDate(getDateString(getWeekStart(date)), { day: "numeric", month: "short" });
        calendar = showWeek(date);
    } else {
        title = showDate(calendarDate, { weekday: "long", day: "numeric", month: "long" });
        calendar = showDay(calendarDate);
    }

    return `
        <div class="intro">
            <h1>Calendar</h1>
            <p>Your appointments and journeys in one place.</p>
        </div>
        <div class="calendar-toolbar">
            <div class="calendar-controls">
                <button class="button button-small" data-calendar-move="-1">‹</button>
                <strong class="calendar-title">${title}</strong>
                <button class="button button-small" data-calendar-move="1">›</button>
                <button class="button button-small" data-calendar-move="today">Today</button>
            </div>
            <div class="view-switch">${showViewButtons()}</div>
        </div>
        ${calendar}`;
}

function showViewButtons() {
    const views = ["Month", "Week", "Day"];
    let html = "";
    for (let i = 0; i < views.length; i++) {
        const name = views[i].toLowerCase();
        const active = name === calendarView ? "active" : "";
        html += `<button class="${active}" data-calendar-view="${name}">${views[i]}</button>`;
    }
    return html;
}

function moveCalendar(amount) {
    if (amount === "today") {
        calendarDate = today;
    } else {
        const date = getDateObject(calendarDate);
        amount = Number(amount);
        if (calendarView === "month") date.setMonth(date.getMonth() + amount);
        if (calendarView === "week") date.setDate(date.getDate() + amount * 7);
        if (calendarView === "day") date.setDate(date.getDate() + amount);
        calendarDate = getDateString(date);
    }
    renderPage();
}

function getWeekStart(date) {
    const start = new Date(date);
    start.setDate(date.getDate() - date.getDay());
    return start;
}

function getDayItems(dateText) {
    const items = [];
    const dayAppointments = getAppointments(dateText);
    const dayJourneys = getJourneys(dateText);

    for (let i = 0; i < dayAppointments.length; i++) {
        const item = dayAppointments[i];
        const done = item.done ? " done" : "";
        items.push(`<button class="calendar-event${done}" data-edit-appointment="${safeText(item.id)}" title="${safeText(item.location)}">${safeText(item.start + " " + item.title + (item.location ? " 📍" : ""))}</button>`);
    }
    for (let i = 0; i < dayJourneys.length; i++) {
        const item = dayJourneys[i];
        items.push(`<span class="calendar-event journey-event">${safeText(item.departure + " → " + item.to)}</span>`);
    }
    return items;
}

function showMonth(date) {
    const firstCell = new Date(date.getFullYear(), date.getMonth(), 1);
    firstCell.setDate(1 - firstCell.getDay());
    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let html = '<div class="panel"><div class="month-calendar">';

    for (let i = 0; i < weekdays.length; i++) {
        html += `<div class="calendar-weekday">${weekdays[i]}</div>`;
    }

    for (let i = 0; i < 42; i++) {
        const day = new Date(firstCell);
        day.setDate(firstCell.getDate() + i);
        const dateText = getDateString(day);
        const items = getDayItems(dateText);
        let cellClass = "calendar-day";
        if (day.getMonth() !== date.getMonth()) cellClass += " other-month";
        if (dateText === today) cellClass += " today";

        html += `
            <div class="${cellClass}">
                <div class="calendar-day-top">
                    <button class="calendar-date-button" data-open-day="${dateText}">${day.getDate()}</button>
                    <button class="calendar-add-button" data-add-appointment="${dateText}">+</button>
                </div>
                ${items.slice(0, 2).join("")}
                ${items.length > 2 ? `<button type="button" class="calendar-more" data-open-day="${dateText}">+${items.length - 2} more · View day</button>` : ""}
            </div>`;
    }

    return html + "</div></div>";
}

function showWeek(date) {
    const start = getWeekStart(date);
    let html = '<div class="week-calendar">';

    for (let i = 0; i < 7; i++) {
        const day = new Date(start);
        day.setDate(start.getDate() + i);
        const dateText = getDateString(day);
        const items = getDayItems(dateText);
        const label = day.toLocaleDateString("en", { weekday: "short", day: "numeric" });

        html += `
            <section class="week-day ${dateText === today ? "today" : ""}">
                <div class="calendar-day-top">
                    <button class="calendar-date-button" data-open-day="${dateText}">${label}</button>
                    <button class="calendar-add-button" data-add-appointment="${dateText}">+</button>
                </div>
                ${items.length === 0 ? '<p class="muted">Nothing planned</p>' : items.join("")}
            </section>`;
    }

    return html + "</div>";
}

function showDay(dateText) {
    const dayAppointments = getAppointments(dateText);
    const dayJourneys = getJourneys(dateText);
    let html = "";

    for (let i = 0; i < dayAppointments.length; i++) {
        html += appointmentRow(dayAppointments[i]);
    }
    for (let i = 0; i < dayJourneys.length; i++) {
        html += journeyRow(dayJourneys[i]);
    }
    if (html === "") {
        html = '<li class="empty">Nothing planned. Press + Add appointment to create an event.</li>';
    }

    return `<section class="panel"><ul class="list">${html}</ul></section>`;
}
