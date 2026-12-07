function appointmentRow(appointment) {
    const id = safeText(appointment.id);
    let details = appointment.location || appointment.category;
    if (appointment.date !== today) {
        details = showDate(appointment.date, { day: "numeric", month: "short" }) + " · " + details;
    }
    const linkedJourney = journeys.find(function (item) { return item.appointmentId === appointment.id; });
    const routeButton = appointment.location ? `<button class="text-button" data-plan-route="${id}">${linkedJourney ? "View travel plan" : "Plan travel"}</button>` : "";
    if (appointment.repeat && appointment.repeat.length) {
        details += " · ↻ " + repeatText(appointment.repeat);
        const streak = streakOf(findById(appointments, appointment.id));
        if (streak > 1) details += " · 🔥 " + streak + " in a row";
    }
    if (linkedJourney) details += " · " + linkedJourney.km + " km · leave " + linkedJourney.departure;

    return `
        <li class="row">
            <div class="row-time"><strong>${safeText(appointment.start)}</strong>${safeText(appointment.end)}</div>
            <div>
                <div class="row-title ${appointment.done ? "done" : ""}">${safeText(appointment.title)}</div>
                <div class="row-details">${safeText(details)}</div>
            </div>
            <div class="row-actions">
                ${routeButton}
                <button class="text-button" data-complete="${id}" data-date="${safeText(appointment.date)}">${appointment.done ? "Undo" : "Done"}</button>
                <button class="text-button" data-edit-appointment="${id}">Edit</button>
                <button class="text-button delete" data-delete-appointment="${id}">Delete</button>
            </div>
        </li>`;
}

function openAppointmentForm(id, dateText) {
    const item = findById(appointments, id) || {
        id: "", title: "", date: dateText || today, category: "Study",
        start: "09:00", end: "10:00", location: "", locationLat: "", locationLon: "", notes: ""
    };

    document.getElementById("appointmentId").value = item.id;
    document.getElementById("appointmentDialogTitle").textContent = item.id ? "Edit appointment" : "Add appointment";
    document.getElementById("appointmentTitle").value = item.title;
    document.getElementById("appointmentDate").value = item.date;
    document.getElementById("appointmentCategory").value = item.category;
    document.getElementById("appointmentStart").value = item.start;
    document.getElementById("appointmentEnd").value = item.end;
    document.getElementById("appointmentLocation").value = item.location;
    document.getElementById("appointmentLocationLat").value = item.locationLat || "";
    document.getElementById("appointmentLocationLon").value = item.locationLon || "";
    document.getElementById("appointmentNotes").value = item.notes;
    document.getElementById("appointmentRepeatBox").innerHTML = repeatDaysHtml("appointmentRepeat", item.repeat || []);
    document.getElementById("appointmentDelete").hidden = item.id === "";
    document.getElementById("appointmentError").textContent = "";
    document.getElementById("appointmentDialog").showModal();
}

function saveAppointment(event) {
    event.preventDefault();

    const id = document.getElementById("appointmentId").value;
    const title = document.getElementById("appointmentTitle").value.trim();
    const date = document.getElementById("appointmentDate").value;
    const start = document.getElementById("appointmentStart").value;
    const end = document.getElementById("appointmentEnd").value;
    const error = document.getElementById("appointmentError");

    if (title === "") {
        error.textContent = "Please enter a title.";
        return;
    }
    if (end <= start) {
        error.textContent = "The end time must be after the start time.";
        return;
    }

    const old = findById(appointments, id);
    const appointment = {
        id: id || makeId(),
        title: title,
        date: date,
        start: start,
        end: end,
        category: document.getElementById("appointmentCategory").value,
        location: document.getElementById("appointmentLocation").value.trim(),
        locationLat: document.getElementById("appointmentLocationLat").value,
        locationLon: document.getElementById("appointmentLocationLon").value,
        notes: document.getElementById("appointmentNotes").value.trim(),
        done: old ? old.done : false,
        repeat: readRepeat("appointmentRepeat"),
        doneDates: old && old.doneDates ? old.doneDates : []
    };

    if (old) {
        appointments[appointments.indexOf(old)] = appointment;
    } else {
        appointments.push(appointment);
    }

    saveData();
    document.getElementById("appointmentDialog").close();
    calendarDate = date;
    renderPage();
    showMessage(old ? "Appointment updated." : "Appointment added.");
    checkAppointmentNotifications();
}

