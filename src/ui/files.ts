import { Platform } from 'react-native';

import { MAX_BACKUP_LENGTH } from '@/domain/backup';

/** Backups use browser files and Web Crypto. The native apps need their own version before they are published. */
export const canUseFiles = Platform.OS === 'web';

export function downloadText(name: string, text: string, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // Some browsers read the file after click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Resolves to null when nothing is chosen. */
export function pickFile(accept = ''): Promise<File | null> {
  return new Promise(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.hidden = true;
    const finish = () => input.remove();
    input.addEventListener('cancel', () => { finish(); resolve(null); });
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      finish();
      resolve(file ?? null);
    });
    document.body.append(input);
    input.click();
  });
}

/** No type filter: phones often lose the type of files received by chat. */
export async function pickText(): Promise<{ name: string; text: string } | null> {
  const file = await pickFile();
  if (!file) return null;
  return { name: file.name, text: file.size > MAX_BACKUP_LENGTH ? '' : await file.text() };
}
