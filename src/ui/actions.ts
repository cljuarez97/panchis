import * as Speech from 'expo-speech';
import { Linking } from 'react-native';

import { pickVoiceLanguage } from '@/domain/country';

/** Resolves to false when the device cannot place calls, so the screen can show the number instead. */
export async function call(phone: string): Promise<boolean> {
  try {
    await Linking.openURL(`tel:${phone.replace(/[^\d+]/g, '')}`);
    return true;
  } catch {
    return false;
  }
}

export async function say(text: string) {
  Speech.stop();
  const voices = await Speech.getAvailableVoicesAsync().catch(() => []);
  Speech.speak(text, { language: pickVoiceLanguage(voices.map(v => v.language)), rate: 0.85 });
}
export const hush = () => Speech.stop();

