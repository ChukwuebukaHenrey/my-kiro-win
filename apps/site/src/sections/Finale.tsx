// The last scene: the arm sets the final piece on the pedestal, the line powers down, and the
// links sit on the floor plates beside an oversized wordmark. The page footer.
import { useRef, type ReactNode } from 'react';
import { CHECK_URL, DOCS_URL, LICENSE_URL, PRACTICE_URL, PRIVACY_URL, REPO_URL, SHOP_URL } from '../data.ts';
import { External } from '../External.tsx';
import { ArrowUpRight, GitHub } from '../Icons.tsx';
import { useSeen } from '../motion.ts';

const PLATES = [
  { group: 'Build', links: [{ label: 'Repository', href: REPO_URL }, { label: 'Extending guide', href: DOCS_URL }] },
  {
    group: 'Play',
    links: [
      { label: 'Shop Challenge', href: SHOP_URL },
      { label: 'Practice Path', href: PRACTICE_URL },
      { label: 'Check an activity', href: CHECK_URL },
    ],
  },
  { group: 'Small print', links: [{ label: 'Privacy', href: PRIVACY_URL }, { label: 'MIT License', href: LICENSE_URL }] },
] as const;

export function Finale(): ReactNode {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeen(ref, 0.3);
  return (
    <footer ref={ref} className={seen ? 'finale is-seen' : 'finale'} aria-labelledby="finale-title">
      <div className="ds-wrap finale-top">
        <div className="finale-copy">
          <p className="ds-label">Last station</p>
          <h2 id="finale-title" className="ds-h2">
            Make the next one.
          </h2>
          <p className="ds-lead">
            One command writes a new app with the shared player, routes, tests and a sample activity. The extending
            guide covers new node types.
          </p>
          <p className="finale-cmd">
            <span className="finale-prompt" aria-hidden="true">
              $
            </span>
            <code>pnpm create-app my-app</code>
          </p>
          <div className="hero-actions">
            <External href={DOCS_URL} className="ds-key">
              Start building <ArrowUpRight className="ds-icon-sm" />
            </External>
            <External href={REPO_URL} className="ds-key ds-key-ghost">
              <GitHub className="ds-icon-sm" /> View the source
            </External>
          </div>
        </div>
        <div className="finale-scene" aria-hidden="true">
          <span className="finale-spot" />
          <img className="finale-pedestal" src="/assets/scenes/logo-pedestal.webp" alt="" width={290} height={311} loading="lazy" />
          <img className="finale-arm" src="/assets/scenes/robotic-arm.webp" alt="" width={384} height={329} loading="lazy" />
        </div>
      </div>

      <div className="finale-floor">
        <div className="ds-wrap finale-plates">
          {PLATES.map((plate) => (
            <nav key={plate.group} className="plate" aria-label={plate.group}>
              <p className="plate-head">{plate.group}</p>
              <ul>
                {plate.links.map((l) => (
                  <li key={l.label}>
                    <External href={l.href}>{l.label}</External>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="ds-wrap finale-status">
          <p className="finale-lamps">
            <span className="finale-lamp" aria-hidden="true" />
            Line stopped · No sign-up · No tracking · Open source
          </p>
          <p className="finale-fine">
            These checks catch specified errors, such as missing references or prohibited cycles. They do not establish
            factual accuracy, accessibility, the correctness of custom code, or that every possible interaction behaves
            as intended. Built for Kiroween 2026; the README says which parts were built with Kiro and which with Claude
            Code.
          </p>
        </div>
        <p className="finale-word" aria-hidden="true">
          DREAME
        </p>
      </div>
    </footer>
  );
}
