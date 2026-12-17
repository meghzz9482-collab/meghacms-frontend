# CollegeDesk Frontend

Plain HTML / CSS / JS (no build step). Light sky + slate theme. Works with the CollegeDesk Spring Boot backend.

## Run locally
1. Start the backend (`mvn spring-boot:run` -> http://localhost:8080). The H2 database is created and filled with demo data automatically.
2. Serve this folder (do NOT open the files by double-clicking; cookies need http):
   ```bash
   npx serve .        # or use VS Code "Live Server"
   ```
3. Open the URL it prints (e.g. http://localhost:3000) and sign in.

Demo logins: `admin / Admin@123`, `faculty1 / Faculty@123`, `student1 / Student@123`.

## Where to change the backend address
`js/config.js` -> `API_BASE`. Every page uses the single client in `js/api.js` (`credentials: 'include'`).

## Deploy to Vercel
1. Deploy the backend first (Render / Railway / any Java host) and note its URL.
2. **Easiest (recommended):** edit `vercel.json`, replace `YOUR-BACKEND-URL`, and set `API_BASE: ''` in `js/config.js`.
   The browser then talks only to your Vercel domain, so the session cookie works with default backend settings.
   On the backend set `CORS_ORIGINS=https://your-app.vercel.app`.
3. Alternative: set `API_BASE` to the backend URL and run the backend with
   `COOKIE_SAMESITE=none`, `COOKIE_SECURE=true`, `CORS_ORIGINS=https://your-app.vercel.app`.
4. Push this folder to GitHub, import it in Vercel (Framework preset: "Other", no build command, output dir = root).

## Structure
```
index.html          login (student / faculty / admin tabs), sign up, forgot password
app.html            app shell (sidebar, header)
css/styles.css      design system
js/config.js        API_BASE
js/api.js           fetch wrapper
js/ui.js            modal, toast, badges, icons
js/resources.js     one config object per page (columns, form fields, permissions) + sidebar menu
js/pages.js         dashboards, generic table/form, bulk attendance, user management
js/app.js           router and shell
```
To add a new list page, add an entry to `R` and `NAV` in `js/resources.js`.

## What each role sees
- **Admin:** everything, plus user approvals/creation (`Users`).
- **Faculty:** own timetable, students, attendance (incl. bulk marking), exams, results, assignments, leave approvals, announcements.
- **Student:** own dashboard, timetable, attendance, results, hall tickets, fees, assignments, leave requests.
The backend enforces the same rules; the UI only hides what you cannot use.

---
## What's new (v2)
- **Dark mode** (moon icon) and **language** switch (English / हिन्दी / ಕನ್ನಡ - menus, headings and main labels).
- **Notification bell** with unread count, and "Mark all read".
- **Charts** on the dashboards (plain SVG, no library).
- **Export CSV** (opens in Excel) and **Print / Save as PDF** on every table; printable **hall tickets** and **fee receipts**.
- **Attendance report** (faculty/admin): students below a chosen percentage.
- **Bulk marks entry** (Results page).
- **My profile** page (edit name and phone).
- **Study materials** (upload / download) and **assignment submissions** with grading.
- **Pay online** button on unpaid fees (needs the backend `PAYMENT_MODE`).
- **Audit log** page (admin).
- Password-reset email links open the reset form directly.

Files added: `js/extras.js` (features), `js/dashboard.js` (dashboards).

## v2.1
- **Department-wise records** (admin and faculty): Students, Faculty, Attendance, Results, Fees, Hall tickets, Leave requests, Timetable, Assignments, Exams, Courses, Sections and Subjects now have a department filter and are grouped under department headings. Export and Print follow the filter.
- **Weekly timetable grid** (Mon-Sat) with a "List view" switch. Students see their own section, faculty their own classes, admin picks a section.
- **Student pages** show summary cards (attendance %, average score, fees due) and friendly messages when there is no data yet.
- **Users page**: department filter and an "Add demo records" button for students (demos only).
- A red banner appears if the backend running is an older version.

## v2.2 - bulk upload
- **Bulk upload** page (admin and faculty) and an **Import CSV** button on the Events, Calendar, Timetable, Exams, Results, Hall tickets, Attendance and Fees pages, plus **Import users CSV** on the Users page.
  Download a template, fill it in Excel, save as CSV, import. The preview shows which rows are valid, which already exist (skipped) and which have problems (with the row number and reason).
- **Issue hall tickets** (Hall tickets page, admin): issues tickets to every student of an exam's department in one click.
- **Study materials**: faculty upload, students of the subject's department download; they get a notification on upload. Faculty/admin can filter by department and subject.
Files: `js/import.js`.

## v2.3
- **Excel templates (.xlsx)** for every bulk upload. They open as a normal spreadsheet in Excel; fill the "Data" sheet and import the same file. CSV still works. Excel dates and times are read correctly (serial numbers are converted, no timezone shifts). The Excel reader (SheetJS 0.18.5) is loaded from cdnjs only when you use it, so an internet connection is needed for .xlsx; CSV works offline.
- **Add faculty / Add student** buttons on the Faculty and Students pages (admin). The form creates the sign-in and the profile together, pre-fills a strong password, and shows the sign-in details once so you can share them. Admins can also **edit** (department, designation, phone, employee code / USN, section, semester) and **delete** accounts there, or **import many from a file**.
- The Users page "Add user" uses the same form.

## Logo
The logo files are in `assets/` (`logo-icon.svg`, `logo.svg`, `logo-dark.svg`, PNG versions for documents). The login page, sidebar, browser tab icon and every printed document use them.
