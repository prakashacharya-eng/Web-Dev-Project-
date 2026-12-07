DAYROUTE – Daily Journey and Activity Planner

INTRODUCTION

DayRoute is a web-based application developed using HTML, CSS and JavaScript. It helps users manage their daily activities, appointments and travel plans in one place.

Users can add appointments, create weekly routines, view their schedules in a calendar and plan journeys to different locations.

The application runs in a web browser and does not require a desktop application.

TECHNOLOGIES USED

--> HTML – Used to create the structure of the application.
--> CSS – Used to design the pages and layout.
--> JavaScript – Used to handle application features and user interactions.
--> OpenStreetMap – Used to display maps.
--> Python – Used only to run a local server when opening the application.

HOW TO RUN THE APPLICATION

1. Extract the project ZIP file.
2. Open the extracted folder.
3. Double-click START_DAYROUTE.bat.
4. The application will open in your default browser.
5. Keep the server window open while using the application.

The application normally opens at:

http://127.0.0.1:5500/dayroute/

NOTE: Do not open dayroute/index.html directly. Use the BAT file so that the map can load correctly.

MAIN FEATURES

1. HOME PAGE

--> Displays the day's appointments and travel plans.
--> Shows upcoming activities.
--> Displays a timeline of daily activities.
--> Shows the current journey status.

2. APPOINTMENT MANAGEMENT

--> Add new appointments with a title, date, time and location.
--> Edit or delete existing appointments.
--> View appointments from the Home page and Calendar.
--> Manage multiple appointments on the same day.

3. CALENDAR

--> View schedules using the calendar.
--> Switch between Month and Day views.
--> Select a date to see its appointments.
--> View travel plans along with other scheduled activities.

4. JOURNEY PLANNER

--> Enter a starting location and destination.
--> View both locations on the map.
--> Calculate the distance and estimated travel time.
--> Get a suggested departure time based on the appointment schedule.
--> Save a travel plan with an appointment.

5. WEEKLY ROUTINES

--> Create activities that repeat on selected days of the week.
--> Add regular activities such as studying and exercising.
--> Mark each day's activity as completed.

6. APPOINTMENT REMINDERS

--> Enable browser notifications from Settings.
--> Receive reminders before scheduled appointments and journeys.
--> Notifications work while DayRoute is open in the browser.

7. JOURNEY PROGRESS

--> View the time remaining before departure.
--> Track the estimated remaining journey time.
--> See when a journey is marked as arrived.

PLANNING TRAVEL FOR AN APPOINTMENT

DayRoute also allows users to plan a journey directly from an appointment.

1. Add an appointment and enter its destination in the Location field.
2. Open the appointment from the Home page or Calendar.
3. Select Plan travel.
4. Confirm the starting location.
5. Select Find my route.
6. Check the distance, estimated duration and suggested departure time.
7. Save the travel plan with the appointment.

The travel plan will also appear in the calendar.

MAP INFORMATION

DayRoute uses OpenStreetMap to display map information.

--> Map tiles are loaded from the OpenStreetMap tile service.
--> The map includes attribution to OpenStreetMap.
--> The map works through the local server started by START_DAYROUTE.bat.
--> An internet connection is required to load map tiles and routing information.

OpenStreetMap tile usage policy:
https://operations.osmfoundation.org/policies/tiles/

DATA STORAGE

DayRoute stores appointments, journeys and settings in the browser's localStorage.

--> Data remains available in the same browser.
--> Data is not automatically shared between devices.
--> Clearing browser data may remove saved information.

SAMPLE DATA

The project includes some sample appointments for December 2026 to demonstrate how the calendar and appointment features work.

--> Sample appointments can be edited or deleted.
--> They are added only once and do not duplicate every time the application opens.

IMPORTANT NOTES

--> DayRoute is a browser-based web application.
--> HTML, CSS and JavaScript are used to develop the application.
--> Python is only required for running the local server.
--> An internet connection is required for online map and routing services.
--> Travel duration is an estimate and does not represent live traffic conditions.
--> Browser reminders require the application to remain open.