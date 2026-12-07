let journeyMap = null;
let startMarker = null;
let endMarker = null;
let routeLine = null;
let lastRoute = null;
let mapTiles = null;
let activeAppointmentJourney = null;
let suggestedDeparture = "";

function formatTime(minutes) {
    if (minutes < 60) return minutes + " min";
    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;
    return remaining ? hours + " hr " + remaining + " min" : hours + " hr";
}

function journeyRow(journey) {
    const id = safeText(journey.id);
    let details = showDate(journey.date, { day: "numeric", month: "short" });
    if (journey.km) details += " · " + journey.km + " km · " + formatTime(journey.minutes);
    if (journey.repeat && journey.repeat.length) details += " · ↻ " + repeatText(journey.repeat);
    if (journey.appointmentId) {
        const linked = findById(appointments, journey.appointmentId);
        if (linked) details += " · for " + safeText(linked.title);
    }

    return `
        <li class="row">
            <div class="row-time"><strong>${safeText(journey.departure)}</strong>Journey</div>
            <div>
                <div class="row-title">${safeText(journey.from)} → ${safeText(journey.to)}</div>
                <div class="row-details">${details}</div>
                ${progressBar(journey)}
            </div>
            <div class="row-actions">
                <button class="text-button" data-show-journey="${id}">View route</button>
                <button class="text-button delete" data-delete-journey="${id}">Delete</button>
            </div>
        </li>`;
}

function showSavedJourneys() {
    const recent = journeys.slice(-5).reverse();
    let html = "";
    for (let i = 0; i < recent.length; i++) html += journeyRow(recent[i]);
    return html || '<li class="empty">Your saved journeys will appear here.</li>';
}

function showJourneyPlanner() {
    const draft = journeyDraft || {};
    activeAppointmentJourney = draft.appointmentId ? {
        id: draft.appointmentId,
        title: draft.appointmentTitle || "Appointment",
        arrival: draft.arrival || "09:00"
    } : null;

    return `
        <div class="intro">
            <h1>${activeAppointmentJourney ? "Plan travel to your appointment" : "Plan a journey"}</h1>
            <p>${activeAppointmentJourney ? "DayRoute will calculate when to leave so you can arrive before " + safeText(activeAppointmentJourney.title) + "." : "Enter where you are starting and where you want to go. DayRoute will show the route, distance and travel time."}</p>
        </div>

        <div class="journey-layout">
            <section class="panel journey-form-panel">
                <div class="journey-step-heading"><span class="step-number">📅</span><div><h2>From your calendar</h2><p>Pick an appointment to plan the trip to it.</p></div></div>
                <ul class="list day-plans" id="dayPlans">${dayPlansHtml(draft.date || today)}</ul>

                <div class="journey-step-heading"><span class="step-number">1</span><div><h2>Where are you going?</h2><p>Enter a place name and its city or area.</p></div></div>
                <form id="journeyForm">
                    <label for="journeyFrom">Starting point${draft.fromTitle ? " (after " + safeText(draft.fromTitle) + ")" : ""}</label>
                    <input id="journeyFrom" type="text" placeholder="e.g. Patan Durbar Square, Lalitpur" value="${safeText(draft.from || settings.home)}" autocomplete="street-address" required>

                    <label for="journeyTo">Destination</label>
                    <input id="journeyTo" type="text" placeholder="e.g. Tribhuvan Airport, Kathmandu" value="${safeText(draft.to)}" required>

                    <div class="journey-step-heading date-step"><span class="step-number">2</span><div><h2>${activeAppointmentJourney ? "When must you arrive?" : "When are you travelling?"}</h2><p>${activeAppointmentJourney ? "Enter the appointment start time. DayRoute will work out a suggested departure." : "Choose your planned date and departure time."}</p></div></div>
                    <div class="form-row">
                        <div>
                            <label for="journeyDate">Travel date</label>
                            <input id="journeyDate" type="date" value="${safeText(draft.date || today)}" min="${today}" required>
                        </div>
                        <div>
                            <label for="${activeAppointmentJourney ? "journeyArrival" : "journeyDeparture"}">${activeAppointmentJourney ? "Appointment time" : "Departure time"}</label>
                            <input id="${activeAppointmentJourney ? "journeyArrival" : "journeyDeparture"}" type="time" value="${safeText(activeAppointmentJourney ? activeAppointmentJourney.arrival : (draft.departure || "08:30"))}" required>
                        </div>
                    </div>

                    <button class="button button-primary full-button find-route-button" id="findRouteButton" type="submit">Find my route</button>
                </form>

                <div class="route-result" id="routeResult" aria-live="polite">
                    <strong>Your route will appear here</strong>
                    <span>Enter both places, then select Find my route.</span>
                </div>

                <div class="saved-journeys">
                    <h3>Recently saved journeys</h3>
                    <ul class="list" id="savedJourneys">${showSavedJourneys()}</ul>
                </div>
            </section>

            <section class="map-box">
                <div class="map-heading"><div><h2>Your route map</h2><p>Pickup and destination will be marked here.</p></div><span class="map-status" id="mapStatus">Loading map…</span></div>
                <div id="journeyMap" role="application" aria-label="Journey route map"></div>
                <div class="map-footer">Map data © OpenStreetMap contributors (ODbL). Routes are estimates and may differ from actual road conditions.</div>
            </section>
        </div>`;
}

