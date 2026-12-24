import { useState } from 'react';
import { Share } from 'react-native';

import { country } from '@/domain/country';
import { dateKey } from '@/domain/dates';
import { carerLabels, levelLabels, moodLabels, type Level, type Mood } from '@/domain/model';
import { notices, report } from '@/domain/wellbeing';
import { useStore } from '@/state/store';
import { useNow } from '@/state/use-now';
import { call } from '@/ui/actions';
import { Banner, Body, Button, Choice, Heading, Page, Section } from '@/ui/kit';
import { NoticeList } from '@/ui/notice-list';

const yesNo = { no: 'No', si: 'Sí' };

export default function Wellbeing() {
  const today = dateKey(useNow());
  // Remounting per day keeps a form left open overnight from saving into the wrong date.
  return <WellbeingDay key={today} today={today} />;
}

function WellbeingDay({ today }: { today: string }) {
  const { data, dispatch } = useStore();
  const saved = data.wellbeing.find(e => e.date === today);
  const [mood, setMood] = useState<Mood | null>(saved?.mood ?? null);
  const [sleep, setSleep] = useState<Level | null>(saved?.sleep ?? null);
  const [appetite, setAppetite] = useState<Level | null>(saved?.appetite ?? null);
  const [confusion, setConfusion] = useState<'si' | 'no' | null>(saved ? (saved.suddenConfusion ? 'si' : 'no') : null);
  const [status, setStatus] = useState<'idle' | 'missing' | 'saved'>('idle');
  const [note, setNote] = useState('');
  const [callNote, setCallNote] = useState('');
  const emergency = data.profile?.emergencyNumber ?? '';
  const edit = <T,>(set: (v: T) => void) => (v: T) => { set(v); setStatus('idle'); };

  const dial = async (number: string) => { setCallNote((await call(number)) ? '' : `Marca ${number} desde un teléfono.`); };
  const save = () => {
    if (!mood || !sleep || !appetite || !confusion) { setStatus('missing'); return; }
    dispatch({ type: 'saveWellbeing', entry: { date: today, mood, sleep, appetite, suddenConfusion: confusion === 'si' } });
    setStatus('saved');
  };
  const share = async () => {
    try { await Share.share({ message: report(data, today) }); } catch { setNote('Este dispositivo no puede compartir. Copia el texto del resumen.'); }
  };

  return (
    <Page>
      <Heading level={1}>Bienestar</Heading>
      <NoticeList notices={notices(data, today)} />
      <Section title={`Cómo está hoy ${data.profile?.personName}`}>
        <Choice label="Ánimo" options={moodLabels} value={mood} onChange={edit(setMood)} />
        <Choice label="Sueño" options={levelLabels} value={sleep} onChange={edit(setSleep)} />
        <Choice label="Apetito" options={levelLabels} value={appetite} onChange={edit(setAppetite)} />
        <Choice label="¿Está mucho más confusa la persona, de repente?" options={yesNo} value={confusion} onChange={edit(setConfusion)} />
        {status === 'missing' ? <Banner tone="danger">Responde las cuatro preguntas.</Banner> : null}
        {status === 'saved' ? <Banner tone="ok">Guardado.</Banner> : null}
        <Button kind="primary" label="Guardar el día" onPress={save} />
      </Section>
      <Section title="Y tú, ¿cómo estás?">
        <Choice label="Hoy me siento" options={carerLabels} value={data.carerChecks.find(c => c.date === today)?.state ?? null}
          onChange={state => dispatch({ type: 'saveCarerCheck', date: today, state })} />
        <Body soft>Tu descanso también es parte del cuidado.</Body>
      </Section>
      <Section title="Si hay peligro">
        <Body>Si alguien piensa en hacerse daño, o la persona está en peligro, llama ahora.</Body>
        <Button kind="danger" label={`Llamar al ${emergency}`} onPress={() => dial(emergency)} />
        <Body>{country.emotionalSupport.hint}</Body>
        <Button label={`Llamar al ${country.emotionalSupport.number}`} hint="apoyo emocional" onPress={() => dial(country.emotionalSupport.number)} />
        {callNote ? <Banner tone="warn">{callNote}</Banner> : null}
      </Section>
      <Section title="Resumen para la consulta">
        <Body>{report(data, today)}</Body>
        <Button label="Compartir resumen" onPress={share} />
        {note ? <Banner tone="warn">{note}</Banner> : null}
      </Section>
    </Page>
  );
}
