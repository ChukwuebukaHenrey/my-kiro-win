// Browser entry of the DREAME landing site. The shared theme is loaded for the real player in the
// lab (restyled there through its own --dr-* tokens), then the landing's own styles.
import '@dreame/ui/tokens.css';
import '@dreame/ui/components.css';
import './styles/base.css';
import './styles/nav-hero.css';
import './styles/machine.css';
import './styles/sections.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';

const rootElement = document.getElementById('root');
if (rootElement === null) {
  throw new Error('DREAME site: the #root element is missing from index.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
