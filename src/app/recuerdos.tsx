import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';

import { dateKey, minutesOf, momentOf } from '@/domain/dates';
import { memoryCards } from '@/domain/memories';
import { useStore } from '@/state/store';
import { useNow } from '@/state/use-now';
import { CallCarer } from '@/ui/call-button';
import { BigButton, Scene } from '@/ui/scene';
import { hush, useSay } from '@/ui/voice';

export default function Memories() {
  const { data } = useStore();
  const now = useNow();
  const say = useSay();
  const [index, setIndex] = useState(0);
  useEffect(() => hush, []);
  const moment = momentOf(minutesOf(now));
  const cards = memoryCards(data, dateKey(now));
  if (cards.length === 0) return <Redirect href="/recuerdo" />;
  const { title, line, photoId } = cards[index % cards.length];
  return (
    <Scene moment={moment} title={title} line={line} photo={photoId ? { id: photoId, alt: `Foto de ${title}` } : undefined}>
      <CallCarer moment={moment} />
      <BigButton moment={moment} label="Escuchar" onPress={() => say(`${title}. ${line}`, moment)} />
      {cards.length > 1 ? <BigButton moment={moment} label="Ver otro" onPress={() => { hush(); setIndex(index + 1); }} /> : null}
      <BigButton moment={moment} label="Terminar" onPress={() => router.replace('/')} />
    </Scene>
  );
}
