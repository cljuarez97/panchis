import { useState } from 'react';

import type { Moment } from '@/domain/dates';
import { useStore } from '@/state/store';

import { call } from './actions';
import { BigButton } from './scene';

/** Always calls a known person. If the device cannot call, it shows the number. */
export function CallCarer({ moment }: { moment: Moment }) {
  const { profile } = useStore().data;
  const [failed, setFailed] = useState(false);
  if (!profile) return null;
  return (
    <BigButton moment={moment} look="solid" label={failed ? `${profile.carerName}: ${profile.carerPhone}` : `Llamar a ${profile.carerName}`}
      onPress={async () => setFailed(!(await call(profile.carerPhone)))} />
  );
}
