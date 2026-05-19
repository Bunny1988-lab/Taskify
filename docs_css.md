# CSS Styling Explanation (style.css)

This document breaks down how the `style.css` file works. The CSS file implements the "Cognitive Flow" design system, making the app look premium, responsive, and animated.

## 1. CSS Variables (`:root` and `[data-theme="dark"]`)
- **`:root`:** This defines global CSS variables (custom properties) that hold all the colors, spacing, and animations for the Light Theme. By using variables like `var(--cf-brand-secondary)`, we can change a color in one place and it updates everywhere.
- **`[data-theme="dark"]`:** When the `data-theme` attribute on the `<body>` tag changes to "dark" (via JavaScript), these variables override the Light Theme ones. The UI automatically becomes dark without needing to write separate CSS classes for every element.

## 2. Reset & Base Styles
- **`* { box-sizing: border-box; }`:** Ensures padding and borders don't add to the width of elements, making layout math much easier.
- **`body`:** Sets the base font to `Inter`, removes scrollbars (`overflow: hidden` because the `views-container` scrolls instead), and sets up a smooth color transition for when the theme changes.

## 3. Structural Layout (Flexbox & Grid)
- **Sidebar (`.sidebar`):** Fixed width (`260px`), `flex-direction: column` to stack items vertically.
- **Main Content (`.main-content`):** Takes up the rest of the screen space (`flex: 1`) and contains the Topbar and Views Container.
- **Grids:** The dashboard and analytics use CSS Grid (`display: grid; grid-template-columns: repeat(...)`) to perfectly align cards into equal columns.

## 4. Components
- **Cards (`.card`):** Reusable glassmorphic containers. They have a white background (in light mode), rounded corners (`border-radius`), and a subtle box-shadow. On hover, the shadow deepens due to the transition.
- **Buttons (`.btn-primary`, `.btn-outline`):** Styled with specific paddings, border radii, and background colors. They feature hover effects that utilize the `--transition-spring` variable to smoothly lift them up (`transform: translateY(-2px)`).
- **Forms (`.form-group input`):** Styled to look "sunken" with an inner shadow and light border, making them look tactile.

## 5. Task List & Items (`.task-item`)
- **Flexbox Row:** Each task is a flex row that vertically aligns the checkbox, text, and action buttons.
- **Priority Borders:** Uses `.border-high`, `.border-medium`, etc., which are absolutely positioned colored strips on the left side of the card.
- **Strikethrough Animation:** Uses the `::after` pseudo-element on `.task-title`. When a task gets the `.completed` class, the pseudo-element's width expands from 0% to 100%, drawing a line through the text smoothly.

## 6. Focus Mode (`.focus-mode-active`)
- This is an overarching state applied to the `<body>` tag.
- When active, it targets specific elements like `.sidebar-nav` and `.topbar` and changes their `opacity` to `0.1` while blurring them (`filter: blur(8px)`).
- **Pomodoro Widget Target:** It finds the `.pomodoro-widget` and uses `position: fixed; top: 50%; left: 50%;` paired with a massive `scale(1.5)` transform to yank it out of the sidebar and place it floating in the dead center of the screen.

## 7. Modal & Toast Notifications
- **Modal Overlay (`.modal-overlay`):** Uses a dark `rgba` background with `backdrop-filter: blur(4px)` to obscure the app behind it. The inner `.modal-content` card animates sliding up from the bottom.
- **Toast (`.toast`):** Absolute positioned elements at the bottom right. They slide in using `@keyframes slideInRight` and are styled to look like floating glass alerts.

## 8. Responsive Design (`@media` queries)
- These blocks execute only when the screen width drops below specific breakpoints (e.g., `1024px`, `768px`).
- **Tablet/Mobile:** Collapses the dashboard grids into single columns (`grid-template-columns: 1fr`).
- **Sidebar Collapse:** On small screens, it hides the text inside the sidebar (`display: none`) and shrinks the width so only the icons are visible, saving valuable screen real estate.