function startJourneyPage() {
    lastRoute = null;
    suggestedDeparture = "";
    const planDate = (journeyDraft && journeyDraft.date) || today;
    planMarkers = [];
    startMarker = null;
    endMarker = null;
    routeLine = null;

    if (journeyMap) {
        journeyMap.remove();
        journeyMap = null;
    }

    const mapStatus = document.getElementById("mapStatus");
    if (typeof L === "undefined") {
        mapStatus.textContent = "Map library unavailable — check your internet connection";
        mapStatus.classList.add("map-status-error");
    } else if (location.protocol === "file:") {
        mapStatus.textContent = "Open START_DAYROUTE.bat — don't open index.html directly";
        mapStatus.classList.add("map-status-error");
        document.getElementById("journeyMap").innerHTML = '<div class="map-help-message"><strong>Open DayRoute using START_DAYROUTE.bat</strong><span>OpenStreetMap needs a normal web address. Double-click the launcher in the extracted project folder, then use the page at http://127.0.0.1:5500/dayroute/.</span></div>';
    } else {
        journeyMap = L.map("journeyMap").setView([27.7172, 85.3240], 12);
        mapStatus.textContent = "Loading OpenStreetMap…";
        let tileLoaded = false;
        mapTiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL)'
        }).addTo(journeyMap);
        mapTiles.on("tileerror", function () {
            if (!tileLoaded) {
                mapStatus.textContent = "OpenStreetMap tiles blocked or unavailable — check the web address and connection";
                mapStatus.classList.add("map-status-error");
            }
        });
        mapTiles.on("tileload", function () {
            tileLoaded = true;
            mapStatus.textContent = "OpenStreetMap ready";
            mapStatus.classList.remove("map-status-error");
        });
        setTimeout(function () {
            if (journeyMap) journeyMap.invalidateSize();
            if (!tileLoaded && mapStatus) {
                mapStatus.textContent = "Still waiting for OpenStreetMap tiles… check internet / browser blockers";
            }
        }, 5000);
    }

    const showId = journeyDraft ? journeyDraft.showId : null;
    journeyDraft = null;
    if (showId) showSavedJourney(showId);
    showDayPlansOnMap(planDate);
}

