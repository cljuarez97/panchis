import { Platform } from 'react-native';

import { MAX_BACKUP_LENGTH } from '@/domain/backup';

/** Backups use browser files and Web Crypto. The native apps need their own version before they are published. */
export const canUseFiles = Platform.OS === 'web';

export function downloadText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // Some browsers read the file after click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Resolves to null when nothing is chosen. No type filter: phones often lose the type of files received by chat. */
export function pickText(): Promise<{ name: string; text: string } | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.hidden = true;
    const finish = () => input.remove();
    input.addEventListener('cancel', () => { finish(); resolve(null); });
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      finish();
      if (!file) { resolve(null); return; }
      if (file.size > MAX_BACKUP_LENGTH) { resolve({ name: file.name, text: '' }); return; }
      file.text().then(text => resolve({ name: file.name, text }), reject);
    });
    document.body.append(input);
    input.click();
  });
}
