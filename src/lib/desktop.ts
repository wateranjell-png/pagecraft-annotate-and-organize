import type { SaveHandle } from './pdf-editor';
import { invoke as nativeInvoke } from '@tauri-apps/api/core';

export const desktopBuild = import.meta.env['VITE_DESKTOP'] === 'true';
type Target = { token: string; name: string };
async function invoke<T>(command: string, args?: Record<string, unknown>) {
  return nativeInvoke<T>(command, args);
}
function handle(target: Target): SaveHandle {
  return {
    name: target.name,
    async getFile() {
      const bytes = await invoke<number[]>('read_document', { token: target.token });
      return new File([new Uint8Array(bytes)], target.name, { type: 'application/pdf' });
    },
    async createWritable() {
      return {
        async write(data: Blob) {
          await invoke('write_document', { token: target.token, bytes: Array.from(new Uint8Array(await data.arrayBuffer())) });
        },
        async close() {},
      };
    },
  };
}
export async function desktopOpen() {
  const targets = await invoke<Target[]>('open_documents');
  return Promise.all(targets.map(async target => {
    const h = handle(target);
    return { file: await h.getFile(), handle: h };
  }));
}
export async function desktopSaveTarget(name: string) {
  const target = await invoke<Target | null>('choose_save_target', { name });
  return target ? handle(target) : null;
}