function toggleDone(id, dateText) {
    const appointment = findById(appointments, id);
    if (appointment.repeat && appointment.repeat.length) {
        const dates = appointment.doneDates || [];
        appointment.doneDates = dates.includes(dateText) ? dates.filter(function (d) { return d !== dateText; }) : dates.concat(dateText);
    } else {
        appointment.done = !appointment.done;
    }
    saveData();
    renderPage();
}

function deleteAppointment(id) {
    if (!confirm("Delete this appointment?")) return;

    appointments = appointments.filter(function (item) {
        return item.id !== id;
    });
    saveData();
    document.getElementById("appointmentDialog").close();
    renderPage();
    showMessage("Appointment deleted.");
}

function planRouteFor(id) {
    const appointment = findById(appointments, id);
    if (!appointment || !appointment.location) {
        showMessage("Add an appointment location before planning travel.");
        return;
    }

    const existingPlan = journeys.find(function (item) { return item.appointmentId === appointment.id; });
    const earlier = getAppointments(appointment.date).filter(function (item) {
        return item.location && item.id !== appointment.id && item.end <= appointment.start;
    });
    const previous = earlier[earlier.length - 1];
    journeyDraft = {
        appointmentId: appointment.id,
        appointmentTitle: appointment.title,
        from: previous ? previous.location : "",
        fromTitle: previous ? previous.title : "",
        to: appointment.location,
        date: appointment.date,
        arrival: appointment.start,
        departure: existingPlan ? existingPlan.departure : "",
        showId: existingPlan ? existingPlan.id : null
    };
    goToPage("journeys");
}


let appointmentLocationMap = null;
let appointmentLocationMarker = null;
let selectedAppointmentPlace = null;

function openLocationPicker() {
    const dialog = document.getElementById("locationPickerDialog");
    const currentName = document.getElementById("appointmentLocation").value.trim();
    const lat = Number(document.getElementById("appointmentLocationLat").value);
    const lon = Number(document.getElementById("appointmentLocationLon").value);

    selectedAppointmentPlace = null;
    if (appointmentLocationMarker) {
        appointmentLocationMap && appointmentLocationMap.removeLayer(appointmentLocationMarker);
        appointmentLocationMarker = null;
    }
    document.getElementById("useAppointmentLocation").disabled = true;
    document.getElementById("locationPickerStatus").textContent = location.protocol === "file:" ? "For the map to work, close this page and open START_DAYROUTE.bat from the extracted project folder." : "Search for a place or click the map to choose a location.";
    document.getElementById("locationSearchInput").value = currentName;
    dialog.showModal();

    if (location.protocol === "file:") {
        document.getElementById("locationPickerStatus").textContent = "Open START_DAYROUTE.bat from the extracted folder first. OpenStreetMap cannot load from a file:// page.";
        return;
    }
    if (typeof L === "undefined") {
        document.getElementById("locationPickerStatus").textContent = "The map library could not load. Check your internet connection.";
        return;
    }

    if (!appointmentLocationMap) {
        appointmentLocationMap = L.map("appointmentLocationMap").setView([27.7172, 85.3240], 12);
        const pickerTiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL)'
        }).addTo(appointmentLocationMap);
        pickerTiles.on("tileerror", function () {
            document.getElementById("locationPickerStatus").textContent = location.protocol === "file:" ? "Open START_DAYROUTE.bat to load the OpenStreetMap map." : "Map tiles could not load. Check your internet connection and try again.";
        });

        appointmentLocationMap.on("click", function (event) {
            setAppointmentMapPin(event.latlng.lat, event.latlng.lng, "Selected map location");
            reverseAppointmentLocation(event.latlng.lat, event.latlng.lng);
        });
    }

    setTimeout(function () {
        appointmentLocationMap.invalidateSize();
        if (Number.isFinite(lat) && Number.isFinite(lon) && lat !== 0 && lon !== 0) {
            appointmentLocationMap.setView([lat, lon], 16);
            setAppointmentMapPin(lat, lon, currentName || "Selected location");
        }
    }, 180);
}

