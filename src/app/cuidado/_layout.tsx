import { Link, router, Slot, usePathname, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useStore } from '@/state/store';
import { Banner, Body, Button, Field, Heading, Page, Section } from '@/ui/kit';
import { colors } from '@/ui/theme';

const links: { href: Href; path: string; label: string }[] = [
  { href: '/cuidado', path: '/cuidado', label: 'Hoy' },
  { href: '/cuidado/sesiones', path: '/cuidado/sesiones', label: 'Sesiones' },
  { href: '/cuidado/recuerdos', path: '/cuidado/recuerdos', label: 'Recuerdos' },
  { href: '/cuidado/bienestar', path: '/cuidado/bienestar', label: 'Bienestar' },
  { href: '/cuidado/ajustes', path: '/cuidado/ajustes', label: 'Ajustes' },
];

export default function CareLayout() {
  const { data, unlocked, storageError } = useStore();
  const path = usePathname();
  if (!unlocked) return <PinScreen />;
  return (
    <SafeAreaView edges={['top']} style={s.root}>
      <View role="navigation" aria-label="Zona de cuidado" style={s.nav}>
        {links.map(l => (
          <Link key={l.path} href={l.href} replace aria-current={path === l.path ? 'page' : undefined} style={[s.link, path === l.path && s.current]}>{l.label}</Link>
        ))}
        <Link href="/" replace style={s.link}>{`Pantalla de ${data.profile?.personName}`}</Link>
      </View>
      {storageError ? <Banner tone="danger">No se han podido guardar los últimos cambios.</Banner> : null}
      <View style={s.content}><Slot /></View>
    </SafeAreaView>
  );
}

function PinScreen() {
  const { data, setUnlocked } = useStore();
  const [value, setValue] = useState('');
  const [byPhone, setByPhone] = useState(false);
  const [error, setError] = useState('');
  const digits = (text: string) => text.replace(/\D/g, '');
  const enter = () => {
    const expected = byPhone ? data.profile?.carerPhone : data.profile?.pin;
    if (expected && digits(value) === digits(expected)) { setUnlocked(true); return; }
    setError(byPhone ? 'No coincide con el teléfono guardado.' : 'El PIN no coincide.');
  };
  return (
    <SafeAreaView style={s.root}>
      <Page>
        <Heading level={1}>Zona de cuidado</Heading>
        <Section title={byPhone ? 'Entrar con tu teléfono' : 'Escribe tu PIN'}>
          <Field key={String(byPhone)} label={byPhone ? 'Tu teléfono' : 'PIN'} value={value} error={error} secureTextEntry={!byPhone} keyboardType="number-pad" autoComplete="off"
            onChangeText={text => { setValue(text); setError(''); }} onSubmitEditing={enter} />
          <Button kind="primary" label="Entrar" onPress={enter} />
          <Button label={byPhone ? 'Usar el PIN' : 'He olvidado el PIN'} onPress={() => { setByPhone(!byPhone); setValue(''); setError(''); }} />
          <Button label={`Volver a la pantalla de ${data.profile?.personName}`} onPress={() => router.replace('/')} />
        </Section>
        <Body soft>Puedes ver o cambiar el PIN en Ajustes.</Body>
      </Page>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.page },
  content: { flex: 1 },
  nav: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, padding: 8, backgroundColor: colors.paper },
  link: { fontSize: 17, lineHeight: 24, paddingHorizontal: 12, paddingVertical: 12, color: colors.ink, borderRadius: 10 },
  current: { backgroundColor: colors.ink, color: colors.paper },
});
