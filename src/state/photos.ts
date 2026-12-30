import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { launchImageLibraryAsync } from 'expo-image-picker';

import type { Photos } from '@/domain/backup';
import { newId } from '@/domain/ids';

const SIDE = 900;
const PREFIX = 'data:image/jpeg;base64,';

const folder = () => {
  const dir = new Directory(Paths.document, 'album');
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
};
const fileOf = (id: string) => new File(folder(), `${id}.jpg`);

/** Saving again makes the picture small and drops its hidden data, such as the place where it was taken. */
export async function addPhoto(): Promise<string | null> {
  const picked = await launchImageLibraryAsync({ mediaTypes: ['images'] });
  const asset = picked.canceled ? null : picked.assets[0];
  if (!asset) return null;
  const context = ImageManipulator.manipulate(asset.uri);
  if (Math.max(asset.width, asset.height) > SIDE) context.resize(asset.width >= asset.height ? { width: SIDE } : { height: SIDE });
  const saved = await (await context.renderAsync()).saveAsync({ compress: 0.75, format: SaveFormat.JPEG });
  const id = newId();
  await new File(saved.uri).move(fileOf(id));
  return id;
}

export async function photoUri(id: string): Promise<string | null> {
  const file = fileOf(id);
  return file.exists ? file.uri : null;
}
export async function removePhoto(id: string) {
  const file = fileOf(id);
  if (file.exists) file.delete();
}
export async function clearPhotos() { folder().delete(); }

export async function exportPhotos(ids: string[]): Promise<Photos> {
  const photos: Photos = {};
  for (const id of ids) {
    const file = fileOf(id);
    if (file.exists) photos[id] = PREFIX + (await file.base64());
  }
  return photos;
}
export async function importPhotos(photos: Photos) {
  for (const [id, photo] of Object.entries(photos)) await fileOf(id).write(photo.slice(PREFIX.length), { encoding: 'base64' });
}
export async function keepPhotos(ids: string[]) {
  for (const item of folder().list()) if (item instanceof File && !ids.includes(item.name.replace(/\.jpg$/, ''))) item.delete();
}
