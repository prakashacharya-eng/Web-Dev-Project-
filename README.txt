DAYROUTE - WEB APPLICATION

DayRoute is a browser-based application made with HTML, CSS and vanilla JavaScript.
It is not a desktop/Tkinter application and does not need VS Code to be used.

RUN LOCALLY
1. Extract the ZIP file.
2. Double-click START_DAYROUTE.bat (do not double-click dayroute\index.html).
3. DayRoute opens in your default browser at http://127.0.0.1:5500/dayroute/.
4. Keep the minimized black server window open while using DayRoute. Close it to stop the local server.

IMPORTANT FOR THE MAP
If the browser address starts with file:/// or File, the map tiles will be blocked by
OpenStreetMap's usage policy because a local file has no normal website referrer. The
launcher opens the same web app through http://127.0.0.1, which supplies the required
web origin/referrer. This is still a web-based HTML/CSS/JavaScript app; the small local
server only serves its files.

The local launcher uses Python's small built-in web server. Python is only used to serve
these website files locally; the application itself runs in your browser.
For use without Python, publish the dayroute folder to a static website host and open its HTTPS URL.

OPENSTREETMAP
The maps use the official OpenStreetMap standard tile endpoint:
https://tile.openstreetmap.org/{z}/{x}/{y}.png
Visible attribution links to OpenStreetMap's copyright/licence page. Use the map normally;
do not bulk-download or prefetch tiles. The public tile service is best-effort and has
usage limits. Read https://operations.osmfoundation.org/policies/tiles/ before public deployment.

APPOINTMENT-BASED TRAVEL PLANNING
1. Add and save an appointment with its destination in the Location field.
2. Open that appointment in the calendar or Home list and choose Plan travel.
3. DayRoute opens the Journey Planner with the appointment destination, date and start time filled in.
4. Enter or confirm the starting point (the usual starting place from Settings is filled automatically).
5. Select Find my route. DayRoute displays the driving distance, estimated duration and a suggested departure time.
6. Save travel plan with appointment. The saved travel plan is linked to that appointment and appears in the calendar as a separate departure event.
7. If the appointment time changes, open Plan travel again and recalculate the route/departure estimate.

The suggested departure includes a 15-minute buffer. Travel times are estimates from the routing service and are not live traffic predictions.

APPOINTMENT REMINDERS
Open Settings > Appointment reminders > Enable browser reminders.
Allow notifications when the browser asks. DayRoute checks every minute and displays a
browser notification about 15 minutes before an appointment or saved journey.
DayRoute must remain open in the browser for these reminders to run. If the browser is
closed, reminders will not run; background push reminders require a hosted service.

SAVED DATA
Appointments, journeys and settings are saved in this browser's localStorage. They are
not automatically synced to another device or browser. Clearing browser site data can
remove the saved information, so export/backup features would be needed for portability.

SAMPLE DECEMBER SCHEDULE
The first time this updated version opens, it adds editable sample appointments for
December 8, 9, 10, 11, 13 and 15, 2026. This includes MCCT exam, FSC exam, DayRoute
viva, pre-exam, main examination, FARARA RIDE project review, study, gym, meals and
personal visits. Sample entries use fixed IDs, so they are added only once and will
not duplicate every time the app opens. You can edit or delete them like any other
appointment. Several appointments can be saved on the same date; use the Day view
or click a date in Month view to see that day's full list.

FIXED WEEKLY ROUTINES
In Add/Edit appointment, tap the days under "Repeat every week", for example Sun and Mon
for a holiday gym session, or Mon-Fri for school. The item then appears on every matching day in Home,
Calendar and reminders. Mark each day's occurrence Done separately. Editing or deleting a routine changes
all of its days.

JOURNEY PROGRESS
Today's journeys show a progress bar: "Leave in ...", "On the way - N min left" and "Arrived". The Home page
shows the current journey at the top and refreshes every minute.

CALENDAR-LINKED JOURNEY PLANNER
The Plan a journey page starts with "From your calendar": every appointment that has a location on the
chosen travel date, with a Plan travel button. The same appointments are pinned on the map. If an earlier
appointment that day also has a location (for example gym before office), it becomes the starting point
of the trip. Calendar chips show a pin for appointments that have a location.

HOME PAGE
Home now shows one "Today's timeline": appointments and journeys in time order with a red "Now" marker,
the live journey tracker, and a short Coming up list. Repeating routines show a streak ("🔥 5 in a row").
