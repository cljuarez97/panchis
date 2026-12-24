import { longDate, weekday } from './dates';
import type { Support } from './model';

export type ArtName = 'cafe' | 'playa' | 'musica' | 'pan' | 'casa';
type Step = {
  title: string; ask: string; clue: string; ideas: string[]; more?: string[];
  /** Follow-up line for mild and moderate support. */
  talk: [string, string];
  full?: string; art?: ArtName;
};
export type Session = { id: string; theme: string; name: string; prep: string; steps: Step[] };

/**
 * Themes follow the manual described in Woods et al. 2023 (Cochrane CD005562.pub3):
 * senses, remembering the past, people and objects, everyday practical issues.
 * Every idea is a valid answer. The person is always addressed as "usted"; `prep` speaks to the carer. PENDING CLINICAL REVIEW: texts, levels and pacing.
 */
export const sessions: Session[] = [
  { id: 'aromas', theme: 'Los sentidos', name: 'Aromas y sabores', prep: 'Ten a mano café, canela o una fruta.', steps: [
    { art: 'cafe', title: 'El olor del café', ask: '¿A qué le recuerda?', clue: 'Piense en una cocina por la mañana.', ideas: ['Al desayuno', 'A una visita'], more: ['Al trabajo', 'A mi casa'], talk: ['¿Quién estaba con usted?', 'Es un olor muy agradable.'] },
    { title: 'Dulce o salado', ask: '¿Qué le apetece más?', clue: 'El chocolate es dulce y el queso es salado.', ideas: ['Dulce', 'Salado'], more: ['Los dos', 'Picante'], talk: ['¿Cuál es su plato favorito?', 'Suena muy rico.'] },
    { title: 'Frutas que nos gustan', ask: 'Digamos todas las que se nos ocurran.', clue: 'Una es amarilla y se pela con la mano.', ideas: ['Banano', 'Naranja'], more: ['Mango', 'Jocote'], talk: ['¿Qué otra fruta añadimos?', 'Es una fruta muy rica.'] },
  ] },
  { id: 'texturas', theme: 'Los sentidos', name: 'Tocar y escuchar', prep: 'Ten a mano una chamarra, una cuchara y algo que suene.', steps: [
    { title: 'Una chamarra suave', ask: '¿Qué le apetece hacer con ella?', clue: 'Sirve cuando hace frío.', ideas: ['Taparme', 'Doblarla'], more: ['Guardarla', 'Sentarme encima'], talk: ['¿Quién tejía en su casa?', 'Se está muy a gusto.'] },
    { title: 'Sonidos de la casa', ask: '¿Cuál le gusta más?', clue: 'Uno llega de la cocina y otro de la calle.', ideas: ['La lluvia', 'Los pájaros'], more: ['La radio', 'La olla'], talk: ['¿Qué sonaba en su casa de antes?', 'Es un sonido bonito.'] },
    { title: 'Los colores', ask: '¿Cuál le gusta para vestir?', clue: 'Uno es como el cielo.', ideas: ['Azul', 'Rojo'], more: ['Verde', 'Blanco'], talk: ['¿Qué prenda tiene de ese color?', 'Es un color muy bonito.'] },
  ] },
  { id: 'paseos', theme: 'Recordar el pasado', name: 'Paseos y fiestas', prep: 'Ten a mano una foto o una canción alegre de la familia.', steps: [
    { art: 'playa', title: 'Un día de playa', ask: '¿Qué haría al llegar?', clue: 'Hay agua, arena y una palmera con sombra.', ideas: ['Mojar los pies', 'Buscar sombra'], more: ['Caminar', 'Comer algo'], talk: ['¿Con quién le gustaría ir?', 'Qué buen plan.'] },
    { art: 'musica', title: 'Música para bailar', ask: '¿Cuál le alegra más?', clue: 'Una se toca con teclas de madera.', ideas: ['Marimba', 'Boleros'], more: ['Rancheras', 'Cumbia'], talk: ['¿Cantamos un pedacito?', 'Qué música tan alegre.'] },
    { title: 'Carta o llamada', ask: '¿Qué le gusta más recibir?', clue: 'Una se guarda en un cajón. La otra trae la voz.', ideas: ['Una carta', 'Una llamada'], more: ['Una visita', 'Una foto'], talk: ['¿Qué tiene de especial?', 'Siempre alegra el día.'] },
  ] },
  { id: 'oficios', theme: 'Recordar el pasado', name: 'Juegos y oficios', prep: 'Cuenta tú primero algo de tu infancia.', steps: [
    { title: 'Juegos de la calle', ask: '¿A cuál jugaría hoy?', clue: 'En uno se salta y en otro se corre.', ideas: ['La cuerda', 'La pelota'], more: ['Los cincos', 'El escondite'], talk: ['¿Quién jugaba con usted?', 'Qué juego tan divertido.'] },
    { title: 'Oficios', ask: '¿Cuál le parece más bonito?', clue: 'Uno trabaja con pan y otro con madera.', ideas: ['Hacer pan', 'Coser'], more: ['Carpintería', 'Enseñar'], talk: ['¿Qué se necesita para hacerlo bien?', 'Es un oficio muy bonito.'] },
    { title: 'Comida de domingo', ask: '¿Qué no puede faltar en la mesa?', clue: 'Salen calientes del comal.', ideas: ['Tortillas', 'Caldo'], more: ['Arroz', 'Postre'], talk: ['¿Quién cocinaba?', 'Qué rica comida.'] },
  ] },
  { id: 'refranes', theme: 'Personas y objetos', name: 'Refranes', prep: 'Digan los refranes en voz alta. Si no sale el final, léelo tú.', steps: [
    { title: 'Más vale tarde…', ask: '¿Cómo lo terminaría?', clue: 'El final empieza por «que».', ideas: ['que nunca'], full: 'Más vale tarde que nunca', talk: ['¿Cuándo lo decimos?', 'Un refrán de toda la vida.'] },
    { title: 'Al mal tiempo…', ask: '¿Cómo lo terminaría?', clue: 'El final empieza por «buena».', ideas: ['buena cara'], full: 'Al mal tiempo, buena cara', talk: ['¿Qué le pone de buen humor?', 'Un refrán de toda la vida.'] },
    { title: 'De tal palo…', ask: '¿Cómo lo terminaría?', clue: 'El final empieza por «tal».', ideas: ['tal astilla'], full: 'De tal palo, tal astilla', talk: ['¿A quién se parece usted?', 'Un refrán de toda la vida.'] },
  ] },
  { id: 'objetos', theme: 'Personas y objetos', name: 'Cosas de cada sitio', prep: 'Ten a mano dos o tres objetos de la cocina.', steps: [
    { title: 'Cosas de la cocina', ask: 'Digamos todas las que se nos ocurran.', clue: 'Una sirve para tomar la sopa.', ideas: ['Cuchara', 'Olla'], more: ['Taza', 'Mantel'], talk: ['¿Qué otra cosa añadimos?', 'Hace mucha falta en la cocina.'] },
    { art: 'casa', title: 'Cosas del jardín', ask: '¿Qué le gustaría tener?', clue: 'Una da sombra y otra da color.', ideas: ['Flores', 'Un árbol'], more: ['Una banca', 'Una fuente'], talk: ['¿Dónde lo pondríamos?', 'Quedaría muy bonito.'] },
    { title: 'Para salir de viaje', ask: '¿Qué ponemos en la maleta?', clue: 'Una abriga y otra protege del sol.', ideas: ['Un suéter', 'Un sombrero'], more: ['Zapatos', 'Un libro'], talk: ['¿A dónde iríamos?', 'Siempre viene bien.'] },
  ] },
  { id: 'cafe', theme: 'Vida diaria', name: 'Café y mesa', prep: 'Ten a mano tazas y servilletas. El agua caliente la manejas tú.', steps: [
    { art: 'cafe', title: 'Preparamos café', ask: '¿Qué necesitamos?', clue: 'Hace falta algo para servirlo.', ideas: ['Agua', 'Tazas'], more: ['Café', 'Azúcar'], talk: ['¿Y qué hacemos después?', 'Sí, nos hace falta.'] },
    { title: 'Ponemos la mesa', ask: '¿Qué ponemos para dos?', clue: 'Piense en la hora del cafecito.', ideas: ['Servilletas', 'Platos'], more: ['Cucharas', 'Flores'], talk: ['¿Cuántas cosas ponemos?', 'La mesa queda muy bien.'] },
    { art: 'pan', title: 'Vamos al mercado', ask: '¿Qué compramos?', clue: 'Puede ser algo para el cafecito.', ideas: ['Pan dulce', 'Fruta'], more: ['Queso', 'Flores'], talk: ['¿Cuánto cree que cuesta?', 'Buena compra.'] },
  ] },
  { id: 'casa', theme: 'Vida diaria', name: 'Cuidar la casa', prep: 'Ten a mano unas toallas para doblar y una planta para regar.', steps: [
    { title: 'Doblamos la ropa', ask: '¿Por dónde empezamos?', clue: 'Unas son grandes y otras pequeñas.', ideas: ['Las toallas', 'Las camisas'], more: ['Los calcetines', 'Las sábanas'], talk: ['¿Dónde la guardamos?', 'Queda muy bien doblado.'] },
    { art: 'casa', title: 'Regamos las plantas', ask: '¿Cuál regamos primero?', clue: 'Una está junto a la ventana.', ideas: ['La de la ventana', 'La más grande'], more: ['La que tiene flor', 'La más seca'], talk: ['¿Qué más necesita una planta?', 'Le va a sentar muy bien.'] },
    { title: 'El tiempo de hoy', ask: 'Miremos por la ventana. ¿Qué nos ponemos?', clue: 'Fíjese en si hay sol o nubes.', ideas: ['Algo ligero', 'Algo abrigado'], more: ['Un sombrero', 'Un paraguas'], talk: ['¿Qué tiempo le gusta más?', 'Buena elección.'] },
  ] },
];

