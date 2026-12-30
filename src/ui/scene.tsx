import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { isCompact, isShort, sceneLayout, textScale } from '@/domain/layout';
import type { Moment } from '@/domain/dates';
import type { ArtName } from '@/domain/sessions';

import { useStore } from '@/state/store';

import { Photo } from './photo';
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

/** Text size chosen by the carer. Browsers ignore the phone's own text setting, so the app needs one. */
export function useTextScale() {
  const { width, height } = useWindowDimensions();
  return textScale(width, height, useStore().data.profile?.textSize === 'grande');
}
export const scaled = (fontSize: number, lineHeight: number, scale: number) => ({ fontSize: fontSize * scale, lineHeight: Math.round(lineHeight * scale) });

export function useShort() {
  const { width, height } = useWindowDimensions();
  return isShort(width, height);
}

type Props = {
  moment: Moment; title: string; line: string; picture?: ArtName | 'noche'; photo?: { id: string; alt: string }; board?: ReactNode;
  /** The board needs the room: on phones the picture gives way to it. */
  crowded?: boolean;
  children: ReactNode;
};

/** Full-screen layout for the person: one sentence, one picture or activity, and large buttons always in sight. */
export function Scene({ moment, title, line, picture, photo, board, crowded, children }: Props) {
  const { width, height } = useWindowDimensions();
  const scale = useTextScale();
  const { compact, columns, pictureHeight } = sceneLayout(width, height, { board: !!board, crowded: !!crowded, large: scale > 1, photo: !!photo });
  const { bg, fg } = scenes[moment];
  const short = isShort(width, height);
  const pad = compact ? 16 : 40;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <StatusBar style={moment === 'noche' ? 'light' : 'dark'} />
      <KeyboardAvoidingView enabled={Platform.OS !== 'web'} behavior="padding" style={s.fill}>
      <View role="main" style={s.main}>
        <ScrollView keyboardShouldPersistTaps="handled" style={s.fill} contentContainerStyle={[s.top, { padding: pad, gap: compact ? 14 : 32 }, short && s.topShort, columns && s.topColumns]}>
          <View aria-live="polite" style={columns ? s.half : undefined}>
            <Text role="heading" aria-level={1} style={[s.title, compact ? scaled(32, 38, scale) : scaled(58, 64, scale), { color: fg }]}>{title}</Text>
            {line ? <Text style={[s.line, compact ? [scaled(21, 28, scale), s.lineCompact] : scaled(33, 43, scale), { color: fg }]}>{line}</Text> : null}
          </View>
          {(picture && pictureHeight) || photo || board ? (
            <View style={[s.board, columns && s.half]}>
              {picture && pictureHeight ? <Image source={art[picture]} style={[s.picture, { height: pictureHeight }]} contentFit="cover" aria-hidden /> : null}
              {photo ? <Photo id={photo.id} alt={photo.alt} style={[s.picture, { height: pictureHeight }]} /> : null}
              {board}
            </View>
          ) : null}
        </ScrollView>
        <View style={[s.bar, { paddingHorizontal: pad, paddingBottom: compact ? 12 : 32, gap: compact ? 8 : 16 }]}>{children}</View>
      </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type BigProps = { label: string; onPress: () => void; moment: Moment; look?: 'solid' | 'outline' | 'card' | 'quiet' };
export function BigButton({ label, onPress, moment, look = 'outline' }: BigProps) {
  const compact = useCompact();
  const short = useShort();
  const scale = useTextScale();
  const size = look === 'quiet' ? scaled(17, 24, scale) : compact ? scaled(20, 26, scale) : scaled(25, 32, scale);
  const { bg, fg } = scenes[moment];
  const box = {
    solid: { backgroundColor: fg, borderColor: fg }, outline: { borderColor: fg },
    card: { backgroundColor: '#fff', borderColor: '#fff' }, quiet: { borderColor: 'transparent' },
  }[look];
  return (
    <Pressable role="button" onPress={onPress} style={({ pressed }) => [s.big, compact && s.bigCompact, short && s.bigShort, look === 'quiet' && s.quiet, box, pressed && { opacity: 0.8 }]}>
      <Text maxFontSizeMultiplier={1.4 / scale} style={[s.bigText, size, look === 'quiet' && s.quietText, { color: look === 'solid' ? bg : look === 'card' ? '#14251f' : fg }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  main: { flex: 1, width: '100%', maxWidth: 1200, alignSelf: 'center' },
  top: { flexGrow: 1 },
  topShort: { paddingVertical: 8, gap: 8 },
  topColumns: { flexDirection: 'row', alignItems: 'center' },
  half: { flex: 1 },
  title: { fontWeight: '700' },
  line: { marginTop: 14 },
  lineCompact: { marginTop: 8 },
  board: { gap: 12 },
  picture: { width: '100%', borderRadius: 20, overflow: 'hidden' },
  bar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', paddingTop: 8 },
  big: { minHeight: 80, justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 20, borderWidth: 3 },
  bigCompact: { minHeight: 58, flexGrow: 1, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16 },
  bigShort: { minHeight: 52, paddingVertical: 6 },
  bigText: { fontWeight: '700', textAlign: 'center' },
  quiet: { minHeight: 48, paddingHorizontal: 8, paddingVertical: 8 },
  quietText: { fontWeight: '400', textDecorationLine: 'underline' },
});
