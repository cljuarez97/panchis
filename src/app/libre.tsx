import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { minutesOf, momentOf } from '@/domain/dates';
import { cardLook, deck, initialPairs, pairsText, tapCard, type PairLook } from '@/domain/pairs';
import { useNow } from '@/state/use-now';
import { CallCarer } from '@/ui/call-button';
import { BigButton, scaled, Scene, useCompact, useTextScale } from '@/ui/scene';

const pictures = { Flor: require('@/assets/art/carta-flor.svg'), Sol: require('@/assets/art/carta-sol.svg'), Casa: require('@/assets/art/carta-casa.svg') };
const notes: Record<PairLook, string> = { joined: ', ya están juntas', chosen: ', elegida', near: ', es su pareja', plain: '' };

export default function FreePlay() {
  const moment = momentOf(minutesOf(useNow()));
  const [state, setState] = useState(initialPairs);
  const compact = useCompact();
  const scale = useTextScale();
  const done = state.joined.length === 3;
  const { title, line } = pairsText(state);
  return (
    <Scene moment={moment} title={title} line={line} board={
      <View style={s.grid}>
        {deck.map((name, i) => {
          const look = cardLook(state, i);
          return (
            <Pressable key={i} role="button" aria-label={name + notes[look]} onPress={() => setState(tapCard(state, i))} style={[s.card, compact && s.cardCompact, s[look]]}>
              <Image source={pictures[name]} style={compact ? s.pictureCompact : s.picture} contentFit="contain" aria-hidden />
              <Text style={[s.name, scaled(20, 28, scale)]}>{name}</Text>
            </Pressable>
          );
        })}
      </View>
    }>
      <CallCarer moment={moment} />
      {done ? <BigButton moment={moment} label="Jugar otra vez" onPress={() => setState(initialPairs)} /> : null}
      <BigButton moment={moment} label="Terminar" onPress={() => router.replace('/')} />
    </Scene>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: { flexGrow: 1, flexBasis: '30%', backgroundColor: '#fff', borderRadius: 16, borderWidth: 5, padding: 8, alignItems: 'center' },
  cardCompact: { padding: 2, borderWidth: 4 },
  picture: { width: '70%', aspectRatio: 1 },
  pictureCompact: { width: 52, height: 52 },
  name: { fontWeight: '700', color: '#14251f' },
  plain: { borderColor: '#fff' },
  chosen: { borderColor: '#14251f' },
  near: { borderColor: '#14251f', borderStyle: 'dashed' },
  joined: { borderColor: '#0b5a43', backgroundColor: '#d5eedd' },
});
