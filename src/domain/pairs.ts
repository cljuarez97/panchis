export const deck = ['Flor', 'Sol', 'Casa', 'Sol', 'Casa', 'Flor'] as const;
export type PairName = (typeof deck)[number];
export type PairsState = { chosen: number | null; joined: PairName[] };
export type PairLook = 'joined' | 'chosen' | 'near' | 'plain';
export const initialPairs: PairsState = { chosen: null, joined: [] };

/** A card that does not match simply becomes the new choice; it is never reported as a mistake. */
export function tapCard(state: PairsState, index: number): PairsState {
  const name = deck[index];
  if (state.joined.includes(name)) return state;
  const matches = state.chosen !== null && state.chosen !== index && deck[state.chosen] === name;
  return matches ? { chosen: null, joined: [...state.joined, name] } : { ...state, chosen: index };
}

export function cardLook(state: PairsState, index: number): PairLook {
  if (state.joined.includes(deck[index])) return 'joined';
  if (state.chosen === index) return 'chosen';
  return state.chosen !== null && deck[state.chosen] === deck[index] ? 'near' : 'plain';
}

export function pairsText(state: PairsState): { title: string; line: string } {
  if (state.joined.length === 3) return { title: 'Todas están juntas', line: 'Qué bonitas quedaron.' };
  if (state.chosen === null) return { title: 'Juntamos las iguales', line: 'Toque la que más le guste.' };
  return { title: deck[state.chosen], line: 'La otra tiene el borde de rayas.' };
}
