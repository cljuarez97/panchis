import { Stack } from 'expo-router';
import { useEffect } from 'react';

import { prepareOffline } from '@/state/offline';
import { StoreProvider, useStore } from '@/state/store';
import { DemoNotice } from '@/ui/demo-notice';
import { colors } from '@/ui/theme';

function Screens() {
  const { ready, data } = useStore();
  if (!ready) return null;
  const configured = data.profile !== null;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.page } }}>
      <Stack.Protected guard={configured}>
        <Stack.Screen name="index" />
        <Stack.Screen name="cuidado" />
        <Stack.Screen name="sesion/[id]" />
        <Stack.Screen name="libre" />
      </Stack.Protected>
      <Stack.Protected guard={!configured}>
        <Stack.Screen name="inicio" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => { void prepareOffline(); }, []);
  return (
    <StoreProvider>
      <DemoNotice />
      <Screens />
    </StoreProvider>
  );
}
