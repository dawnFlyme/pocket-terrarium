use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{
    image::Image,
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Emitter, Manager, PhysicalPosition, State, WebviewWindow,
};

struct ClickThroughState(AtomicBool);

fn position_bottom_right(window: &WebviewWindow) {
    if let Ok(Some(monitor)) = window.current_monitor() {
        let work_area = monitor.work_area();
        let scale = monitor.scale_factor();
        let win_w = (320.0 * scale) as i32;
        let win_h = (360.0 * scale) as i32;
        let margin = (18.0 * scale) as i32;
        let x = work_area.position.x + work_area.size.width as i32 - win_w - margin;
        let y = work_area.position.y + work_area.size.height as i32 - win_h - margin;
        let _ = window.set_position(PhysicalPosition::new(x, y));
    }
}

fn create_tray_icon() -> Image<'static> {
    let size: u32 = 32;
    let mut rgba = vec![0u8; (size * size * 4) as usize];
    for y in 0..size {
        for x in 0..size {
            let dx = x as f32 - 15.5;
            let dy = y as f32 - 17.0;
            let dist = (dx * dx + dy * dy).sqrt();
            let idx = ((y * size + x) * 4) as usize;
            if dist <= 11.5 {
                let is_rim = dist > 9.5;
                if is_rim {
                    rgba[idx] = 215;
                    rgba[idx + 1] = 248;
                    rgba[idx + 2] = 255;
                    rgba[idx + 3] = 240;
                } else {
                    rgba[idx] = 72;
                    rgba[idx + 1] = 196;
                    rgba[idx + 2] = 186;
                    rgba[idx + 3] = 225;
                }
            } else if y >= 3 && y <= 7 && x >= 11 && x <= 20 {
                // 软木塞瓶盖
                rgba[idx] = 194;
                rgba[idx + 1] = 148;
                rgba[idx + 2] = 98;
                rgba[idx + 3] = 255;
            }
        }
    }
    Image::new_owned(rgba, size, size)
}

#[tauri::command]
fn set_click_through(
    window: WebviewWindow,
    state: State<'_, ClickThroughState>,
    enabled: bool,
) -> Result<(), String> {
    window
        .set_ignore_cursor_events(enabled)
        .map_err(|e| e.to_string())?;
    state.0.store(enabled, Ordering::Relaxed);
    let _ = window.emit("click-through-changed", enabled);
    Ok(())
}

#[tauri::command]
fn reset_window_position(window: WebviewWindow) {
    position_bottom_right(&window);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(ClickThroughState(AtomicBool::new(false)))
        .invoke_handler(tauri::generate_handler![
            set_click_through,
            reset_window_position
        ])
        .setup(|app| {
            // macOS 下隐藏 Dock 图标，仅作为桌面常驻挂件与顶部菜单栏图标存在
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            if let Some(window) = app.get_webview_window("main") {
                position_bottom_right(&window);
            }

            let toggle_show =
                MenuItem::with_id(app, "toggle_show", "显示 / 隐藏生态瓶", true, None::<&str>)?;
            let toggle_pass =
                MenuItem::with_id(app, "toggle_pass", "切换鼠标穿透", true, None::<&str>)?;
            let reset_pos =
                MenuItem::with_id(app, "reset_pos", "重置到右下角", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "退出", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&toggle_show, &toggle_pass, &reset_pos, &quit])?;

            TrayIconBuilder::new()
                .icon(create_tray_icon())
                .tooltip("桌角微光 · 桌面生态瓶")
                .menu(&menu)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "toggle_show" => {
                        if let Some(win) = app.get_webview_window("main") {
                            if win.is_visible().unwrap_or(true) {
                                let _ = win.hide();
                            } else {
                                let _ = win.show();
                            }
                        }
                    }
                    "toggle_pass" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let state = app.state::<ClickThroughState>();
                            let next = !state.0.load(Ordering::Relaxed);
                            let _ = win.set_ignore_cursor_events(next);
                            state.0.store(next, Ordering::Relaxed);
                            let _ = win.emit("click-through-changed", next);
                        }
                    }
                    "reset_pos" => {
                        if let Some(win) = app.get_webview_window("main") {
                            position_bottom_right(&win);
                            let _ = win.show();
                        }
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .build(app)?;

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Pocket Terrarium");
}
