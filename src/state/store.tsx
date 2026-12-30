import { createContext, use, useEffect, useReducer, useState, type Dispatch, type ReactNode } from 'react';

import { emptyData, type AppData } from '@/domain/model';
import { reducer, type Action } from '@/domain/reducer';

import { clearPhotos } from './photos';
import { eraseData, loadData, saveData } from './storage';

type Store = {
  data: AppData;
  dispatch: Dispatch<Action>;
  ready: boolean;
  storageError: boolean;
  unlocked: boolean;
  setUnlocked: (value: boolean) => void;
};
const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(reducer, emptyData);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    loadData()
      .then(loaded => dispatch({ type: 'load', data: loaded }))
      .catch(() => setStorageError(true))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    // The initial empty state is never written: after a failed read it would destroy what is stored.
    if (!ready || data === emptyData) return;
    const write = data.profile ? saveData(data) : Promise.all([eraseData(), clearPhotos()]);
    write.then(() => setStorageError(false)).catch(() => setStorageError(true));
  }, [data, ready]);

  return <StoreContext value={{ data, dispatch, ready, storageError, unlocked, setUnlocked }}>{children}</StoreContext>;
}

export function useStore() {
  const store = use(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
