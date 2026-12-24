import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import { SessionScreen } from '@/app/sesion/[id]';
import { sessions } from '@/domain/sessions';
import { loadData, saveData } from '@/state/storage';
import { StoreProvider } from '@/state/store';

import { data } from './fixtures';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-router', () => ({ router: { replace: jest.fn() }, Redirect: () => null, useLocalSearchParams: () => ({}) }));

test('a whole session is recorded only after the farewell', async () => {
  await AsyncStorage.clear();
  await saveData(data());
  await render(<StoreProvider><SessionScreen session={sessions[0]} /></StoreProvider>);

  await fireEvent.press(await screen.findByText('Empezar'));
  for (const step of sessions[0].steps) {
    await fireEvent.press(await screen.findByText(step.ideas[0]));
    expect(screen.getByText(step.talk[1])).toBeTruthy();
    await fireEvent.press(screen.getByText('Seguir'));
  }
  expect((await loadData()).sessions).toHaveLength(0);
  await fireEvent.press(screen.getByText('Hasta pronto'));
  await waitFor(async () => expect((await loadData()).sessions).toHaveLength(1));
  expect(router.replace).toHaveBeenCalledWith(expect.objectContaining({ pathname: '/cuidado/valorar' }));
});