async function getJson(url) {
    let response;
    try {
        response = await fetch(url);
    } catch (error) {
        throw new Error("Could not connect to the map service. Check your internet connection and try again.");
    }
    if (!response.ok) {
        if (response.status === 403) throw new Error("The map service blocked this request. Please try again later.");
        if (response.status === 429) throw new Error("Too many searches were made. Please wait a moment and try again.");
        throw new Error("The map service returned an error. Please try again later.");
    }
    return response.json();
}

async function findPlace(name) {
    const searchName = /nepal/i.test(name) ? name : name + ", Nepal";
    const url = "https://photon.komoot.io/api/?limit=5&lang=en&q=" + encodeURIComponent(searchName);
    const data = await getJson(url);
    const places = data.features || [];
    const place = places.find(function (item) {
        return item.properties && item.properties.country === "Nepal";
    }) || places[0];
    if (!place || !place.geometry || !place.geometry.coordinates) {
        throw new Error('Could not find "' + name + '" in Nepal. Try adding the city or area.');
    }
    return {
        lon: Number(place.geometry.coordinates[0]),
        lat: Number(place.geometry.coordinates[1])
    };
}

async function drawRoute(from, to) {
    const start = await findPlace(from);
    const end = await findPlace(to);
    const url = "https://router.project-osrm.org/route/v1/driving/" +
        start.lon + "," + start.lat + ";" + end.lon + "," + end.lat +
        "?overview=full&geometries=geojson";
    const data = await getJson(url);
    if (data.code !== "Ok" || !data.routes || data.routes.length === 0) {
        throw new Error("No driving route was found. Check the place names and try again.");
    }

    const route = data.routes[0];
    const points = route.geometry.coordinates.map(function (point) {
        return [point[1], point[0]];
    });

    if (startMarker) journeyMap.removeLayer(startMarker);
    if (endMarker) journeyMap.removeLayer(endMarker);
    if (routeLine) journeyMap.removeLayer(routeLine);

    startMarker = L.marker([start.lat, start.lon]).addTo(journeyMap).bindPopup("Starting point: " + safeText(from));
    endMarker = L.marker([end.lat, end.lon]).addTo(journeyMap).bindPopup("Destination: " + safeText(to));
    routeLine = L.polyline(points, { color: "#294b78", weight: 5 }).addTo(journeyMap);
    journeyMap.fitBounds(routeLine.getBounds(), { padding: [35, 35] });

    return {
        from: from,
        to: to,
        km: (route.distance / 1000).toFixed(1),
        minutes: Math.round(route.duration / 60)
    };
}

async function showRoute(from, to) {
    const result = document.getElementById("routeResult");
    if (!journeyMap) {
        result.innerHTML = "<strong>Map unavailable</strong><span>Refresh the page and check your internet connection.</span>";
        return null;
    }

    result.innerHTML = "<strong>Finding your route…</strong><span>Searching for both places and calculating the driving route.</span>";
    try {
        return await drawRoute(from, to);
    } catch (error) {
        result.innerHTML = "<strong>Could not find the route</strong><span>" + safeText(error.message) + "</span>";
        return null;
    }
}

async function findRoute(event) {
    event.preventDefault();
    const from = document.getElementById("journeyFrom").value.trim();
    const to = document.getElementById("journeyTo").value.trim();
    const button = document.getElementById("findRouteButton");
    if (!from || !to) return;

    button.disabled = true;
    button.textContent = "Finding route…";
    lastRoute = null;
    try {
        const route = await showRoute(from, to);
        if (route === null) return;
        lastRoute = route;
        let timingMessage = "Estimated driving time: " + formatTime(route.minutes);
        if (activeAppointmentJourney) {
            const arrival = document.getElementById("journeyArrival").value;
            const arrivalMinutes = Number(arrival.slice(0, 2)) * 60 + Number(arrival.slice(3, 5));
            const leaveMinutes = arrivalMinutes - route.minutes - 15;
            if (leaveMinutes < 0) {
                suggestedDeparture = "00:00";
                timingMessage += ". This appointment may be too soon to reach from the selected starting point, even if you leave at midnight.";
            } else {
                suggestedDeparture = String(Math.floor(leaveMinutes / 60)).padStart(2, "0") + ":" + String(leaveMinutes % 60).padStart(2, "0");
                timingMessage += ". To arrive by " + arrival + ", leave around " + suggestedDeparture + " (includes a 15-minute buffer).";
            }
        }
        document.getElementById("routeResult").innerHTML = `
            <strong>${route.km} km</strong>
            <span>${safeText(timingMessage)}</span>
            <button class="button button-small save-journey-button" id="saveJourney" type="button">${activeAppointmentJourney ? "Save travel plan with appointment" : "Save journey to calendar"}</button>`;
    } finally {
        button.disabled = false;
        button.textContent = "Find my route";
    }
}

