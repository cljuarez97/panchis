import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from './theme';

/** Shown on every screen of the public demo, which is built with EXPO_PUBLIC_DEMO=1. */
export function DemoNotice() {
  if (process.env.EXPO_PUBLIC_DEMO !== '1') return null;
  return (
    <SafeAreaView edges={['top']} style={s.strip}>
      <Text role="note" style={s.text}>Demo en desarrollo. Usa datos inventados. No sustituye la atención médica.</Text>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  strip: { backgroundColor: colors.warnTint, paddingHorizontal: 16, paddingVertical: 8 },
  text: { fontSize: 15, lineHeight: 21, color: colors.warn, textAlign: 'center' },
});