function setAppointmentMapPin(lat, lon, label) {
    selectedAppointmentPlace = { lat: Number(lat), lon: Number(lon), label: label || "Selected location" };
    if (appointmentLocationMarker) {
        appointmentLocationMarker.setLatLng([lat, lon]);
    } else {
        appointmentLocationMarker = L.marker([lat, lon], { draggable: true }).addTo(appointmentLocationMap);
        appointmentLocationMarker.on("dragend", function () {
            const point = appointmentLocationMarker.getLatLng();
            reverseAppointmentLocation(point.lat, point.lng);
        });
    }
    appointmentLocationMarker.bindPopup(safeText(selectedAppointmentPlace.label)).openPopup();
    document.getElementById("useAppointmentLocation").disabled = false;
    document.getElementById("locationPickerStatus").textContent = selectedAppointmentPlace.label;
}

async function searchAppointmentLocation(event) {
    event.preventDefault();
    const query = document.getElementById("locationSearchInput").value.trim();
    const status = document.getElementById("locationPickerStatus");
    if (!query) {
        status.textContent = "Enter a place name to search.";
        return;
    }

    status.textContent = "Searching for the place…";
    try {
        const response = await fetch("https://photon.komoot.io/api/?limit=5&lang=en&q=" + encodeURIComponent(query + ( /nepal/i.test(query) ? "" : ", Nepal")));
        if (!response.ok) throw new Error("Place search is temporarily unavailable.");
        const data = await response.json();
        const features = data.features || [];
        const place = features.find(function (item) {
            return item.properties && item.properties.country === "Nepal";
        }) || features[0];
        if (!place) throw new Error("No matching place found. Try adding the city or area.");

        const coordinates = place.geometry.coordinates;
        const properties = place.properties || {};
        const label = [properties.name, properties.city || properties.locality, properties.state, properties.country]
            .filter(function (value, index, list) { return value && list.indexOf(value) === index; })
            .join(", ") || query;
        appointmentLocationMap.setView([coordinates[1], coordinates[0]], 16);
        setAppointmentMapPin(coordinates[1], coordinates[0], label);
    } catch (error) {
        status.textContent = error.message || "Could not search for that place.";
    }
}

async function reverseAppointmentLocation(lat, lon) {
    const status = document.getElementById("locationPickerStatus");
    status.textContent = "Finding the address…";
    try {
        const response = await fetch("https://photon.komoot.io/reverse?lat=" + encodeURIComponent(lat) + "&lon=" + encodeURIComponent(lon) + "&lang=en");
        if (!response.ok) throw new Error("Address lookup unavailable.");
        const data = await response.json();
        const place = data.features && data.features[0];
        const properties = place ? place.properties || {} : {};
        const label = [properties.name, properties.city || properties.locality, properties.state, properties.country]
            .filter(function (value, index, list) { return value && list.indexOf(value) === index; })
            .join(", ") || (lat.toFixed(5) + ", " + lon.toFixed(5));
        setAppointmentMapPin(lat, lon, label);
    } catch (error) {
        setAppointmentMapPin(lat, lon, lat.toFixed(5) + ", " + lon.toFixed(5));
    }
}

function useAppointmentLocation() {
    if (!selectedAppointmentPlace) return;
    document.getElementById("appointmentLocation").value = selectedAppointmentPlace.label;
    document.getElementById("appointmentLocationLat").value = selectedAppointmentPlace.lat;
    document.getElementById("appointmentLocationLon").value = selectedAppointmentPlace.lon;
    document.getElementById("locationPickerDialog").close();
}

function closeLocationPicker() {
    document.getElementById("locationPickerDialog").close();
}

document.addEventListener("input", function (event) {
    if (event.target.id === "appointmentLocation") {
        document.getElementById("appointmentLocationLat").value = "";
        document.getElementById("appointmentLocationLon").value = "";
    }
});

function streakOf(routine) {
    let streak = 0;
    for (let i = 0; i < 60; i++) {
        const day = new Date();
        day.setDate(day.getDate() - i);
        const text = getDateString(day);
        if (!occursOn(routine, text)) continue;
        if ((routine.doneDates || []).includes(text)) streak++;
        else if (i > 0) break;
    }
    return streak;
}
