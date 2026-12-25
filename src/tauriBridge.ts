import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export async function startWindowDrag(): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await getCurrentWindow().startDragging();
  } catch {
    // 忽略非桌面环境错误
  }
}

export async function setClickThrough(enabled: boolean): Promise<boolean> {
  if (!isTauriRuntime()) return false;
  try {
    await invoke('set_click_through', { enabled });
    return true;
  } catch {
    return false;
  }
}

export async function onClickThroughChanged(
  handler: (enabled: boolean) => void
): Promise<() => void> {
  if (!isTauriRuntime()) return () => {};
  try {
    return await listen<boolean>('click-through-changed', (event) => {
      handler(Boolean(event.payload));
    });
  } catch {
    return () => {};
  }
}
