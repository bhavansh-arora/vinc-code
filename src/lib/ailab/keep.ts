/**
 * Keeps a student's own AI in this browser (IndexedDB), under the student's account. Nothing here talks to the server:
 * photos, drawings, sounds and names stay on the computer. An AI that nobody opened for 90 days is removed.
 */
export type OwnMode = 'camera' | 'draw' | 'sound';
export interface KeptExample { x: Float32Array; img?: string; pcm?: Float32Array; pic?: Float32Array }
export interface Kept { id?: number; owner: number; name: string; mode: OwnMode; groups: { name: string; list: KeptExample[] }[]; saved: number; opened: number }
export const KEEP_MOST = 6, KEEP_DAYS = 90;

const open = () => new Promise<IDBDatabase>((yes, no) => {
  const r = indexedDB.open('vinc-ailab', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('labs', { keyPath: 'id', autoIncrement: true }).createIndex('owner', 'owner'); };
  r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked'));
});
async function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await open();
  try { return await new Promise((yes, no) => { const t = db.transaction('labs', mode), r = work(t.objectStore('labs')); t.oncomplete = () => yes(r ? r.result : undefined); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); }
}
/** Removes what is too old, whoever made it, and lists this student's own, the newest first. */
export async function listKept(owner: number): Promise<Kept[]> {
  const old = Date.now() - KEEP_DAYS * 864e5;
  await run('readwrite', s => { const c = s.openCursor(); c.onsuccess = () => { const at = c.result; if (!at) return; if ((at.value as Kept).opened < old) at.delete(); at.continue(); }; });
  return ((await run<Kept[]>('readonly', s => s.index('owner').getAll(owner))) ?? []).sort((a, b) => b.saved - a.saved);
}
export const putKept = async (k: Kept) => Number(await run('readwrite', s => s.put(k)));
export const dropKept = async (id: number) => { await run('readwrite', s => { s.delete(id); }); };
