// The landing page at `/`. The only toolkit statement is the Brief §0 sentence quoted in
// `.kiro/steering/product.md`.
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { DEMOS } from '../demos.ts';

export function LandingView(): ReactNode {
  return (
    <section className="dr-node quizsprint-landing">
      <h1 className="dr-heading">Quiz Sprint</h1>
      <p className="dr-body">
        The toolkit checks activity definitions against documented structural and supported semantic rules before
        playback.
      </p>
      <ul className="quizsprint-demos">
        {DEMOS.map((demo) => (
          <li key={demo.id}>
            <Link className="quizsprint-demo-card" to={`/play/demo/${demo.id}`}>
              {demo.title}
            </Link>
          </li>
        ))}
      </ul>
      <p className="quizsprint-trust">No sign-up · No tracking · Open source</p>
    </section>
  );
}
