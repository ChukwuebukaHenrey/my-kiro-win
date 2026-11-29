// Hero: what DREAME is in one line, and the machine, whose screen is a real activity.
import type { ReactNode } from 'react';
import { DOCS_URL } from '../data.ts';
import { External } from '../External.tsx';
import { ArrowRight, ArrowUpRight } from '../Icons.tsx';
import { Machine } from '../machine/Machine.tsx';

export function Hero(): ReactNode {
  return (
    <section className="hero ds-wrap" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="ds-label">Open-source toolkit · Kiroween 2026</p>
        <h1 id="hero-title" className="hero-title ds-display">
          <span className="hero-line">Build things</span> <span className="hero-line">people can</span>{' '}
          <span className="hero-line">
            <span className="hero-play">play.</span>
          </span>
        </h1>
        <p className="ds-lead">
          Quizzes, practice lessons and product pickers, written as JSON. DREAME checks activity definitions against
          documented structural and supported semantic rules before playback, then plays them in a small runtime.
        </p>
        <div className="hero-actions">
          <External href={DOCS_URL} className="ds-key">
            Start building <ArrowUpRight className="ds-icon-sm" />
          </External>
          <a className="ds-key ds-key-ghost" href="#showcase">
            Explore the showcase <ArrowRight className="ds-icon-sm" />
          </a>
        </div>
        <ul className="hero-facts">
          <li>No sign-up</li>
          <li>No tracking</li>
          <li>MIT licensed</li>
        </ul>
      </div>
      <div className="hero-stage">
        <div className="machine-frame">
          <Machine />
        </div>
        <p className="hero-hint">
          <span className="hero-hint-lamp" aria-hidden="true" />
          <span>
            The screen is live: press <b>PLAY</b>, steer with the joystick, or tap an answer.
          </span>
        </p>
      </div>
    </section>
  );
}
