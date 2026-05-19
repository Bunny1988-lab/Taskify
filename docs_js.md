# JavaScript Logic Explanation (script.js)

This document breaks down the logic of `script.js`. This file controls the behavior of the application, managing data storage, user interaction, and dynamic UI updates.

## 1. Global State & DOM Elements
- **`tasks` array:** Reads from `localStorage` on load. If nothing exists, it defaults to an empty array. This is our Single Source of Truth for task data.
- **Filter/Sort Variables:** Tracks what the user currently wants to see (e.g., `currentFilterStatus`, `searchQuery`).
- **`DOM` Object:** Instead of repeatedly using `document.getElementById` throughout the code, we query every important HTML element once at the top and store it in this object. This is a massive performance and organization boost.

## 2. Initialization & Authentication (`init()` & `handleLogin()`)
- **`init()`:** The very first function called. It checks if the user is in `localStorage`. 
  - If no user exists, it immediately stops and shows the Login screen.
  - If a user exists, it populates their avatar, syncs the dashboard date, and runs `renderAll()` to paint the UI.
- **`handleLogin()`:** Triggers when the login form is submitted. It saves the entered name/email to local storage and hides the overlay, then kicks off the UI rendering.

## 3. Core Task Operations (CRUD)
- **`saveTasks()`:** Stringifies the `tasks` array and saves it back to the browser's `localStorage`. Called after *every* change.
- **`handleTaskSubmit(e)`:** Called when the Add/Edit Modal is submitted. 
  - It creates a new task object (with an auto-generated unique `id`, `title`, `date`, `priority`, etc.).
  - If editing, it finds the existing task and updates it.
  - Pushes the task to the array, saves, closes the modal, and re-renders the screen.
- **`deleteTask(id)`:** Uses `Array.filter` to remove a task matching the given ID.
- **`toggleTaskStatus(id)`:** Uses `Array.find` to get the task, flips its `completed` boolean, records a `completedAt` timestamp, and triggers a Toast notification.

## 4. UI Rendering (`renderTasks()` & `renderAll()`)
- **`renderAll()`:** A helper function that triggers UI updates across all views (Tasks, Dashboard, Analytics) simultaneously to keep everything synced.
- **`renderTasks()`:** The heaviest function.
  1. **Filtering:** Takes the master `tasks` array and uses `Array.filter` to remove items that don't match the search query, category dropdown, or priority dropdown.
  2. **Sorting:** Uses `Array.sort` to reorder the filtered array based on date, priority, or alphabetical order.
  3. **Empty State check:** If the final array is empty, it hides the `<ul>` and shows the `#empty-state` container.
  4. **DOM Injection:** Uses `map().join('')` to generate a massive HTML string of all the `<li class="task-item">` elements, and injects it securely into the list.

## 5. Analytics & Dashboard (`updateDashboardStats()` & `initChart()`)
- **Dashboard Calculations:** Reduces the task array to find the total count, completed count, and pending count. Calculates the percentage to update the CSS `--progress` variable on the circular tracker.
- **`initChart()`:** Creates the interactive 7-day line chart on the Analytics page using the `Chart.js` library.
- **`updateChartData()`:** Looks at the last 7 days of dates, scans the `tasks` array to see how many were completed on those specific dates, and pushes that data array into the Chart to render the line.

## 6. Pomodoro Timer Focus Mode
- **Variables:** `pomoTimeLeft` (starts at 1500 seconds for 25 mins), `pomoInterval`.
- **`startPomodoro()`:** Uses `setInterval` to run a function every 1 second (1000ms).
  - Decrements `pomoTimeLeft`.
  - Calculates minutes (`Math.floor(pomoTimeLeft / 60)`) and seconds (`pomoTimeLeft % 60`) to update the display text.
  - Adds the `focus-mode-active` class to the `document.body` to trigger the immersive CSS blackout.
- **`resetPomodoro()`:** Clears the interval, resets the clock to 25:00, and removes the `focus-mode-active` class, returning the app to normal.

## 7. Drag and Drop Support
- Event listeners are attached to the list container for `dragstart`, `dragover`, and `drop`.
- When an item is dropped, the script calculates which element it was dropped above, finds their respective indices in the master `tasks` array, and reorders the array using `Array.splice()`.
