import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { dateKey, minutesOf, momentOf } from '@/domain/dates';
import { newId } from '@/domain/ids';
import { MEMORY_MAX, promptClue, promptFor } from '@/domain/memories';
import { useStore } from '@/state/store';
import { useNow } from '@/state/use-now';
import { CallCarer } from '@/ui/call-button';
import { BigButton, scaled, Scene, useTextScale } from '@/ui/scene';

type Step = 'asking' | 'empty' | 'saved';

export default function TellMemory() {
  const { dispatch } = useStore();
  const now = useNow();
  const scale = useTextScale();
  const [text, setText] = useState('');
  // Set once and kept: moving the buttons when the keyboard closes would make the tap on "Guardar" miss.
  const [writing, setWriting] = useState(false);
  const [step, setStep] = useState<Step>('asking');
  const moment = momentOf(minutesOf(now));
  const question = promptFor(dateKey(now));
  const save = () => {
    if (!text.trim()) { setStep('empty'); return; }
    dispatch({ type: 'addMemory', memory: { id: newId(), date: dateKey(now), text: text.trim(), hidden: false } });
    setStep('saved');
  };
  const end = <BigButton moment={moment} label="Terminar" onPress={() => router.replace('/')} />;
  if (step === 'saved')
    return (
      <Scene moment={moment} title="Ya está guardado" line="Gracias por contarlo. Lo podrá volver a ver aquí." picture="casa">
        <CallCarer moment={moment} />
        <BigButton moment={moment} label="Ver mis recuerdos" onPress={() => router.replace('/recuerdos')} />
        {end}
      </Scene>
    );
  return (
    <Scene moment={moment} title={question} line={step === 'empty' ? 'Con unas pocas palabras es suficiente.' : writing ? '' : promptClue} board={
        <TextInput multiline onFocus={() => setWriting(true)} value={text} onChangeText={value => { setText(value); setStep('asking'); }} maxLength={MEMORY_MAX} aria-label={question} style={[s.input, scaled(20, 28, scale)]} />
    }>
      <BigButton moment={moment} look={writing ? 'solid' : 'outline'} label="Guardar" onPress={save} />
      {writing ? null : <CallCarer moment={moment} />}
      {end}
    </Scene>
  );
}

const s = StyleSheet.create({
  input: { minHeight: 96, padding: 12, borderRadius: 16, borderWidth: 3, borderColor: '#14251f', backgroundColor: '#fff', color: '#14251f', textAlignVertical: 'top' },
});
