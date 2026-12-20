import { describe, it, expect, vi, beforeEach } from 'vitest';
const invoke = vi.hoisted(() => vi.fn());
vi.mock('@tauri-apps/api/core', () => ({ invoke }));
import { desktopOpen, desktopSaveTarget } from '@/lib/desktop';
describe('デスクトップのファイル操作', () => {
  beforeEach(() => invoke.mockReset());
  it('複数のPDFを開き、選んだファイルのトークンで元のPDFに保存する', async () => {
    invoke.mockResolvedValueOnce([{ token: 'first', name: '元.pdf' }, { token: 'second', name: '別.pdf' }]);
    invoke.mockResolvedValueOnce([37, 80, 68, 70]).mockResolvedValueOnce([37, 80, 68, 70]);
    const items = await desktopOpen();
    expect(items.map(item => item.file.name)).toEqual(['元.pdf', '別.pdf']);
    const writable = await items[0]!.handle.createWritable();
    const data = { arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer } as Blob;
    await writable.write(data);
    expect(invoke).toHaveBeenLastCalledWith('write_document', { token: 'first', bytes: [1, 2, 3] });
  });
  it('名前を付けて保存で選んだ名前を使い、キャンセル時は保存しない', async () => {
    invoke.mockResolvedValueOnce({ token: 'new', name: 'まとめ.pdf' });
    const target = await desktopSaveTarget('まとめ.pdf');
    expect(target?.name).toBe('まとめ.pdf');
    expect(invoke).toHaveBeenCalledWith('choose_save_target', { name: 'まとめ.pdf' });
    invoke.mockResolvedValueOnce(null);
    expect(await desktopSaveTarget('取消.pdf')).toBeNull();
    expect(invoke).not.toHaveBeenCalledWith('write_document', expect.anything());
  });
});