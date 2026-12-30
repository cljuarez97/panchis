import { cheers, goodVoices, pickVoice, spokenHome, utterances, voiceLabels, type DeviceVoice } from '@/domain/voice';

const voice = (name: string, language: string, over: Partial<DeviceVoice> = {}): DeviceVoice => ({ identifier: name, name, language, ...over });
const names = (voices: DeviceVoice[]) => voices.map(v => v.name);

test('natural voices win over the robotic ones that Apple lists first', () => {
  const mac = [voice('Eddy (Español (México))', 'es_MX'), voice('Grandma (Español (México))', 'es-MX'), voice('Mónica', 'es-ES'), voice('Paulina', 'es-MX'), voice('Samantha', 'en-US')];
  expect(names(goodVoices(mac))).toEqual(['Paulina', 'Mónica']);
  expect(names(goodVoices(mac.slice(0, 1)))).toEqual(['Eddy (Español (México))']);
});
test('better quality first, but always the closest accent', () => {
  const list = [voice('Mónica (Premium)', 'es-ES'), voice('Paulina', 'es-MX'), voice('Juan', 'es-MX', { quality: 'Enhanced' }), voice('Local', 'es-GT')];
  expect(names(goodVoices(list))).toEqual(['Juan', 'Local', 'Paulina', 'Mónica (Premium)']);
});
test('online voices are never used', () => {
  expect(goodVoices([voice('Google español', 'es-ES', { localService: false }), voice('es-us-x-sfb-network', 'es-US')])).toEqual([]);
});
test('a chosen voice missing on this phone falls back to the best one', () => {
  const list = [voice('Paulina', 'es-MX'), voice('Mónica', 'es-ES')];
  expect(pickVoice(list, 'Mónica')?.name).toBe('Mónica');
  expect(pickVoice(list, 'es-us-x-sfb-local')?.name).toBe('Paulina');
  expect(pickVoice([], 'Mónica')).toBeNull();
});
test('codes are shown as readable names', () => {
  expect(Object.values(voiceLabels([voice('Paulina (mejorada)', 'es-MX'), voice('es-us-x-sfb-local', 'es-US'), voice('español España', 'es_ES')]))).toEqual(['Paulina, México', 'Voz 2, español de EE. UU.', 'Voz 3, España']);
});
test('the cheerful style is brighter but stays slow and never shrill', () => {
  const [hello, line] = utterances('¡Buenos días, Rosa! Es lunes por la mañana.', 'alegre', 'manana');
  expect(hello.text).toBe('¡Buenos días, Rosa!');
  expect(hello.pitch).toBeGreaterThan(line.pitch);
  expect(line.pitch).toBeGreaterThan(1);
  for (const u of [hello, line]) { expect(u.pitch).toBeLessThanOrEqual(1.15); expect(u.rate).toBeLessThan(1); }
});
test('at night the voice is always calm and adds nothing', () => {
  expect(utterances('Es de noche. Puede descansar.', 'alegre', 'noche')).toEqual(utterances('Es de noche. Puede descansar.', 'serena', 'noche'));
  expect(spokenHome({ moment: 'noche', title: 'Es de noche', line: 'Puede descansar.' }, 1)).toBe('Es de noche. Puede descansar.');
});
test('the greeting changes from one day to the next', () => {
  const home = { moment: 'manana', title: 'Buenos días, Rosa', line: 'Está en casa.' } as const;
  expect(spokenHome(home, 0)).toBe(`¡Buenos días, Rosa! ${cheers[0]} Está en casa.`);
  expect(spokenHome(home, 1)).not.toBe(spokenHome(home, 0));
});
