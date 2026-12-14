# Help Desk + WorkLog — Windows desktop build

The desktop application is being introduced alongside the existing browser version. The current Help Desk interface remains the initial frontend entry point; WorkLog and the shared data layer will be added in subsequent steps.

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

## Architecture direction

- Tauri 2: Windows desktop shell and native window lifecycle.
- HTML/CSS/JavaScript: shared interface layer, preserving the existing Help Desk frontend.
- SQLite: planned shared persistent storage for tickets, activity intervals, categories, and daily reports.
- WorkLog reminder: planned native always-on-top window. The reminder will require an explicit action and will not silently classify an idle computer period as downtime.

The initial shell does not yet implement the database, system tray, reminder scheduler, or activity tracking. Those are the next development milestones.
