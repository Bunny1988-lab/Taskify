# HTML Structure Explanation (index.html)

This document breaks down the HTML file section by section. The `index.html` file serves as the skeleton of the Smart Task Manager, dictating the layout and structure before any styles or logic are applied.

## 1. Document Setup & Metadata (`<head>`)
- `<!DOCTYPE html>`: Declares this as an HTML5 document.
- `<meta charset="UTF-8">`: Ensures the browser reads text characters correctly.
- `<meta name="viewport" content="...">`: Ensures the application scales correctly on mobile devices.
- `<title>`: Sets the name of the tab in the browser.
- **External Links:** 
  - Imports the `Inter` font from Google Fonts.
  - Imports `Boxicons` for all the UI icons used in the app.
  - Imports `Chart.js` for the analytics graphs.
  - Links to our custom `style.css`.

## 2. Login Overlay (`#login-overlay`)
- This is a full-screen `div` that sits on top of everything else when the user first visits.
- It contains a `<form id="login-form">` where the user inputs their Name and Email.
- It starts with the `hidden` class, but JavaScript removes this if it detects no user data in Local Storage.

## 3. Sidebar Navigation (`<aside class="sidebar">`)
- **Header:** Contains the app logo and title ("Taskify").
- **Navigation (`<nav>`):** Contains links with `data-target` attributes (`dashboard`, `tasks`, `analytics`, `profile`). JavaScript reads these targets to know which view to show.
- **Pomodoro Widget:** A dedicated section (`.pomodoro-widget`) with a timer display (`#pomo-time`) and start/reset buttons.
- **Theme Toggle:** A CSS-styled switch (`#theme-switch`) that toggles Dark Mode.

## 4. Main Content Area (`<main class="main-content">`)
This is the right-side area of the application where the main views render.

### Topbar (`<header class="topbar">`)
- **Search Bar:** An input field to filter tasks globally.
- **Action Buttons:** A "+ New Task" button, a notification bell, and a dynamic User Avatar (`#topbar-avatar`) that updates based on the user's login info.

### Views Container (`.views-container`)
This container holds all the different "pages" of our Single Page Application (SPA). Only one section is visible at a time (controlled by the `.active` class).

#### View 1: Dashboard (`#view-dashboard`)
- Shows a quick summary.
- Contains the `circular-progress` wheel tracking completion percentage.
- Shows total, completed, and pending stat boxes.
- Lists a preview of "Upcoming Tasks".

#### View 2: Tasks (`#view-tasks`)
- **Filters & Sort:** Contains `<select>` dropdowns to filter by status, priority, and category, and to sort the list.
- **Empty State (`#empty-state`):** A hidden container that shows a Boxicon and "Quick Add" chips when there are no tasks in the list.
- **Main Task List (`#main-task-list`):** An empty `<ul>` tag. JavaScript injects all the task `<li>` elements here dynamically.

#### View 3: Analytics (`#view-analytics`)
- Shows overall completion rate and focus time.
- Contains the `category-stats` div where horizontal progress bars are injected based on task categories.
- Contains the `<canvas id="weekly-chart">` where Chart.js renders the 7-day activity graph.

#### View 4: Profile Settings (`#view-profile`)
- Displays the large user avatar, name, and email populated by the Login system.
- Contains buttons to "Logout / Clear Data" and "Enable Notifications".

## 5. Add/Edit Task Modal (`#task-modal`)
- A hidden overlay that acts as a popup form for creating or editing tasks.
- Contains inputs for Title, Due Date, Due Time, Priority, and Category.
- The `id="task-id"` hidden input is used by JavaScript to know if it's editing an existing task or creating a new one.

## 6. Toast Container (`#toast-container`)
- An empty `div` anchored to the bottom-right of the screen. JavaScript creates and appends "Toast" notification bubbles here when tasks are completed or added.

## 7. Script Tag
- `<script src="script.js"></script>`: Placed at the very bottom of the `<body>` so that all HTML elements are loaded by the browser before the JavaScript attempts to interact with them.
