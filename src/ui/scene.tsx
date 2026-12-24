import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Moment } from '@/domain/dates';
import type { ArtName } from '@/domain/sessions';

import { scenes } from './theme';

const art = {
  cafe: require('@/assets/art/cafe.svg'), playa: require('@/assets/art/playa.svg'), musica: require('@/assets/art/musica.svg'),
  pan: require('@/assets/art/pan.svg'), casa: require('@/assets/art/casa.svg'), noche: require('@/assets/art/noche.svg'),
};

type Props = { moment: Moment; title: string; line: string; picture?: ArtName | 'noche'; board?: ReactNode; children: ReactNode };

/** Full-screen layout for the person: one sentence, one picture or activity, and large buttons. */
export function Scene({ moment, title, line, picture, board, children }: Props) {
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const { bg, fg } = scenes[moment];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView contentContainerStyle={[s.scroll, { padding: wide ? 48 : 20 }]}>
        <View role="main" style={s.main}>
          <View style={[s.top, wide && s.topWide]}>
            <View aria-live="polite" style={wide ? s.half : undefined}>
              <Text role="heading" aria-level={1} style={[s.title, { color: fg }, wide && s.titleWide]}>{title}</Text>
              <Text style={[s.line, { color: fg }, wide && s.lineWide]}>{line}</Text>
            </View>
            {picture || board ? (
              <View style={[s.board, wide && s.half]}>
                {picture ? <Image source={art[picture]} style={s.picture} contentFit="cover" aria-hidden /> : null}
                {board}
              </View>
            ) : null}
          </View>
          <View style={s.bar}>{children}</View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type BigProps = { label: string; onPress: () => void; moment: Moment; look?: 'solid' | 'outline' | 'card' | 'quiet' };
export function BigButton({ label, onPress, moment, look = 'outline' }: BigProps) {
  const { bg, fg } = scenes[moment];
  const box = {
    solid: { backgroundColor: fg, borderColor: fg }, outline: { borderColor: fg },
    card: { backgroundColor: '#fff', borderColor: '#fff' }, quiet: { borderColor: 'transparent', minHeight: 48, paddingHorizontal: 8 },
  }[look];
  return (
    <Pressable role="button" onPress={onPress} style={({ pressed }) => [s.big, box, pressed && { opacity: 0.8 }]}>
      <Text style={[look === 'quiet' ? s.quietText : s.bigText, { color: look === 'solid' ? bg : look === 'card' ? '#14251f' : fg }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  scroll: { flexGrow: 1 },
  main: { flexGrow: 1, justifyContent: 'space-between', gap: 28, width: '100%', maxWidth: 1200, alignSelf: 'center' },
  top: { gap: 24 },
  topWide: { flexDirection: 'row', alignItems: 'center', gap: 40 },
  half: { flex: 1 },
  title: { fontSize: 38, lineHeight: 44, fontWeight: '700' },
  titleWide: { fontSize: 60, lineHeight: 66 },
  line: { fontSize: 24, lineHeight: 32, marginTop: 14 },
  lineWide: { fontSize: 34, lineHeight: 44 },
  board: { gap: 14 },
  picture: { width: '100%', aspectRatio: 1.5, borderRadius: 20, overflow: 'hidden' },
  bar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16 },
  big: { minHeight: 80, justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 20, borderWidth: 3 },
  bigText: { fontSize: 25, lineHeight: 32, fontWeight: '700', textAlign: 'center' },
  quietText: { fontSize: 17, lineHeight: 24, textDecorationLine: 'underline' },
});
