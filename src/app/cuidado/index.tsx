import { useState } from 'react';

import { backupDue } from '@/domain/backup';
import { dateKey, formatTime, longDate, minutesOf } from '@/domain/dates';
import { routineStatus, type RoutineStatus } from '@/domain/routine';
import { notices } from '@/domain/wellbeing';
import { useStore } from '@/state/store';
import { useNow } from '@/state/use-now';
import { canUseFiles } from '@/ui/files';
import { Banner, Body, Button, Field, Heading, Item, Page, Row, Section } from '@/ui/kit';
import { NoticeList } from '@/ui/notice-list';

const statusLabels: Record<RoutineStatus, string> = { hecha: 'confirmada', proxima: 'más tarde', ahora: 'toca ahora', atrasada: 'sin confirmar' };

export default function Today() {
  const { data, dispatch } = useStore();
  const now = useNow();
  const today = dateKey(now);
  const [message, setMessage] = useState(data.message);
  return (
    <Page>
      <Heading level={1}>Hoy con {data.profile?.personName}</Heading>
      <Body soft>{longDate(now)}</Body>
      <NoticeList notices={notices(data, today)} />
      {canUseFiles && backupDue(data, today) ? <Banner tone="warn" title="Haz una copia">Si se borran los datos del navegador o se pierde el celular, no hay otra forma de recuperarlos. La opción está en Ajustes.</Banner> : null}
      <Section title="Rutina">
        {data.routine.length === 0 ? <Body>Añade comidas, medicación y actividades en Ajustes.</Body> : null}
        {data.routine.map(item => {
          const status = routineStatus(item, data.routineLog, now);
          return (
            <Item key={item.id} title={item.name} detail={`${formatTime(item.minutes)}, ${statusLabels[status]}`}>
              <Button label={status === 'hecha' ? 'Deshacer' : 'Confirmar'} hint={item.name}
                onPress={() => dispatch({ type: 'toggleRoutine', id: item.id, date: today, minutes: minutesOf(now) })} />
            </Item>
          );
        })}
        <Body soft>Su pantalla no muestra la medicación. Confírmala tú cuando la hayas visto tomar.</Body>
      </Section>
      <Section title={`Mensaje para ${data.profile?.personName}`}>
        <Field label="Una frase corta" value={message} onChangeText={setMessage} maxLength={80} placeholder="Ejemplo: Luis le llama a las 6." hint="Hasta 80 caracteres. De noche no se muestra." />
        <Row>
          <Button kind="primary" label="Mostrar mensaje" onPress={() => dispatch({ type: 'setMessage', message })} />
          {data.message ? <Button label="Quitar mensaje" onPress={() => { setMessage(''); dispatch({ type: 'setMessage', message: '' }); }} /> : null}
        </Row>
        <Body soft>{data.message ? `Ahora se muestra: ${data.message}` : 'No hay ningún mensaje.'}</Body>
      </Section>
    </Page>
  );
}
