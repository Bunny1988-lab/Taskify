const { app, BrowserWindow, nativeTheme, shell } = require('electron');
const path = require('path');
const url = require('url');

// Keep a global reference of the window object to prevent garbage collection
let mainWindow;

function createWindow() {
    // Enable dark mode to match Taskify's default dark theme
    nativeTheme.themeSource = 'dark';

    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        minWidth: 900,
        minHeight: 600,
        title: 'Taskify',
        icon: path.join(__dirname, 'build', 'icon.ico'),
        autoHideMenuBar: true,        // Hides the native menu bar for a clean app feel
        backgroundColor: '#09090b',   // Matches --cf-bg-base dark background
        show: false,                  // Don't show until ready to prevent flash
        webPreferences: {
            nodeIntegration: false,   // Security best practice
            contextIsolation: true,   // Security best practice
            devTools: process.env.NODE_ENV === 'development',
            // Allow local audio files (for Zen mode soundscapes)
            webSecurity: false
        }
    });

    // Load the main HTML file
    mainWindow.loadURL(url.format({
        pathname: path.join(__dirname, 'index.html'),
        protocol: 'file:',
        slashes: true
    }));

    // Show window gracefully once fully loaded (prevents white flash)
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        // Animate window appearance
        mainWindow.setOpacity(0);
        let opacity = 0;
        const fadeIn = setInterval(() => {
            opacity += 0.05;
            mainWindow.setOpacity(Math.min(opacity, 1));
            if (opacity >= 1) clearInterval(fadeIn);
        }, 15);
    });

    // Open external links in the default browser, not in the app
    mainWindow.webContents.setWindowOpenHandler(({ url: linkUrl }) => {
        if (linkUrl.startsWith('http')) {
            shell.openExternal(linkUrl);
        }
        return { action: 'deny' };
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// ===== App Lifecycle =====
app.whenReady().then(() => {
    createWindow();

    // macOS: Re-create window when clicking dock icon with no windows open
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

// Quit when all windows are closed (except on macOS)
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// ===== Security: Prevent new windows from opening =====
app.on('web-contents-created', (event, contents) => {
    contents.on('will-navigate', (navigationEvent, navigationUrl) => {
        const parsedUrl = new URL(navigationUrl);
        if (parsedUrl.origin !== 'null' && !navigationUrl.startsWith('file://')) {
            navigationEvent.preventDefault();
        }
    });
});
