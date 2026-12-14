# Help Desk + WorkLog — Windows desktop build

The development branch contains the existing Help Desk browser application, a browser-capable WorkLog module, and an optional Tauri desktop shell.

## Browser preview

The WorkLog page can be previewed directly in a browser without installing Node.js, Rust, or a desktop application:

- Open `worklog.html` from the branch preview.
- Activity records are saved in this browser's local storage.
- The browser reminder appears inside the WorkLog page after 15 minutes. It cannot force itself above other desktop applications.
- Browser preview data is separate from the Tauri desktop database and from the Help Desk request list.

## Windows desktop development

For the optional native desktop shell:

- Windows 10/11
- Node.js (LTS)
- Rust stable with the MSVC toolchain
- Microsoft C++ Build Tools
- WebView2 Runtime

```powershell
npm install
npm run tauri dev
```

Production build:

```powershell
npm run tauri build
```

## Implemented

- Existing Help Desk page remains available.
- Shared navigation between Help Desk and WorkLog.
- Browser WorkLog: start, switch, finish, and view today's activity records.
- Browser records persist in local storage on the current browser and device.
- Browser reminder overlay after 15 minutes of an unconfirmed activity.
- Native Tauri backend with SQLite in the application's Windows app-data directory.
- Native always-on-top reminder after 15 minutes.
- Database-level guard against multiple active records.

## Not implemented yet

- System tray and launch-at-login.
- Connecting Help Desk ticket lifecycle and ticket actions to WorkLog records.
- Manual creation and correction of past intervals.
- Idle detection suggestions.
- Daily report (ЕО) generation and configurable rounding.
- Automatic ticket archiving.

The browser mode is intended for quick interface and workflow testing. The native Windows build remains necessary for guaranteed system-level always-on-top reminders.