export type SessionState = { step: number; help: 0 | 1 | 2; picked: string | null };
export type SessionAction = { type: 'help' } | { type: 'pick'; idea: string } | { type: 'next' };
export const initialSession: SessionState = { step: 0, help: 0, picked: null };
export const isFarewell = (s: Session, state: SessionState) => state.step === s.steps.length + 1;

export const sessionReducer = (session: Session) => (state: SessionState, action: SessionAction): SessionState => {
  if (action.type === 'help') return { ...state, help: state.help === 0 ? 1 : 2 };
  if (action.type === 'pick') return { ...state, picked: action.idea };
  return isFarewell(session, state) ? state : { step: state.step + 1, help: 0, picked: null };
};

export type SessionView = { title: string; line: string; ideas: string[]; help: string | null; next: string; art?: ArtName };

/** There is no wrong answer anywhere: every idea continues the conversation and "next" is always available. */
export function sessionView(session: Session, state: SessionState, support: Support, personName: string, now: Date): SessionView {
  const mild = support === 'leve';
  if (state.step === 0)
    return { title: `Hola, ${personName}`, line: mild ? `Hoy es ${longDate(now)}.` : `Hoy es ${weekday(now)}.`, ideas: [], help: null, next: 'Empezar', art: 'casa' };
  if (isFarewell(session, state))
    return { title: `Gracias, ${personName}`, line: 'Ha sido un buen rato.', ideas: [], help: null, next: 'Hasta pronto', art: 'casa' };
  const step = session.steps[state.step - 1];
  if (state.picked !== null)
    return { title: step.full ?? state.picked, line: step.talk[mild ? 0 : 1], ideas: [], help: null, next: 'Seguir', art: step.art };
  if (!mild) return { title: step.title, line: step.ask, ideas: step.ideas, help: null, next: 'Seguir', art: step.art };
  return {
    title: step.title,
    line: state.help > 0 ? step.clue : step.ask,
    ideas: state.help === 2 ? [...step.ideas, ...(step.more ?? [])] : [],
    help: state.help === 0 ? 'Una pista' : state.help === 1 ? 'Ver ideas' : null,
    next: 'Seguir',
    art: step.art,
  };
}
