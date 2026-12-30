import { Linking } from 'react-native';

/** Resolves to false when the device cannot place calls, so the screen can show the number instead. */
export async function call(phone: string): Promise<boolean> {
  try {
    await Linking.openURL(`tel:${phone.replace(/[^\d+]/g, '')}`);
    return true;
  } catch {
    return false;
  }
}
