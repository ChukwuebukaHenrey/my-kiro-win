// Browser entry of the DREAME landing site: shared theme, site styles, then the page.
import '@dreame/ui/tokens.css';
import '@dreame/ui/components.css';
import './site.css';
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
