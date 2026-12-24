import { Platform } from 'react-native';

/** Web only: keep a copy of the app for use without a connection and ask the browser not to evict the records. */
export async function prepareOffline() {
  if (Platform.OS !== 'web' || process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register(`${process.env.EXPO_BASE_URL ?? ''}/sw.js`);
    await navigator.storage?.persist?.();
  } catch {
    // The app still works online.
  }
}
