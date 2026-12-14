#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use chrono::Local;
use rusqlite::{params, Connection, OptionalExtension};
use serde::Serialize;
use std::{
    fs,
    path::PathBuf,
    sync::Mutex,
    thread,
    time::Duration,
};
use tauri::{
    AppHandle, Manager, State, WebviewUrl, WebviewWindowBuilder, WindowEvent,
};
use uuid::Uuid;

struct AppState {
    db: Mutex<Connection>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct TimeEntry {
    id: String,
    source: String,
    category: String,
    description: String,
    started_at_ms: i64,
    ended_at_ms: Option<i64>,
}

fn now_ms() -> i64 {
    Local::now().timestamp_millis()
}

fn app_database_path(app: &tauri::App) -> Result<PathBuf, Box<dyn std::error::Error>> {
    let directory = app.path().app_data_dir()?;
    fs::create_dir_all(&directory)?;
    Ok(directory.join("worklog.sqlite"))
}

fn initialize_database(path: &PathBuf) -> Result<Connection, Box<dyn std::error::Error>> {
    let connection = Connection::open(path)?;
    connection.execute_batch(
        "
        PRAGMA foreign_keys = ON;
        PRAGMA journal_mode = WAL;

        CREATE TABLE IF NOT EXISTS time_entries (
            id TEXT PRIMARY KEY NOT NULL,
            source TEXT NOT NULL CHECK (source IN ('worklog', 'helpdesk')),
            ticket_id TEXT,
            category TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            started_at_ms INTEGER NOT NULL,
            ended_at_ms INTEGER,
            last_prompt_ms INTEGER NOT NULL,
            created_at_ms INTEGER NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_time_entries_started
            ON time_entries(started_at_ms);

        CREATE TRIGGER IF NOT EXISTS prevent_second_active_entry_insert
        BEFORE INSERT ON time_entries
        WHEN NEW.ended_at_ms IS NULL
          AND EXISTS (SELECT 1 FROM time_entries WHERE ended_at_ms IS NULL)
        BEGIN
            SELECT RAISE(ABORT, 'An activity is already active');
        END;

        CREATE TRIGGER IF NOT EXISTS prevent_second_active_entry_update
        BEFORE UPDATE OF ended_at_ms ON time_entries
        WHEN NEW.ended_at_ms IS NULL
          AND EXISTS (
              SELECT 1 FROM time_entries
              WHERE ended_at_ms IS NULL AND id <> NEW.id
          )
        BEGIN
            SELECT RAISE(ABORT, 'An activity is already active');
        END;
        "
    )?;
    Ok(connection)
}

fn row_to_entry(row: &rusqlite::Row<'_>) -> rusqlite::Result<TimeEntry> {
    Ok(TimeEntry {
        id: row.get(0)?,
        source: row.get(1)?,
        category: row.get(2)?,
        description: row.get(3)?,
        started_at_ms: row.get(4)?,
        ended_at_ms: row.get(5)?,
    })
}

fn active_entry(connection: &Connection) -> Result<Option<TimeEntry>, String> {
    connection
        .query_row(
            "SELECT id, source, category, description, started_at_ms, ended_at_ms
             FROM time_entries WHERE ended_at_ms IS NULL LIMIT 1",
            [],
            row_to_entry,
        )
        .optional()
        .map_err(|error| error.to_string())
}

fn destroy_reminder(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("reminder") {
        let _ = window.destroy();
    }
}

#[tauri::command]
fn get_active_activity(state: State<'_, AppState>) -> Result<Option<TimeEntry>, String> {
    let connection = state.db.lock().map_err(|error| error.to_string())?;
    active_entry(&connection)
}

#[tauri::command]
fn start_activity(
    app: AppHandle,
    state: State<'_, AppState>,
    category: String,
    description: String,
) -> Result<TimeEntry, String> {
    let category = category.trim().to_string();
    if category.is_empty() {
        return Err("Выбери категорию деятельности.".into());
    }

    let mut connection = state.db.lock().map_err(|error| error.to_string())?;
    let transaction = connection.transaction().map_err(|error| error.to_string())?;
    let now = now_ms();

    transaction
        .execute(
            "UPDATE time_entries SET ended_at_ms = ?1
             WHERE ended_at_ms IS NULL",
            params![now],
        )
        .map_err(|error| error.to_string())?;

    let entry = TimeEntry {
        id: Uuid::new_v4().to_string(),
        source: "worklog".into(),
        category,
        description: description.trim().to_string(),
        started_at_ms: now,
        ended_at_ms: None,
    };

    transaction
        .execute(
            "INSERT INTO time_entries
             (id, source, ticket_id, category, description, started_at_ms, ended_at_ms, last_prompt_ms, created_at_ms)
             VALUES (?1, 'worklog', NULL, ?2, ?3, ?4, NULL, ?4, ?4)",
            params![entry.id, entry.category, entry.description, now],
        )
        .map_err(|error| error.to_string())?;

    transaction.commit().map_err(|error| error.to_string())?;
    destroy_reminder(&app);
    Ok(entry)
}

#[tauri::command]
fn finish_activity(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<Option<TimeEntry>, String> {
    let connection = state.db.lock().map_err(|error| error.to_string())?;
    let Some(mut entry) = active_entry(&connection)? else {
        destroy_reminder(&app);
        return Ok(None);
    };

    let now = now_ms();
    connection
        .execute(
            "UPDATE time_entries SET ended_at_ms = ?1 WHERE id = ?2 AND ended_at_ms IS NULL",
            params![now, entry.id],
        )
        .map_err(|error| error.to_string())?;
    entry.ended_at_ms = Some(now);
    destroy_reminder(&app);
    Ok(Some(entry))
}

#[tauri::command]
fn acknowledge_activity(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let connection = state.db.lock().map_err(|error| error.to_string())?;
    connection
        .execute(
            "UPDATE time_entries SET last_prompt_ms = ?1 WHERE ended_at_ms IS NULL",
            params![now_ms()],
        )
        .map_err(|error| error.to_string())?;
    destroy_reminder(&app);
    Ok(())
}

#[tauri::command]
fn update_active_description(
    state: State<'_, AppState>,
    description: String,
) -> Result<(), String> {
    let connection = state.db.lock().map_err(|error| error.to_string())?;
    connection
        .execute(
            "UPDATE time_entries SET description = ?1 WHERE ended_at_ms IS NULL",
            params![description.trim()],
        )
        .map_err(|error| error.to_string())?;
    Ok(())
}

#[tauri::command]
fn get_today_entries(state: State<'_, AppState>) -> Result<Vec<TimeEntry>, String> {
    let connection = state.db.lock().map_err(|error| error.to_string())?;
    let now = Local::now();
    let start = now.date_naive().and_hms_opt(0, 0, 0)
        .ok_or_else(|| "Не удалось определить начало дня.".to_string())?
        .and_local_timezone(Local)
        .single()
        .ok_or_else(|| "Не удалось определить часовой пояс.".to_string())?
        .timestamp_millis();
    let tomorrow = now.date_naive().succ_opt()
        .ok_or_else(|| "Не удалось определить следующий день.".to_string())?;
    let end = tomorrow.and_hms_opt(0, 0, 0)
        .ok_or_else(|| "Не удалось определить конец дня.".to_string())?
        .and_local_timezone(Local)
        .earliest()
        .ok_or_else(|| "Не удалось определить часовой пояс следующего дня.".to_string())?
        .timestamp_millis();

    let mut statement = connection
        .prepare(
            "SELECT id, source, category, description, started_at_ms, ended_at_ms
             FROM time_entries
             WHERE started_at_ms >= ?1 AND started_at_ms < ?2
             ORDER BY started_at_ms DESC"
        )
        .map_err(|error| error.to_string())?;

    let rows = statement
        .query_map(params![start, end], row_to_entry)
        .map_err(|error| error.to_string())?;

    rows.collect::<Result<Vec<_>, _>>()
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn open_main_window(app: AppHandle, state: State<'_, AppState>) {
    if let Ok(connection) = state.db.lock() {
        let _ = connection.execute(
            "UPDATE time_entries SET last_prompt_ms = ?1 WHERE ended_at_ms IS NULL",
            params![now_ms()],
        );
    }
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.set_focus();
    }
    destroy_reminder(&app);
}

fn start_reminder_scheduler(app: AppHandle) {
    thread::spawn(move || loop {
        thread::sleep(Duration::from_secs(10));

        if app.get_webview_window("reminder").is_some() {
            continue;
        }

        let state = app.state::<AppState>();
        let due = state.db.lock().ok().and_then(|connection| {
            connection
                .query_row(
                    "SELECT last_prompt_ms FROM time_entries
                     WHERE ended_at_ms IS NULL LIMIT 1",
                    [],
                    |row| row.get::<_, i64>(0),
                )
                .optional()
                .ok()
                .flatten()
        });

        if let Some(last_prompt) = due {
            if now_ms() - last_prompt >= 15 * 60 * 1000 {
                let _ = WebviewWindowBuilder::new(
                    &app,
                    "reminder",
                    WebviewUrl::App("reminder.html".into()),
                )
                .title("WorkLog — подтвердите деятельность")
                .inner_size(480.0, 420.0)
                .min_inner_size(480.0, 420.0)
                .resizable(false)
                .minimizable(false)
                .closable(false)
                .always_on_top(true)
                .skip_taskbar(true)
                .center()
                .focused(true)
                .build();
            }
        }
    });
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .setup(|app| {
            let path = app_database_path(app)?;
            let connection = initialize_database(&path)?;
            app.manage(AppState {
                db: Mutex::new(connection),
            });
            start_reminder_scheduler(app.handle().clone());
            Ok(())
        })
        .on_window_event(|window, event| {
            if window.label() == "reminder" {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            get_active_activity,
            start_activity,
            finish_activity,
            acknowledge_activity,
            update_active_description,
            get_today_entries,
            open_main_window
        ])
        .run(tauri::generate_context!())
        .expect("Не удалось запустить Help Desk + WorkLog");
}
