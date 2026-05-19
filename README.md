# ✅ Taskify — Smart Task Manager

> **Your intelligent workspace for peak performance.**
> A premium, feature-rich productivity app built with pure HTML, CSS & JavaScript — no frameworks, no bloat.

[![PWA Ready](https://img.shields.io/badge/PWA-Ready-6366f1?style=flat-square&logo=googlechrome&logoColor=white)](https://shields.io)
[![Electron](https://img.shields.io/badge/Desktop-Electron-47848f?style=flat-square&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)](LICENSE)
[![Vanilla JS](https://img.shields.io/badge/Built%20With-Vanilla%20JS-f59e0b?style=flat-square&logo=javascript&logoColor=white)](https://shields.io)

---

## ✨ Features

### 🗂️ Task Management
- Create, edit, and delete tasks with full CRUD operations
- Set **priority levels** (High / Medium / Low) and **categories** (Work, Personal, Study, Health)
- Add **sub-tasks** to break down complex goals
- **Drag & drop** reordering
- Smart **filtering & sorting** by status, priority, category, and due date
- Global **search** across all tasks

### 📊 Dashboard & Analytics
- **Daily progress tracker** with animated circular indicator
- **Weekly activity chart** (Chart.js powered)
- **30-day productivity heatmap**
- Task completion rate, focus time, and category breakdowns

### ⏱️ Focus Tools
- **Pomodoro timer** with customizable session lengths
- **Zen Focus Mode** — full-screen immersive focus environment with:
  - Relaxing Rain, Ocean Waves, Forest Ambience & Music soundscapes
  - Upload your own local audio
  - Active task & sub-task display

### 🗓️ Calendar View
- Full monthly calendar with task dot indicators per day
- Click any day to see and manage tasks for that date
- Month navigation

### 🏆 Gamification
- **XP & levelling system** — earn XP for completing tasks
- **Daily streak tracker** — build momentum day by day
- Confetti animations & level-up celebrations
- Lifetime stats on your profile

### 🔐 Authentication
- Local sign-up / sign-in with email & password
- Password strength indicator
- Simulated Google & GitHub OAuth (mock flow)
- Real Google OAuth 2.0 ready (just plug in your Client ID)

### 🎨 Design
- Sleek **dark & light mode** toggle
- Premium **"Cognitive Flow"** design system
- Glassmorphism cards, smooth micro-animations
- Fully **responsive** — works on mobile, tablet, and desktop

---

## 📲 Install on Mobile (PWA)

Taskify is a fully installable **Progressive Web App**. No app store needed.

1. Host the project on **GitHub Pages** or **Vercel** (free)
2. Open the link in **Chrome (Android)** or **Safari (iOS)**
3. Tap **Add to Home Screen** — Taskify installs like a native app
4. Works **offline** too, thanks to the service worker cache

---

## 🖥️ Desktop App (.exe)

Package Taskify as a native **Windows desktop application** using [Electron](https://www.electronjs.org/).

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS recommended)

### One-click scripts (Windows)
| Script | Action |
|---|---|
| `install_dependencies.bat` | Install Electron & build tools (run once) |
| `run_desktop.bat` | Launch Taskify as a desktop window |
| `build_desktop.bat` | Compile a standalone Windows `.exe` |

After building, find your installer in the `dist/` folder:
- **`Taskify Setup 1.0.0.exe`** — Installable version
- **`Taskify 1.0.0.exe`** — Portable (no install required)

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Structure | HTML5 (Semantic) |
| Styling | Vanilla CSS (custom design system) |
| Logic | Vanilla JavaScript (ES6+) |
| Charts | [Chart.js](https://www.chartjs.org/) |
| Icons | [Boxicons](https://boxicons.com/) |
| Fonts | [Inter](https://fonts.google.com/specimen/Inter) (Google Fonts) |
| Storage | `localStorage` |
| PWA | Service Worker + Web App Manifest |
| Desktop | [Electron](https://www.electronjs.org/) + [electron-builder](https://www.electron.build/) |

---

## 🚀 Quick Start (Local)

```bash
# Just open in a browser — no build step required!
# Double-click index.html, or serve it locally:
npx serve .
```

Then visit `http://localhost:3000`

---

## 📁 Project Structure

```
taskify/
├── index.html              # App shell & UI
├── style.css               # Full design system & component styles
├── script.js               # All application logic
├── sw.js                   # Service Worker (offline caching)
├── manifest.json           # PWA manifest
├── main.js                 # Electron main process
├── package.json            # Node / Electron config
├── *.mp3                   # Zen mode soundscapes
├── install_dependencies.bat
├── run_desktop.bat
└── build_desktop.bat
```

---

## 📄 License

MIT © 2026 Taskify
