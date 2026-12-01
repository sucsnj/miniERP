import { Html, Head, Main, NextScript } from 'next/document';

const bootstrapScript = `
  try {
    const theme = localStorage.getItem('themeMode');
    if (theme === 'light' || theme === 'dark') {
      document.documentElement.dataset.theme = theme;
    }
    const rawZoom = localStorage.getItem('uiZoom');
    if (rawZoom !== null) {
      const zoomValue = Math.round(Number(rawZoom));
      if (Number.isFinite(zoomValue) && zoomValue >= 80 && zoomValue <= 120 && zoomValue !== 100) {
        const factor = String(zoomValue / 100);
        document.documentElement.style.setProperty('zoom', factor);
        document.documentElement.style.setProperty('--ui-zoom', factor);
      }
    }
  } catch {}
`;

export default function Document() {
  return (
    <Html lang="pt-BR" suppressHydrationWarning>
      <Head>
        <script dangerouslySetInnerHTML={{ __html: bootstrapScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
