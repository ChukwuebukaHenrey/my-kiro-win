// App routes and the footer shown on every route.
import type { ReactNode } from 'react';
import { Link, Route, Routes } from 'react-router';
import { Footer } from './Footer.tsx';
import { LandingView } from './LandingView.tsx';
import { NotFoundView } from './NotFoundView.tsx';
import { PlayDemoRoute } from './PlayDemoRoute.tsx';

export function App(): ReactNode {
  return (
    <div className="quizsprint-app">
      <header className="quizsprint-header">
        <Link to="/" className="quizsprint-brand">
          Quiz Sprint
        </Link>
      </header>
      <main className="quizsprint-main">
        <Routes>
          <Route path="/" element={<LandingView />} />
          <Route path="/play/demo/:id" element={<PlayDemoRoute />} />
          <Route path="*" element={<NotFoundView />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
