import type { Photos } from '@/domain/backup';
import { newId } from '@/domain/ids';
import { pickFile } from '@/ui/files';

/** Photos live in IndexedDB: localStorage only holds about 5 MB. */
const STORE = 'photos';
const SIDE = 900;

const open = () => new Promise<IDBDatabase>((resolve, reject) => {
  const request = indexedDB.open('panchis', 1);
  request.onupgradeneeded = () => request.result.createObjectStore(STORE);
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = work(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request?.result);
      tx.onabort = tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

/** Redrawing the picture makes it small and drops its hidden data, such as the place where it was taken. */
async function shrink(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No canvas');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL('image/jpeg', 0.75);
}

export async function addPhoto(): Promise<string | null> {
  const file = await pickFile('image/*');
  if (!file) return null;
  const id = newId();
  const photo = await shrink(file);
  await run('readwrite', store => store.put(photo, id));
  return id;
}

export const photoUri = async (id: string) => (await run<string | undefined>('readonly', store => store.get(id))) ?? null;
export const removePhoto = async (id: string) => { await run('readwrite', store => store.delete(id)); };
export const clearPhotos = async () => { await run('readwrite', store => store.clear()); };

export async function exportPhotos(ids: string[]): Promise<Photos> {
  const photos: Photos = {};
  for (const id of ids) {
    const photo = await photoUri(id);
    if (photo) photos[id] = photo;
  }
  return photos;
}

export const importPhotos = async (photos: Photos) => {
  await run('readwrite', store => { for (const [id, photo] of Object.entries(photos)) store.put(photo, id); });
};

export async function keepPhotos(ids: string[]) {
  const saved = (await run('readonly', store => store.getAllKeys())) ?? [];
  await run('readwrite', store => { for (const key of saved) if (!ids.includes(String(key))) store.delete(key); });
}
