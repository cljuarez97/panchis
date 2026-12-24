import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { isCompact, sceneLayout } from '@/domain/layout';
import type { Moment } from '@/domain/dates';
import type { ArtName } from '@/domain/sessions';

import { scenes } from './theme';

const art = {
  cafe: require('@/assets/art/cafe.svg'), playa: require('@/assets/art/playa.svg'), musica: require('@/assets/art/musica.svg'),
  pan: require('@/assets/art/pan.svg'), casa: require('@/assets/art/casa.svg'), noche: require('@/assets/art/noche.svg'),
};

/** Phones, in either orientation. Everything the person needs must fit without scrolling. */
export function useCompact() {
  const { width, height } = useWindowDimensions();
  return isCompact(width, height);
}

type Props = {
  moment: Moment; title: string; line: string; picture?: ArtName | 'noche'; board?: ReactNode;
  /** The board needs the room: on phones the picture gives way to it. */
  crowded?: boolean;
  children: ReactNode;
};

/** Full-screen layout for the person: one sentence, one picture or activity, and large buttons always in sight. */
export function Scene({ moment, title, line, picture, board, crowded, children }: Props) {
  const { width, height } = useWindowDimensions();
  const { compact, columns, pictureHeight } = sceneLayout(width, height, { board: !!board, crowded: !!crowded });
  const { bg, fg } = scenes[moment];
  const pad = compact ? 16 : 40;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <View role="main" style={s.main}>
        <ScrollView style={s.fill} contentContainerStyle={[s.top, { padding: pad, gap: compact ? 14 : 32 }, columns && s.topColumns]}>
          <View aria-live="polite" style={columns ? s.half : undefined}>
            <Text role="heading" aria-level={1} style={[s.title, compact && s.titleCompact, { color: fg }]}>{title}</Text>
            <Text style={[s.line, compact && s.lineCompact, { color: fg }]}>{line}</Text>
          </View>
          {(picture && pictureHeight) || board ? (
            <View style={[s.board, columns && s.half]}>
              {picture && pictureHeight ? <Image source={art[picture]} style={[s.picture, { height: pictureHeight }]} contentFit="cover" aria-hidden /> : null}
              {board}
            </View>
          ) : null}
        </ScrollView>
        <View style={[s.bar, { paddingHorizontal: pad, paddingBottom: compact ? 12 : 32, gap: compact ? 8 : 16 }]}>{children}</View>
      </View>
    </SafeAreaView>
  );
}

type BigProps = { label: string; onPress: () => void; moment: Moment; look?: 'solid' | 'outline' | 'card' | 'quiet' };
export function BigButton({ label, onPress, moment, look = 'outline' }: BigProps) {
  const compact = useCompact();
  const { bg, fg } = scenes[moment];
  const box = {
    solid: { backgroundColor: fg, borderColor: fg }, outline: { borderColor: fg },
    card: { backgroundColor: '#fff', borderColor: '#fff' }, quiet: { borderColor: 'transparent' },
  }[look];
  return (
    <Pressable role="button" onPress={onPress} style={({ pressed }) => [s.big, compact && s.bigCompact, look === 'quiet' && s.quiet, box, pressed && { opacity: 0.8 }]}>
      <Text maxFontSizeMultiplier={1.4} style={[s.bigText, compact && s.bigTextCompact, look === 'quiet' && s.quietText, { color: look === 'solid' ? bg : look === 'card' ? '#14251f' : fg }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  main: { flex: 1, width: '100%', maxWidth: 1200, alignSelf: 'center' },
  top: { flexGrow: 1 },
  topColumns: { flexDirection: 'row', alignItems: 'center' },
  half: { flex: 1 },
  title: { fontSize: 58, lineHeight: 64, fontWeight: '700' },
  titleCompact: { fontSize: 32, lineHeight: 38 },
  line: { fontSize: 33, lineHeight: 43, marginTop: 14 },
  lineCompact: { fontSize: 21, lineHeight: 28, marginTop: 8 },
  board: { gap: 12 },
  picture: { width: '100%', borderRadius: 20, overflow: 'hidden' },
  bar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', paddingTop: 8 },
  big: { minHeight: 80, justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 20, borderWidth: 3 },
  bigCompact: { minHeight: 58, flexGrow: 1, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16 },
  bigText: { fontSize: 25, lineHeight: 32, fontWeight: '700', textAlign: 'center' },
  bigTextCompact: { fontSize: 20, lineHeight: 26 },
  quiet: { minHeight: 48, paddingHorizontal: 8, paddingVertical: 8 },
  quietText: { fontSize: 17, lineHeight: 24, fontWeight: '400', textDecorationLine: 'underline' },
});
