import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useReducer, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { dateKey, minutesOf, momentOf } from '@/domain/dates';
import { initialSession, isFarewell, sessionReducer, sessions, sessionView, type Session } from '@/domain/sessions';
import { useStore } from '@/state/store';
import { useNow } from '@/state/use-now';
import { newId } from '@/ui/actions';
import { CallCarer } from '@/ui/call-button';
import { BigButton, Scene, useShort } from '@/ui/scene';

export function generateStaticParams() {
  return sessions.map(({ id }) => ({ id }));
}

export default function SessionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = sessions.find(s => s.id === id);
  return session ? <SessionScreen session={session} /> : <Redirect href="/cuidado/sesiones" />;
}

export function SessionScreen({ session }: { session: Session }) {
  const { data, dispatch } = useStore();
  const now = useNow();
  const gap = useShort() ? 8 : 12;
  const [logId] = useState(newId);
  const [state, act] = useReducer(sessionReducer(session), initialSession);
  if (!data.profile) return null;
  const moment = momentOf(minutesOf(now));
  const view = sessionView(session, state, data.profile.support, data.profile.personName, now);
  const farewell = isFarewell(session, state);
  // Only sessions that reach the farewell are recorded; leaving early is always fine.
  const next = () => {
    if (!farewell) { act({ type: 'next' }); return; }
    dispatch({ type: 'completeSession', id: logId, sessionId: session.id, date: dateKey(now) });
    router.replace({ pathname: '/cuidado/valorar', params: { sesion: logId } });
  };
  return (
    <Scene moment={moment} title={view.title} line={view.line} picture={view.art} crowded={view.ideas.length > 2} board={
      <View style={{ gap }}>
        <View style={[s.ideas, { gap }]}>
          {view.ideas.map(idea => <View key={idea} style={s.idea}><BigButton moment={moment} look="card" label={idea} onPress={() => act({ type: 'pick', idea })} /></View>)}
        </View>
        {view.help ? <BigButton moment={moment} look="card" label={view.help} onPress={() => act({ type: 'help' })} /> : null}
        <BigButton moment={moment} label={view.next} onPress={next} />
      </View>
    }>
      <CallCarer moment={moment} />
      {farewell ? null : <BigButton moment={moment} label="Terminar" onPress={() => router.replace('/cuidado/sesiones')} />}
    </Scene>
  );
}

const s = StyleSheet.create({
  ideas: { flexDirection: 'row', flexWrap: 'wrap' },
  idea: { flexGrow: 1, flexBasis: '45%' },
});