function saveJourney() {
    if (lastRoute === null) return;

    const linkedAppointment = activeAppointmentJourney ? findById(appointments, activeAppointmentJourney.id) : null;
    const departure = activeAppointmentJourney ? suggestedDeparture : document.getElementById("journeyDeparture").value;
    const existingPlan = linkedAppointment ? journeys.find(function (item) { return item.appointmentId === linkedAppointment.id; }) : null;
    const travelPlan = {
        id: existingPlan ? existingPlan.id : makeId(),
        from: lastRoute.from,
        to: lastRoute.to,
        km: lastRoute.km,
        minutes: lastRoute.minutes,
        date: document.getElementById("journeyDate").value,
        departure: departure,
        appointmentId: linkedAppointment ? linkedAppointment.id : "",
        repeat: linkedAppointment ? linkedAppointment.repeat || [] : []
    };
    if (existingPlan) journeys[journeys.indexOf(existingPlan)] = travelPlan;
    else journeys.push(travelPlan);
    saveData();
    document.getElementById("savedJourneys").innerHTML = showSavedJourneys();
    renderAgendaNotice();
    checkAppointmentNotifications();
    showMessage(activeAppointmentJourney ? "Travel plan linked to your appointment." : "Journey saved to your calendar.");
}

async function showSavedJourney(id) {
    const journey = findById(journeys, id);
    if (journey === undefined) return;

    if (currentPage !== "journeys") {
        journeyDraft = { showId: id };
        goToPage("journeys");
        return;
    }

    document.getElementById("journeyFrom").value = journey.from;
    document.getElementById("journeyTo").value = journey.to;
    document.getElementById("journeyDate").value = journey.date;
    if (journey.appointmentId) {
        const appointment = findById(appointments, journey.appointmentId);
        if (appointment) {
            activeAppointmentJourney = { id: appointment.id, title: appointment.title, arrival: appointment.start };
            document.getElementById("journeyArrival").value = appointment.start;
        }
    } else {
        document.getElementById("journeyDeparture").value = journey.departure;
    }
    const route = await showRoute(journey.from, journey.to);
    if (route !== null) {
        lastRoute = route;
        let timingMessage = "Estimated driving time: " + formatTime(route.minutes);
        if (activeAppointmentJourney) {
            const arrival = document.getElementById("journeyArrival").value;
            const arrivalMinutes = Number(arrival.slice(0, 2)) * 60 + Number(arrival.slice(3, 5));
            const leaveMinutes = arrivalMinutes - route.minutes - 15;
            if (leaveMinutes < 0) {
                suggestedDeparture = "00:00";
                timingMessage += ". This appointment may be too soon to reach from the selected starting point, even if you leave at midnight.";
            } else {
                suggestedDeparture = String(Math.floor(leaveMinutes / 60)).padStart(2, "0") + ":" + String(leaveMinutes % 60).padStart(2, "0");
                timingMessage += ". To arrive by " + arrival + ", leave around " + suggestedDeparture + " (includes a 15-minute buffer).";
            }
        }
        document.getElementById("routeResult").innerHTML = `
            <strong>${route.km} km</strong>
            <span>${safeText(timingMessage)}</span>
            <button class="button button-small save-journey-button" id="saveJourney" type="button">${activeAppointmentJourney ? "Save travel plan with appointment" : "Save journey to calendar"}</button>`;
    }
}

