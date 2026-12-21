import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import './styles/tokens.css';
import './styles/hero.css';
import { App } from './App';

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Hydrate build-time prerendered HTML cleanly; fall back to CSR during `vite dev`
if (container.hasChildNodes() && container.innerHTML.trim() !== '<!--app-html-->') {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
