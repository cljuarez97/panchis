import type { Moment } from './dates';
import type { VoiceStyle } from './model';

export type DeviceVoice = { identifier: string; name: string; language: string; quality?: string; localService?: boolean };

/** Latin American voices first: the closest ones to how people speak in Guatemala. */
const REGIONS: Record<string, { score: number; label: string }> = {
  'es-gt': { score: 110, label: 'Guatemala' }, 'es-419': { score: 105, label: 'Latinoamérica' }, 'es-mx': { score: 102, label: 'México' },
  'es-us': { score: 101, label: 'español de EE. UU.' }, 'es-es': { score: 50, label: 'España' },
};
const tagOf = (v: DeviceVoice) => v.language.toLowerCase().replace('_', '-');

/** Apple ships old synthetic voices and joke voices next to the natural ones, sometimes earlier in the list. */
const ROBOTIC = /eloquence|speech\.synthesis\.voice|espeak|^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
const PREMIUM = /premium|natural|neural/i;
const ENHANCED = /enhanced|mejorada/i;

/** Online voices would send private memories to another company, and they fail without a connection. */
const isOnline = (v: DeviceVoice) => v.localService === false || /-network$/i.test(v.identifier);

function score(v: DeviceVoice): number {
  const text = `${v.identifier} ${v.name} ${v.quality ?? ''}`;
  const quality = PREMIUM.test(text) ? 40 : ENHANCED.test(text) ? 30 : /super-compact/i.test(text) ? -10 : 0;
  return (REGIONS[tagOf(v)]?.score ?? 80) + quality;
}

export function goodVoices(voices: DeviceVoice[]): DeviceVoice[] {
  const spanish = voices.filter(v => /^es\b/.test(tagOf(v)) && !isOnline(v));
  const natural = spanish.filter(v => !ROBOTIC.test(v.identifier) && !ROBOTIC.test(v.name));
  return [...(natural.length > 0 ? natural : spanish)].sort((a, b) => score(b) - score(a)).slice(0, 6);
}

/** A copy restored on another phone may name a voice that does not exist there. */
export const pickVoice = (voices: DeviceVoice[], wanted: string | null) => {
  const good = goodVoices(voices);
  return good.find(v => v.identifier === wanted) ?? good[0] ?? null;
};

export function voiceLabels(voices: DeviceVoice[]): Record<string, string> {
  return Object.fromEntries(voices.map((v, i) => {
    const plain = v.name.replace(/\s*\(.*$/, '').trim();
    // Android and some browsers use codes such as "es-us-x-sfb-local" or the name of the language.
    const name = /^[\p{Lu}][\p{L} ]+$/u.test(plain) && !/^(Spanish|Español)/i.test(plain) ? plain : `Voz ${i + 1}`;
    return [v.identifier, `${name}, ${REGIONS[tagOf(v)]?.label ?? tagOf(v)}`];
  }));
}

export type Utterance = { text: string; pitch: number; rate: number };

/**
 * "Alegre" is only slightly brighter and still slow. Talking to people with dementia as if they were children has been
 * linked to more resistance to care (Williams et al. 2009, https://doi.org/10.1177/1533317508318472).
 */
export function utterances(text: string, style: VoiceStyle, moment: Moment): Utterance[] {
  const sentences = text.match(/[^.!?…]+[.!?…]*/g)?.map(t => t.trim()).filter(Boolean) ?? [];
  // At night the voice is always calm, so that it helps to rest.
  if (style === 'serena' || moment === 'noche') return sentences.map(t => ({ text: t, pitch: 1, rate: 0.85 }));
  return sentences.map(t => ({ text: t, pitch: t.endsWith('!') ? 1.14 : 1.07, rate: t.endsWith('!') ? 0.95 : 0.9 }));
}

export const cheers = ['¡Qué gusto saludarle!', '¡Qué alegría estar con usted!', '¡Me encanta acompañarle!', '¡Qué bueno verle por aquí!'];

export function spokenHome({ moment, title, line }: { moment: Moment; title: string; line: string }, day: number): string {
  return moment === 'noche' ? `${title}. ${line}` : `¡${title}! ${cheers[day % cheers.length]} ${line}`;
}
