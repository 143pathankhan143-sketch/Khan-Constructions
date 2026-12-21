import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';

/**
 * Build-time static prerendering entry.
 * Produces real semantic HTML inside `dist/index.html` before client JS runs
 * so search crawlers, AI readers, and no-JS browsers receive full page content.
 */
export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