function deleteJourney(id) {
    if (!confirm("Delete this journey?")) return;
    journeys = journeys.filter(function (item) { return item.id !== id; });
    saveData();
    renderPage();
    showMessage("Journey deleted.");
}

function journeyProgress(journey) {
    const start = new Date(journey.date + "T" + journey.departure + ":00");
    const minutes = Number(journey.minutes) || 1;
    const passed = (new Date() - start) / 60000;
    if (passed < 0) return { percent: 0, text: "Leave in " + formatTime(Math.ceil(-passed)) };
    if (passed >= minutes) return { percent: 100, text: "✓ Arrived" };
    return { percent: Math.round(passed / minutes * 100), text: "On the way · " + Math.ceil(minutes - passed) + " min left" };
}

function progressBar(journey) {
    if (journey.date !== today) return "";
    const progress = journeyProgress(journey);
    return '<div class="progress"><span style="width: ' + progress.percent + '%"></span></div><div class="row-details">' + progress.text + "</div>";
}

function journeyTracker(journey) {
    return '<section class="panel tracker"><h2>🚗 ' + safeText(journey.from) + " → " + safeText(journey.to) + "</h2>" + progressBar(journey) + "</section>";
}

let planMarkers = [];
let planRun = 0;

function dayPlansHtml(dateText) {
    const plans = getAppointments(dateText).filter(function (item) {
        return item.location && !item.done;
    });
    if (plans.length === 0) {
        return '<li class="empty">No appointments with a location on ' + showDate(dateText, { day: "numeric", month: "short" }) + ". Add a location to an appointment in the calendar and it will appear here.</li>";
    }

    let html = "";
    plans.forEach(function (item) {
        const linked = journeys.find(function (trip) { return trip.appointmentId === item.id; });
        html += `
            <li class="row">
                <div class="row-time"><strong>${safeText(item.start)}</strong>${safeText(item.end)}</div>
                <div>
                    <div class="row-title">${safeText(item.title)}</div>
                    <div class="row-details">📍 ${safeText(item.location)}${linked ? " · leave " + safeText(linked.departure) : ""}</div>
                </div>
                <div class="row-actions"><button class="text-button" data-plan-route="${safeText(item.id)}">${linked ? "View travel plan" : "Plan travel"}</button></div>
            </li>`;
    });
    return html;
}

async function showDayPlansOnMap(dateText) {
    if (!journeyMap) return;
    const run = ++planRun;
    planMarkers.forEach(function (marker) { journeyMap.removeLayer(marker); });
    planMarkers = [];
    const points = [];

    for (const item of getAppointments(dateText)) {
        if (!item.location || item.done) continue;
        let lat = Number(item.locationLat);
        let lon = Number(item.locationLon);
        if (!lat || !lon) {
            try {
                const place = await findPlace(item.location);
                lat = place.lat;
                lon = place.lon;
                const saved = findById(appointments, item.id);
                saved.locationLat = lat;
                saved.locationLon = lon;
                saveData();
            } catch (error) {
                continue;
            }
        }
        if (run !== planRun || !journeyMap) return;
        planMarkers.push(L.marker([lat, lon]).addTo(journeyMap).bindPopup("<strong>" + safeText(item.start + " " + item.title) + "</strong><br>" + safeText(item.location)));
        points.push([lat, lon]);
    }
    if (points.length && !routeLine) journeyMap.fitBounds(points, { padding: [40, 40], maxZoom: 15 });
}

document.addEventListener("change", function (event) {
    if (event.target.id !== "journeyDate" || !event.target.value) return;
    document.getElementById("dayPlans").innerHTML = dayPlansHtml(event.target.value);
    showDayPlansOnMap(event.target.value);
});
