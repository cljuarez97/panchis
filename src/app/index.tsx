import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { spokenHome } from '@/domain/voice';
import { memoryButton } from '@/domain/memories';
import { homeText } from '@/domain/routine';
import { useStore } from '@/state/store';
import { useAwake } from '@/state/use-awake';
import { useNow } from '@/state/use-now';
import { CallCarer } from '@/ui/call-button';
import { BigButton, Scene, useCompact } from '@/ui/scene';
import { hush, useSay } from '@/ui/voice';

export default function Home() {
  // A tablet stays on all day; a phone would run out of battery.
  useAwake(!useCompact());
  const { data, setUnlocked } = useStore();
  const now = useNow();
  const say = useSay();
  const { moment, title, line } = homeText(data, now);
  const memory = memoryButton(data, now);
  const showMemory = memory && (moment !== 'noche' || memory.path === '/recuerdo') ? memory : null;
  // Returning to the person's screen always closes the carer area.
  useFocusEffect(useCallback(() => { setUnlocked(false); return () => { hush(); }; }, [setUnlocked]));
  return (
    <Scene moment={moment} title={title} line={line} picture={moment === 'noche' ? 'noche' : 'casa'}>
      <CallCarer moment={moment} />
      <BigButton moment={moment} label="Escuchar" onPress={() => say(spokenHome({ moment, title, line }, now.getDate()), moment)} />
      {moment === 'tarde' ? <BigButton moment={moment} label="Jugar un rato" onPress={() => router.push('/libre')} /> : null}
      {showMemory ? <BigButton moment={moment} label={showMemory.label} onPress={() => router.push(showMemory.path)} /> : null}
      <BigButton moment={moment} look="quiet" label="Zona de cuidado" onPress={() => router.push('/cuidado')} />
    </Scene>
  );
}
