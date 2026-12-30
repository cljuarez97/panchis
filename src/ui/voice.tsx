import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';

import type { Moment } from '@/domain/dates';
import type { VoiceStyle } from '@/domain/model';
import { goodVoices, pickVoice, spokenHome, utterances, voiceLabels, type DeviceVoice } from '@/domain/voice';
import { useStore } from '@/state/store';

import { Body, Button, Choice, Section } from './kit';

let voices: DeviceVoice[] = [];
const load = async () => { voices = await Speech.getAvailableVoicesAsync(); return voices; };

/** Loaded early: iPhones only speak if the sound starts right after the tap, without waiting for anything. */
export function useVoices(): DeviceVoice[] {
  const [found, setFound] = useState(voices);
  useEffect(() => { load().then(setFound).catch(() => {}); }, []);
  return found;
}

export const hush = () => { void Speech.stop(); };

function speak(text: string, style: VoiceStyle, voiceId: string | null, moment: Moment) {
  hush();
  const voice = pickVoice(voices, voiceId);
  for (const { text: sentence, pitch, rate } of utterances(text, style, moment))
    Speech.speak(sentence, { language: voice?.language ?? 'es-MX', voice: voice?.identifier, pitch, rate });
}

export function useSay() {
  useVoices();
  const { style, id } = useStore().data.voice;
  return (text: string, moment: Moment) => speak(text, style, id, moment);
}

const styles: Record<VoiceStyle, string> = { alegre: 'Alegre', serena: 'Serena' };

export function VoiceSection() {
  const { data, dispatch } = useStore();
  const { voice, profile } = data;
  const all = useVoices();
  const good = goodVoices(all);
  const current = pickVoice(all, voice.id);
  const change = (next: Partial<typeof voice>) => {
    const updated = { ...voice, ...next };
    dispatch({ type: 'setVoice', voice: updated });
    sample(updated.style, updated.id);
  };
  const sample = (style: VoiceStyle, id: string | null) =>
    speak(spokenHome({ moment: 'manana', title: `Buenos días, ${profile?.personName}`, line: 'Hoy es un buen día para recordar algo bonito.' }, 0), style, id, 'manana');
  useEffect(() => hush, []);
  return (
    <Section title="Voz que le lee">
      <Choice label="Estilo" options={styles} value={voice.style} onChange={style => change({ style })} />
      {good.length > 1 ? <Choice label="Voz" options={voiceLabels(good)} value={current?.identifier ?? null} onChange={id => change({ id })} /> : null}
      <Button kind="primary" label="Escuchar una muestra" onPress={() => sample(voice.style, voice.id)} />
      <Body soft>{good.length > 0
        ? 'Escúchala con quien la va a oír y elige la que más le guste. De noche siempre suena serena. En los ajustes de voz del teléfono se pueden descargar otras.'
        : 'Este dispositivo no tiene voces en español instaladas. Descarga una en los ajustes de voz del teléfono; si no, el navegador puede usar un servicio de internet para leer.'}</Body>
    </Section>
  );
}
