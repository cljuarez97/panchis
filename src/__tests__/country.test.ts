import { pickVoiceLanguage } from '@/domain/country';

test.each([
  [['en-US', 'es-ES', 'es-GT', 'es-MX'], 'es-GT'],
  [['es-ES', 'es-MX'], 'es-MX'],
  [['es_US', 'es-ES'], 'es_US'],
  [['en-US', 'es-ES'], 'es-ES'],
  [['en-US'], 'es-MX'],
  [[], 'es-MX'],
])('from %j picks %s', (available, expected) => {
  expect(pickVoiceLanguage(available)).toBe(expected);
});
