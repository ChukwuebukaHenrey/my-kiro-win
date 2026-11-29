// The DREAME landing page: a short tour of one factory. The machine plays a real activity (hero),
// two products come off the line (showcase), the line shows how an activity is made (how it
// works), the parts are laid out (framework), the bench lets you break one (lab), and the line
// powers down (finale). Claims use only the Brief §0 / §0a wording in `.kiro/steering/product.md`.
import type { ReactNode } from 'react';
import { Finale } from './sections/Finale.tsx';
import { Hero } from './sections/Hero.tsx';
import { Lab } from './sections/Lab.tsx';
import { Line } from './sections/Line.tsx';
import { Nav } from './sections/Nav.tsx';
import { Parts } from './sections/Parts.tsx';
import { Showcase } from './sections/Showcase.tsx';

export function App(): ReactNode {
  return (
    <div className="ds-page">
      <a className="ds-skip" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <span id="top" />
        <Hero />
        <Showcase />
        <Line />
        <Parts />
        <Lab />
      </main>
      <Finale />
    </div>
  );
}
