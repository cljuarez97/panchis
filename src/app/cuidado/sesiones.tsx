import { router } from 'expo-router';

import { dateKey } from '@/domain/dates';
import { sessions } from '@/domain/sessions';
import { sessionsThisWeek, WEEKLY_GOAL } from '@/domain/wellbeing';
import { useStore } from '@/state/store';
import { useNow } from '@/state/use-now';
import { Banner, Body, Button, Heading, Item, Page, Section } from '@/ui/kit';

const themes = [...new Set(sessions.map(s => s.theme))];

export default function Sessions() {
  const { data } = useStore();
  const count = sessionsThisWeek(data, dateKey(useNow()));
  return (
    <Page>
      <Heading level={1}>Sesiones en compañía</Heading>
      <Banner tone="ok">{`Esta semana: ${count}. Objetivo: ${WEEKLY_GOAL}. Apoyo ${data.profile?.support}.`}</Banner>
      <Body>Siéntate a su lado. Da tu opinión, deja tiempo y no corrijas ni preguntes si se acuerda. Todas las respuestas valen.</Body>
      {themes.map(theme => (
        <Section key={theme} title={theme}>
          {sessions.filter(s => s.theme === theme).map(s => (
            <Item key={s.id} title={s.name} detail={s.prep}>
              <Button label="Empezar" hint={s.name} onPress={() => router.push({ pathname: '/sesion/[id]', params: { id: s.id } })} />
            </Item>
          ))}
        </Section>
      ))}
    </Page>
  );
}
