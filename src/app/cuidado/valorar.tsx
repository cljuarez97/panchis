import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { fitLabels, moodLabels, type Fit, type Mood } from '@/domain/model';
import { fitAdvice } from '@/domain/wellbeing';
import { useStore } from '@/state/store';
import { Banner, Button, Choice, Heading, Page, Section } from '@/ui/kit';

export default function Rate() {
  const { sesion } = useLocalSearchParams<{ sesion: string }>();
  const { data, dispatch } = useStore();
  const [mood, setMood] = useState<Mood | null>(null);
  const [fit, setFit] = useState<Fit | null>(null);
  const [error, setError] = useState(false);
  const save = () => {
    if (!mood || !fit) { setError(true); return; }
    dispatch({ type: 'rateSession', id: sesion, mood, fit });
    router.replace('/cuidado/sesiones');
  };
  return (
    <Page>
      <Heading level={1}>¿Cómo fue la sesión?</Heading>
      <Section title={`Cómo estuvo ${data.profile?.personName}`}>
        <Choice label="Ánimo durante la sesión" options={moodLabels} value={mood} onChange={v => { setMood(v); setError(false); }} />
        <Choice label="Dificultad" options={fitLabels} value={fit} onChange={v => { setFit(v); setError(false); }} />
        {fit && data.profile ? <Banner tone="ok">{fitAdvice(fit, data.profile.support)}</Banner> : null}
        {error ? <Banner tone="danger">Elige el ánimo y la dificultad, o sal sin valorar.</Banner> : null}
        <Button kind="primary" label="Guardar" onPress={save} />
        <Button label="Salir sin valorar" onPress={() => router.replace('/cuidado/sesiones')} />
      </Section>
    </Page>
  );
}
