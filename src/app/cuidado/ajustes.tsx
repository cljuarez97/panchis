import { router } from 'expo-router';
import { useState } from 'react';

import { formatTime, parseTime } from '@/domain/dates';
import { kindLabels, routineItemSchema, type RoutineKind } from '@/domain/model';
import { useStore } from '@/state/store';
import { newId } from '@/domain/ids';
import { BackupSection, RestoreSection } from '@/ui/backup';
import { Banner, Body, Button, Choice, Field, Heading, Item, Page, Row, Section } from '@/ui/kit';
import { RemindersSection } from '@/ui/reminders';
import { VoiceSection } from '@/ui/voice';
import { ProfileForm } from '@/ui/profile-form';

export default function Settings() {
  const { data, dispatch } = useStore();
  const [savedProfile, setSavedProfile] = useState(false);
  const [erasing, setErasing] = useState(false);
  return (
    <Page>
      <Heading level={1}>Ajustes</Heading>
      <Section title="Rutina diaria">
        {data.routine.map(item => (
          <Item key={item.id} title={item.name} detail={`${formatTime(item.minutes)}, ${kindLabels[item.kind]}`}>
            <Button label="Quitar" hint={item.name} onPress={() => dispatch({ type: 'removeRoutine', id: item.id })} />
          </Item>
        ))}
        <RoutineForm />
      </Section>
      <RemindersSection />
      <VoiceSection />
      <Section title="Personas y contacto">
        {data.profile ? <ProfileForm initial={data.profile} submit="Guardar cambios" onSave={profile => { dispatch({ type: 'saveProfile', profile }); setSavedProfile(true); }} /> : null}
        {savedProfile ? <Banner tone="ok">Cambios guardados.</Banner> : null}
      </Section>
      <BackupSection />
      <RestoreSection onRestored={() => router.replace('/')} />
      <Section title="Privacidad">
        <Body>Los datos se guardan solo en este dispositivo, sin cifrado propio de la app. Protégelo con código de bloqueo.</Body>
        {erasing ? (
          <>
            <Banner tone="danger">Se borrarán la configuración, los registros, las sesiones, los recuerdos y las fotos. No se puede deshacer.</Banner>
            <Row>
              <Button kind="danger" label="Sí, borrar todo" onPress={() => dispatch({ type: 'eraseAll' })} />
              <Button label="Cancelar" onPress={() => setErasing(false)} />
            </Row>
          </>
        ) : <Button label="Borrar todos los datos" onPress={() => setErasing(true)} />}
      </Section>
    </Page>
  );
}

function RoutineForm() {
  const { dispatch } = useStore();
  const [name, setName] = useState('');
  const [time, setTime] = useState('');
  const [kind, setKind] = useState<RoutineKind>('comida');
  const [errors, setErrors] = useState<{ name?: string; time?: string }>({});
  const add = () => {
    const minutes = parseTime(time);
    const result = routineItemSchema.safeParse({ id: newId(), name, kind, minutes: minutes ?? 0 });
    if (!result.success || minutes === null) {
      setErrors({ name: result.success ? undefined : 'Escribe un nombre.', time: minutes === null ? 'Escribe la hora como 14:30.' : undefined });
      return;
    }
    dispatch({ type: 'addRoutine', item: result.data });
    setName(''); setTime(''); setErrors({});
  };
  return (
    <>
      <Field label="Qué añadir" value={name} onChangeText={setName} error={errors.name} placeholder="Ejemplo: Hora de almorzar" hint="Las comidas y actividades se leen en su pantalla tal como las escribas." maxLength={60} />
      <Field label="Hora" value={time} onChangeText={setTime} error={errors.time} placeholder="Ejemplo: 14:30" maxLength={5} />
      <Choice label="Tipo" options={kindLabels} value={kind} onChange={setKind} />
      <Button label="Añadir a la rutina" onPress={add} />
    </>
  );
}
