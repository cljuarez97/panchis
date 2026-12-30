import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

const base = process.env.EXPO_BASE_URL ?? '';

export default function Html({ children }: PropsWithChildren) {
  // bodyNodes carries the JavaScript bundles: without it the page never becomes interactive.
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();
  return (
    <html {...htmlAttributes} lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content" />
        <meta name="description" content="Panchis acompaña a personas con pérdida de memoria y a quienes las cuidan." />
        <link rel="manifest" href={`${base}/manifest.webmanifest`} />
        <link rel="apple-touch-icon" href={`${base}/icon-192.png`} />
        <meta name="theme-color" content="#cfe6f5" />
        <title>Panchis</title>
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
