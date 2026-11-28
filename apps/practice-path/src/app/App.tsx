// App routes and the footer shown on every route (design C15, Requirements 18.3, 18.16);
// `/check` and its header link come from activity-check Requirement 6.1.
import type { ReactNode } from 'react';
import { Link, Route, Routes } from 'react-router';
import { CheckActivityView } from './CheckActivityView.tsx';
import { Footer } from './Footer.tsx';
import { LandingView } from './LandingView.tsx';
import { NotFoundView } from './NotFoundView.tsx';
import { PlayDemoRoute } from './PlayDemoRoute.tsx';

export function App(): ReactNode {
  return (
    <div className="pp-app">
      <header className="pp-header">
        <Link to="/" className="pp-brand">
          <span className="pp-brand-mark" aria-hidden="true">
            ✏️
          </span>
          Practice Path
        </Link>
        <Link to="/check" className="pp-nav-link">
          Check an activity
        </Link>
      </header>
      <main className="pp-main">
        <Routes>
          <Route path="/" element={<LandingView />} />
          <Route path="/play/demo/:id" element={<PlayDemoRoute />} />
          <Route path="/check" element={<CheckActivityView />} />
          <Route path="*" element={<NotFoundView />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
