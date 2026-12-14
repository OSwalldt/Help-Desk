use std::{env, fs, path::PathBuf};

fn ensure_windows_icon() {
    let manifest_dir = PathBuf::from(env::var("CARGO_MANIFEST_DIR").expect("CARGO_MANIFEST_DIR is set"));
    let icon_dir = manifest_dir.join("icons");
    let icon_path = icon_dir.join("icon.ico");

    if icon_path.exists() {
        return;
    }

    fs::create_dir_all(&icon_dir).expect("Unable to create Tauri icon directory");

    // Minimal valid 32x32, 32-bit ICO. A branded icon can replace this later.
    let width: u32 = 32;
    let height: u32 = 32;
    let pixel_bytes = width * height * 4;
    let mask_stride = ((width + 31) / 32) * 4;
    let mask_bytes = mask_stride * height;
    let image_bytes = 40 + pixel_bytes + mask_bytes;
    let image_offset = 6 + 16;

    let mut ico = Vec::with_capacity((image_offset + image_bytes) as usize);

    // ICONDIR
    ico.extend_from_slice(&0u16.to_le_bytes());
    ico.extend_from_slice(&1u16.to_le_bytes());
    ico.extend_from_slice(&1u16.to_le_bytes());

    // ICONDIRENTRY
    ico.push(width as u8);
    ico.push(height as u8);
    ico.push(0);
    ico.push(0);
    ico.extend_from_slice(&1u16.to_le_bytes());
    ico.extend_from_slice(&32u16.to_le_bytes());
    ico.extend_from_slice(&image_bytes.to_le_bytes());
    ico.extend_from_slice(&(image_offset as u32).to_le_bytes());

    // BITMAPINFOHEADER. ICO DIB height includes the XOR and AND masks.
    ico.extend_from_slice(&40u32.to_le_bytes());
    ico.extend_from_slice(&(width as i32).to_le_bytes());
    ico.extend_from_slice(&((height * 2) as i32).to_le_bytes());
    ico.extend_from_slice(&1u16.to_le_bytes());
    ico.extend_from_slice(&32u16.to_le_bytes());
    ico.extend_from_slice(&0u32.to_le_bytes());
    ico.extend_from_slice(&pixel_bytes.to_le_bytes());
    ico.extend_from_slice(&0i32.to_le_bytes());
    ico.extend_from_slice(&0i32.to_le_bytes());
    ico.extend_from_slice(&0u32.to_le_bytes());
    ico.extend_from_slice(&0u32.to_le_bytes());

    // Opaque dark navy pixels (BGRA), followed by a transparent AND mask.
    for _ in 0..(width * height) {
        ico.extend_from_slice(&[0x3B, 0x2B, 0x20, 0xFF]);
    }
    ico.resize(ico.len() + mask_bytes as usize, 0);

    fs::write(&icon_path, ico).expect("Unable to write the default Windows icon");
}

fn main() {
    ensure_windows_icon();
    tauri_build::build();
}
