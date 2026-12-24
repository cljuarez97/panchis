import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { minutesOf, momentOf } from '@/domain/dates';
import { cardLook, deck, initialPairs, tapCard, type PairLook } from '@/domain/pairs';
import { useNow } from '@/state/use-now';
import { CallCarer } from '@/ui/call-button';
import { BigButton, Scene } from '@/ui/scene';

const pictures = { Flor: require('@/assets/art/carta-flor.svg'), Sol: require('@/assets/art/carta-sol.svg'), Casa: require('@/assets/art/carta-casa.svg') };
const notes: Record<PairLook, string> = { joined: ', ya están juntas', chosen: ', elegida', near: ', es su pareja', plain: '' };

export default function FreePlay() {
  const moment = momentOf(minutesOf(useNow()));
  const [state, setState] = useState(initialPairs);
  const done = state.joined.length === 3;
  const title = done ? 'Todas están juntas' : state.chosen === null ? 'Juntamos las iguales' : deck[state.chosen];
  const line = done ? 'Qué bonitas quedaron.' : state.chosen === null ? 'Toca la que más te guste.' : 'La otra tiene el borde de rayas.';
  return (
    <Scene moment={moment} title={title} line={line} board={
      <View style={s.grid}>
        {deck.map((name, i) => {
          const look = cardLook(state, i);
          return (
            <Pressable key={i} role="button" aria-label={name + notes[look]} onPress={() => setState(tapCard(state, i))} style={[s.card, s[look]]}>
              <Image source={pictures[name]} style={s.picture} contentFit="contain" aria-hidden />
              <Text style={s.name}>{name}</Text>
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
  picture: { width: '80%', aspectRatio: 1 },
  name: { fontSize: 20, lineHeight: 28, fontWeight: '700', color: '#14251f' },
  plain: { borderColor: '#fff' },
  chosen: { borderColor: '#14251f' },
  near: { borderColor: '#14251f', borderStyle: 'dashed' },
  joined: { borderColor: '#0b5a43', backgroundColor: '#d5eedd' },
});
