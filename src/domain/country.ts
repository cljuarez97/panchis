/** First country where Panchis is used. Phone numbers must be checked again before every release. */
export const country = {
  name: 'Guatemala',
  emergency: { number: '122', hint: 'En Guatemala: 122 Bomberos Voluntarios o 123 Bomberos Municipales. Comprueba cuál atiende tu zona.' },
  emotionalSupport: { number: '1582', hint: 'Línea 1582 de ALMA: apoyo psicológico gratuito para ti o para tu familia, de lunes a viernes de 7:00 a 19:00.' },
} as const;

const PREFERRED = ['es-gt', 'es-419', 'es-us', 'es-mx'];

/** Devices rarely ship a Guatemalan voice, so fall back to the closest Spanish one. */
export function pickVoiceLanguage(available: string[]): string {
  const find = (test: (tag: string) => boolean) => available.find(l => test(l.toLowerCase().replace('_', '-')));
  for (const wanted of PREFERRED) {
    const match = find(tag => tag === wanted);
    if (match) return match;
  }
  return find(tag => tag.startsWith('es')) ?? 'es-MX';
}
