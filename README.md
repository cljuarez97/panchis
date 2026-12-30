# Panchis

Acompañamiento para personas con demencia leve o moderada y para quienes las cuidan. Expo SDK 58, React Native y TypeScript.

> En desarrollo. No es un producto sanitario, no diagnostica y no debe ser el único control de la medicación. Los contenidos y umbrales están pendientes de revisión clínica.

[Ver la demo](https://cljuarez97.github.io/panchis/) (usa datos inventados).

## Uso

```bash
pnpm install
pnpm web
```

| Comando | Qué hace |
| --- | --- |
| `pnpm test` | Tests con Jest |
| `pnpm typecheck` | Comprueba los tipos |
| `pnpm lint` | ESLint |
| `pnpm build` | Web estática en `dist/` |

## Estructura

- `src/domain`: reglas puras y probadas (rutina, sesiones, avisos de bienestar). Sin React.
- `src/state`: estado y guardado local, validado con Zod al leer.
- `src/ui`: componentes accesibles compartidos.
- `src/app`: pantallas (Expo Router). `/` es la pantalla de la persona y `/cuidado` la zona de quien cuida.

## Reglas del producto

- La pantalla de la persona nunca muestra la medicación; solo la confirma quien cuida.
- A la persona se le habla de usted; a quien cuida, de tú.
- Ninguna respuesta es incorrecta. No hay puntos, tiempo ni niveles perdidos.
- Los avisos recomiendan hablar con un profesional; no interpretan ni diagnostican.
- En celular y en tableta, la persona nunca tiene que desplazarse para encontrar un botón.
- La copia de seguridad es un archivo cifrado con la contraseña de quien cuida (AES-256-GCM, PBKDF2). Sin esa contraseña no se puede abrir. Por ahora solo existe en la versión web.
- El PIN evita entradas accidentales. No es una medida de seguridad y los datos locales no están cifrados por la app.

## País

Preparada para Guatemala: teléfonos, voz y vocabulario en `src/domain/country.ts` y `src/domain/sessions.ts`. Comprueba los teléfonos antes de cada versión.

## Pendiente antes de usarla con personas reales

- Revisión clínica de sesiones (`src/domain/sessions.ts`) y umbrales (`src/domain/wellbeing.ts`).
- Evaluación legal: protección de datos de salud y posible clasificación como producto sanitario.
- Pruebas con personas con demencia, cuidadores y lectores de pantalla.
- Sincronización cifrada entre dispositivos y recordatorios para quien cuida.

Los temas de las sesiones se basan en el manual descrito en [Woods et al. 2023, Cochrane CD005562.pub3](https://pmc.ncbi.nlm.nih.gov/articles/PMC9891430/). Esa revisión no evaluó Panchis.
