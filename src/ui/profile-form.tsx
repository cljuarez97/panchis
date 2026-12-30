import { useState } from 'react';

import { country } from '@/domain/country';
import { profileSchema, type Profile, type Support, type TextSize } from '@/domain/model';

import { Body, Button, Choice, Field } from './kit';

const blank: Profile = { personName: '', carerName: '', carerPhone: '', emergencyNumber: country.emergency.number, pin: '', support: 'moderado', textSize: 'normal' };
const supportLabels: Record<Support, string> = { leve: 'Leve', moderado: 'Moderado' };
const textLabels: Record<TextSize, string> = { normal: 'Normal', grande: 'Grande' };

export function ProfileForm({ initial = blank, submit, onSave }: { initial?: Profile; submit: string; onSave: (profile: Profile) => void }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof Profile, string>>>({});
  const field = (key: Exclude<keyof Profile, 'support' | 'textSize'>) => ({
    value: form[key], error: errors[key],
    onChangeText: (text: string) => { setForm({ ...form, [key]: text }); setErrors({ ...errors, [key]: undefined }); },
  });
  const save = () => {
    const result = profileSchema.safeParse(form);
    if (result.success) { setErrors({}); onSave(result.data); return; }
    setErrors(Object.fromEntries(result.error.issues.map(i => [i.path[0], i.message]).reverse()));
  };
  return (
    <>
      <Field label="Nombre de la persona a la que cuidas" autoComplete="off" {...field('personName')} />
      <Field label="Tu nombre" autoComplete="given-name" {...field('carerName')} />
      <Field label="Tu teléfono" keyboardType="phone-pad" autoComplete="tel" hint="Es el número que marca su botón de llamada. Si Panchis está en tu celular, pon el de otro familiar." {...field('carerPhone')} />
      <Field label="Número de emergencias" keyboardType="phone-pad" hint={country.emergency.hint} {...field('emergencyNumber')} />
      <Field label="PIN de 4 cifras" keyboardType="number-pad" maxLength={4} autoComplete="off" hint="Evita entrar por accidente en tu zona. No cifra los datos." {...field('pin')} />
      <Choice label="Apoyo en las sesiones" options={supportLabels} value={form.support} onChange={support => setForm({ ...form, support })} />
      <Body soft>Leve: pregunta abierta, luego pista e ideas. Moderado: frases cortas e ideas a la vista.</Body>
      <Choice label="Tamaño de letra en su pantalla" options={textLabels} value={form.textSize} onChange={textSize => setForm({ ...form, textSize })} />
      <Button kind="primary" label={submit} onPress={save} />
    </>
  );
}
