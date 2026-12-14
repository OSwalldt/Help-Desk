# Help Desk + WorkLog — Windows desktop build

The desktop branch adds a Windows application shell alongside the existing browser version. The Help Desk page remains available, and the first WorkLog activity-tracking screen is now included.

## Requirements

- Windows 10/11
- Node.js (LTS)
- Rust stable with the MSVC toolchain
- Microsoft C++ Build Tools
- WebView2 Runtime

## Development

```powershell
npm install
npm run tauri dev
```

## Production build

```powershell
npm run tauri build
```

The Vite build is written to `dist/`. Tauri packages that frontend into a Windows desktop application.

## Implemented in this branch

- Tauri 2 desktop shell with the existing Help Desk page.
- Shared navigation between Help Desk and WorkLog.
- Local SQLite database stored in the application's Windows app-data directory.
- WorkLog activity start, switch, and finish operations.
- A database-level guard that prevents more than one active time entry.
- A native always-on-top reminder after 15 minutes of an unconfirmed activity.
- Reminder actions: continue, update description, switch to the main window, or finish the activity.
- The reminder window cannot be closed or minimized through its window controls; it is dismissed only by choosing an action.

## Not implemented yet

- System tray and launch-at-login.
- Connecting Help Desk ticket lifecycle and ticket actions to SQLite time entries.
- Manual creation and correction of past intervals.
- Idle detection suggestions.
- Daily report (ЕО) generation and configurable rounding.
- Automatic ticket archiving.

The code has not yet been compiled or run on Windows in this development session. The first local build is required to validate the native Tauri window APIs and the Windows toolchain before adding more features.
