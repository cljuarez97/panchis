import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

const TAG = 'panchis-home';

/** Keeps the home screen on. Browsers may refuse the lock (hidden tab, battery saver); that must not break the page. */
export function useAwake(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const active = activateKeepAwakeAsync(TAG).then(() => true, () => false);
    return () => { active.then(ok => (ok ? deactivateKeepAwake(TAG) : undefined)).catch(() => undefined); };
  }, [enabled]);
}
