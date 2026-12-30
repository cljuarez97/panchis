import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from './theme';

/** `alone` is for pages without the navigation bar above, which already keeps clear of the status bar. */
export function Page({ children, alone }: { children: ReactNode; alone?: boolean }) {
  return (
    <SafeAreaView style={s.page} edges={alone ? ['top', 'left', 'right', 'bottom'] : ['left', 'right', 'bottom']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView enabled={Platform.OS !== 'web'} behavior="padding" style={s.page}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View role="main" style={s.column}>{children}</View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Heading({ children, level = 2 }: { children: ReactNode; level?: 1 | 2 }) {
  return <Text role="heading" aria-level={level} style={level === 1 ? s.h1 : s.h2}>{children}</Text>;
}
export const Body = ({ children, soft }: { children: ReactNode; soft?: boolean }) => <Text style={[s.body, soft && s.soft]}>{children}</Text>;
export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={s.section}><Heading>{title}</Heading>{children}</View>
);

type ButtonProps = { label: string; onPress: () => void; kind?: 'plain' | 'primary' | 'danger'; hint?: string };
export function Button({ label, onPress, kind = 'plain', hint }: ButtonProps) {
  return (
    <Pressable role="button" aria-label={hint ? `${label}: ${hint}` : label} onPress={onPress}
      style={({ pressed }) => [s.button, kind === 'primary' && s.primary, kind === 'danger' && s.danger, pressed && s.pressed]}>
      <Text style={[s.buttonText, kind !== 'plain' && s.onColor]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, error, hint, ...input }: TextInputProps & { label: string; error?: string; hint?: string }) {
  return (
    <View style={s.field}>
      <Text aria-hidden style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={colors.soft} {...input} aria-label={error ? `${label}. ${error}` : label} accessibilityHint={error ?? hint} style={[s.input, !!error && s.inputError]} />
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
      {error ? <Text role="alert" style={s.error}>{error}</Text> : null}
    </View>
  );
}

export function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: Record<T, string>; value: T | null; onChange: (value: T) => void }) {
  return (
    <View role="radiogroup" aria-label={label} style={s.field}>
      <Text style={s.label}>{label}</Text>
      <View style={s.row}>
        {(Object.keys(options) as T[]).map(key => (
          <Pressable key={key} role="radio" aria-checked={value === key} onPress={() => onChange(key)} style={[s.button, value === key && s.selected]}>
            <Text style={[s.buttonText, value === key && s.onColor]}>{options[key]}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function Banner({ tone, title, children }: { tone: 'ok' | 'warn' | 'danger'; title?: string; children: ReactNode }) {
  const look = { ok: [colors.tint, colors.brand], warn: [colors.warnTint, colors.warn], danger: [colors.dangerTint, colors.danger] }[tone];
  return (
    <View role={tone === 'danger' ? 'alert' : 'status'} style={[s.banner, { backgroundColor: look[0] }]}>
      {title ? <Text style={[s.label, { color: look[1] }]}>{title}</Text> : null}
      <Text style={[s.body, { color: look[1] }]}>{children}</Text>
    </View>
  );
}

export const Row = ({ children }: { children: ReactNode }) => <View style={s.row}>{children}</View>;
export const Item = ({ title, detail, children }: { title: string; detail: string; children?: ReactNode }) => (
  <View style={s.item}>
    <View style={s.itemText}><Text style={s.body}>{title}</Text><Text style={s.hint}>{detail}</Text></View>
    {children}
  </View>
);

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  scroll: { flexGrow: 1, padding: 16 },
  column: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: 20 },
  h1: { fontSize: 28, lineHeight: 34, fontWeight: '700', color: colors.ink },
  h2: { fontSize: 20, lineHeight: 26, fontWeight: '700', color: colors.ink },
  body: { fontSize: 17, lineHeight: 25, color: colors.ink },
  soft: { color: colors.soft },
  section: { backgroundColor: colors.paper, borderRadius: 16, padding: 16, gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper },
  primary: { backgroundColor: colors.brand, borderColor: colors.brand },
  danger: { backgroundColor: colors.danger, borderColor: colors.danger },
  selected: { backgroundColor: colors.ink, borderColor: colors.ink },
  pressed: { opacity: 0.8 },
  buttonText: { fontSize: 17, lineHeight: 24, color: colors.ink, textAlign: 'center' },
  onColor: { color: colors.paper },
  field: { gap: 6 },
  label: { fontSize: 17, lineHeight: 24, fontWeight: '700', color: colors.ink },
  input: { minHeight: 48, borderWidth: 1, borderColor: colors.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 17, color: colors.ink, backgroundColor: colors.paper },
  inputError: { borderColor: colors.danger, borderWidth: 2 },
  hint: { fontSize: 15, lineHeight: 21, color: colors.soft },
  error: { fontSize: 15, lineHeight: 21, color: colors.danger },
  banner: { borderRadius: 12, padding: 14, gap: 4 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: '#c9d4cf', paddingTop: 12 },
  itemText: { flex: 1 },
});
