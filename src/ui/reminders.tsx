import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Linking } from 'react-native';

import { dateKey, formatTime, parseTime } from '@/domain/dates';
import { calendarFile, reminderPlan, type Reminder, type ReminderPath } from '@/domain/reminders';
import { canNotify, reminderStatus, syncReminders, testReminder, useReminderTap, type ReminderStatus } from '@/state/reminders';
import { useStore } from '@/state/store';
import { useNow } from '@/state/use-now';

import { canUseFiles, downloadText } from './files';
import { Banner, Body, Button, Choice, Field, Row, Section } from './kit';

/** Keeps the notices of the device equal to the settings and opens the right screen when one is tapped. */
export function ReminderBridge() {
  const { data, setUnlocked } = useStore();
  const plan = JSON.stringify(reminderPlan(data, dateKey(useNow())));
  useEffect(() => { syncReminders(JSON.parse(plan) as Reminder[]).catch(() => {}); }, [plan]);
  useReminderTap(useCallback((path: ReminderPath) => { setUnlocked(false); router.navigate(path); }, [setUnlocked]));
  return null;
}

const onOff = { si: 'Sí', no: 'No' };

export function RemindersSection() {
  const { data, dispatch } = useStore();
  const { reminders, profile } = data;
  const now = useNow();
  const [time, setTime] = useState(formatTime(reminders.diaryTime));
  const [timeError, setTimeError] = useState('');
  const [note, setNote] = useState<'' | 'time' | 'test' | 'calendar'>('');
  const [status, setStatus] = useState<ReminderStatus>('on');
  useEffect(() => { if (canNotify) reminderStatus().then(setStatus).catch(() => {}); }, [now]);

  const set = (change: Partial<typeof reminders>) => dispatch({ type: 'setReminders', reminders: { ...reminders, ...change } });
  const saveTime = () => {
    const minutes = parseTime(time);
    setTimeError(minutes === null ? 'Escribe la hora como 19:00.' : '');
    if (minutes === null) return;
    set({ diaryTime: minutes });
    setNote('time');
  };
  const today = dateKey(now);
  const addToCalendar = () => {
    // Meals change often and the calendar would not follow them.
    const plan = reminderPlan({ ...data, reminders: { ...reminders, routine: false } }, today);
    downloadText('panchis-avisos.ics', calendarFile(plan, today, new Date()), 'text/calendar');
    setNote('calendar');
  };
  return (
    <Section title="Avisos diarios">
      <Choice label={`Preguntar a ${profile?.personName} por un recuerdo`} options={onOff} value={reminders.diary ? 'si' : 'no'} onChange={v => set({ diary: v === 'si' })} />
      {reminders.diary ? (
        <>
          <Field label="Hora de la pregunta" value={time} onChangeText={text => { setTime(text); setNote(''); }} error={timeError} maxLength={5} placeholder="Ejemplo: 19:00" />
          <Button label="Guardar la hora" onPress={saveTime} />
          {note === 'time' ? <Banner tone="ok">Hora guardada.</Banner> : null}
        </>
      ) : null}
      <Choice label="Avisar a las 10:00 de que hay un recuerdo para ver" options={onOff} value={reminders.memory ? 'si' : 'no'} onChange={v => set({ memory: v === 'si' })} />
      {canNotify ? (
        <>
          <Choice label="Avisar de comidas y actividades" options={onOff} value={reminders.routine ? 'si' : 'no'} onChange={v => set({ routine: v === 'si' })} />
          <Body soft>La medicación nunca se avisa en este dispositivo. Los avisos pueden retrasarse si el teléfono está ahorrando batería.</Body>
          {status === 'denied' ? <Banner tone="warn">Los avisos están apagados en los ajustes del teléfono.</Banner> : null}
          <Row>
            <Button label="Probar un aviso" onPress={() => { testReminder().then(() => setNote('test')).catch(() => setStatus('denied')); }} />
            {status === 'denied' ? <Button label="Abrir los ajustes del teléfono" onPress={() => { void Linking.openSettings(); }} /> : null}
          </Row>
          {note === 'test' ? <Banner tone="ok">Llegará en unos 10 segundos. Puedes bloquear la pantalla.</Banner> : null}
        </>
      ) : canUseFiles && (reminders.diary || reminders.memory) ? (
        <>
          <Body>En esta versión, los avisos salen del calendario del teléfono. Descarga el archivo, ábrelo y acepta añadir los eventos.</Body>
          <Button kind="primary" label="Añadir al calendario" onPress={addToCalendar} />
          {note === 'calendar' ? <Banner tone="ok">Archivo listo. Si luego cambias la hora, borra el evento anterior y vuelve a añadirlo.</Banner> : null}
        </>
      ) : null}
    </Section>
  );
}
