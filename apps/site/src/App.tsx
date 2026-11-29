// The DREAME landing page, laid out after the user's mock "DREAME: Playable experiences,
// beautifully built" (design-refs): hero with the two apps, shared building blocks, a dark
// foundation band, the live "Define it. Check it. Play it." demo, a closing call to action.
// Claims use only the Brief §0 / §0a wording quoted in `.kiro/steering/product.md`; the mock's
// "Share with a link" card is replaced by the scaffold, because share links are not built yet.
import type { ReactNode } from 'react';
import { CodeDemo } from './CodeDemo.tsx';
import { Alert, ArrowRight, ArrowUpRight, Bag, Book, Check, Code, Layers, Play, Shield, Terminal } from './Icons.tsx';
import { LogoMark } from './Logo.tsx';

const REPO_URL = 'https://github.com/ChukwuebukaHenrey/my-kiro-win';
const SHOP_URL = 'https://my-kiro-win-shop-challenge.vercel.app/';
const PRACTICE_URL = 'https://my-kiro-win-practice-path.vercel.app/';
const DOCS_URL = 'https://github.com/ChukwuebukaHenrey/my-kiro-win/blob/main/EXTENDING.md';
const LICENSE_URL = 'https://github.com/ChukwuebukaHenrey/my-kiro-win/blob/main/LICENSE';

const NEW_TAB = ' (opens in a new tab)';

function External({ href, className, children }: { href: string; className?: string; children: ReactNode }): ReactNode {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="ds-visually-hidden">{NEW_TAB}</span>
    </a>
  );
}

function Brand(): ReactNode {
  return (
    <span className="ds-wordmark">
      <LogoMark className="ds-wordmark-mark" />
      DREAME
    </span>
  );
}

/** Product cards of the Shop Challenge preview (emoji stand in for product photos). */
const PRODUCTS = [
  { emoji: '☕', name: 'Ceramic Mug', price: 18, picked: true, tone: 'ds-tone-blue' },
  { emoji: '📓', name: 'Notebook', price: 12, picked: true, tone: 'ds-tone-sand' },
  { emoji: '🪴', name: 'Desk Plant', price: 24, picked: false, tone: 'ds-tone-green' },
] as const;

function ProductCard({ emoji, name, price, picked, tone }: (typeof PRODUCTS)[number]): ReactNode {
  return (
    <span className={picked ? 'ds-product ds-product-picked' : 'ds-product'}>
      <span className={`ds-product-img ${tone}`}>
        <span className="ds-product-emoji">{emoji}</span>
        <span className="ds-product-check">{picked ? <Check className="ds-icon-xs" /> : null}</span>
      </span>
      <span className="ds-product-name">{name}</span>
      <span className="ds-product-price">${price}</span>
    </span>
  );
}

function ShopPreview({ full }: { full: boolean }): ReactNode {
  return (
    <span className="ds-shop">
      {full ? (
        <span className="ds-shop-head">
          <span>
            <span className="ds-mock-title">Build a little joy</span>
            <span className="ds-mock-sub">Pick products to make a bundle within your budget.</span>
          </span>
          <span className="ds-budget-card">
            <span className="ds-budget-row">
              <span>Budget</span>
              <strong>$60</strong>
            </span>
            <span className="ds-bar">
              <span className="ds-bar-fill ds-bar-70" />
            </span>
            <span className="ds-mock-sub">$42 used · $18 left</span>
          </span>
        </span>
      ) : null}
      <span className="ds-shop-body">
        <span className="ds-products">
          {PRODUCTS.map((p) => (
            <ProductCard key={p.name} {...p} />
          ))}
        </span>
        {full ? (
          <span className="ds-bundle">
            <span className="ds-bundle-title">Your bundle</span>
            <span className="ds-bundle-line">
              <span>☕ Ceramic Mug</span>
              <span>$18</span>
            </span>
            <span className="ds-bundle-line">
              <span>📓 Notebook</span>
              <span>$12</span>
            </span>
            <span className="ds-bundle-total">
              <span>Total</span>
              <strong>$30</strong>
            </span>
            <span className="ds-mini-button">
              View bundle <ArrowRight className="ds-icon-xs" />
            </span>
          </span>
        ) : null}
      </span>
      {full ? null : (
        <span className="ds-budget-line">
          <span>Budget</span>
          <span className="ds-bar">
            <span className="ds-bar-fill ds-bar-70" />
          </span>
          <span>$42 / $60</span>
        </span>
      )}
    </span>
  );
}

function PracticePreview({ full }: { full: boolean }): ReactNode {
  return (
    <span className="ds-practice">
      {full ? <span className="ds-mock-title">A little practice goes a long way.</span> : null}
      <span className="ds-question">
        <span className="ds-q-text">Which is equal to 1/2?</span>
        <span className="ds-radio ds-radio-right">
          <span className="ds-dot ds-dot-on" />
          2/4
          <Check className="ds-icon-xs ds-push" />
        </span>
        <span className="ds-radio">
          <span className="ds-dot" />
          1/3
        </span>
        <span className="ds-radio">
          <span className="ds-dot" />
          3/4
        </span>
        <span className="ds-correct">
          <Check className="ds-icon-xs" />
          <span>
            <strong>Correct</strong>
            <span className="ds-mock-sub">2/4 is equal to 1/2.</span>
          </span>
        </span>
      </span>
      {full ? (
        <span className="ds-mini-button ds-push-self">
          Next <ArrowRight className="ds-icon-xs" />
        </span>
      ) : null}
    </span>
  );
}

export function App(): ReactNode {
  return (
    <div className="ds-page">
      <header className="ds-header">
        <a className="ds-brand" href="#top" aria-label="DREAME home">
          <Brand />
        </a>
        <nav aria-label="Sections" className="ds-nav">
          <a href="#examples">Examples</a>
          <a href="#how">How it works</a>
          <External href={DOCS_URL}>Docs</External>
          <External href={REPO_URL} className="ds-nav-pill">
            GitHub
          </External>
        </nav>
      </header>

      <main id="top">
        <section className="ds-hero" aria-labelledby="ds-hero-title">
          <p className="ds-pill">Open-source interactive toolkit</p>
          <h1 id="ds-hero-title" className="ds-hero-title">
            Turn ideas into <span className="ds-blue">playable</span> experiences.
          </h1>
          <p className="ds-hero-lead">Build quizzes, practice lessons, and product pickers with one shared toolkit.</p>
          <div className="ds-hero-actions">
            <a className="ds-btn ds-btn-primary" href="#examples">
              Explore the demos <ArrowRight className="ds-icon-sm" />
            </a>
            <External href={REPO_URL} className="ds-btn ds-btn-ghost">
              View on GitHub <ArrowUpRight className="ds-icon-sm" />
            </External>
          </div>

          {/* A static picture of the two apps; decorative, the sections below describe them. */}
          <div className="ds-showcase" aria-hidden="true">
            <span className="ds-window ds-shop-window">
              <span className="ds-window-bar">
                <span className="ds-window-name">
                  <Bag className="ds-icon-sm ds-blue" />
                  Shop Challenge
                </span>
                <span className="ds-mock-sub">
                  <strong>1 / 3</strong> Choose products
                </span>
              </span>
              <span className="ds-window-body">
                <ShopPreview full />
              </span>
            </span>
            <span className="ds-window ds-practice-window">
              <span className="ds-window-bar">
                <span className="ds-window-name">
                  <Book className="ds-icon-sm ds-blue" />
                  Practice Path
                </span>
                <span className="ds-mock-sub">
                  <strong>2 / 5</strong>
                </span>
              </span>
              <span className="ds-thin-bar">
                <span className="ds-bar-fill ds-bar-40" />
              </span>
              <span className="ds-window-body">
                <PracticePreview full />
              </span>
            </span>
          </div>
          <p className="ds-caption">Two apps. One shared foundation.</p>
        </section>

        <section id="examples" className="ds-section" aria-labelledby="ds-examples-title">
          <h2 id="ds-examples-title" className="ds-h2">
            Different experiences.
            <br />
            Shared building blocks.
          </h2>
          <div className="ds-examples">
            <article className="ds-example ds-example-shop">
              <h3 className="ds-example-title">
                <Bag className="ds-icon-lg ds-blue" />
                Shop Challenge
              </h3>
              <p className="ds-example-text">Turn product browsing into a bundle-building activity.</p>
              <div className="ds-example-preview" aria-hidden="true">
                <ShopPreview full={false} />
              </div>
              <External href={SHOP_URL} className="ds-text-link">
                Try Shop Challenge <ArrowRight className="ds-icon-sm" />
              </External>
            </article>
            <article className="ds-example ds-example-practice">
              <h3 className="ds-example-title">
                <Book className="ds-icon-lg ds-blue" />
                Practice Path
              </h3>
              <p className="ds-example-text">Answer, understand, and revisit what you missed.</p>
              <div className="ds-example-preview" aria-hidden="true">
                <PracticePreview full={false} />
              </div>
              <External href={PRACTICE_URL} className="ds-text-link">
                Try Practice Path <ArrowRight className="ds-icon-sm" />
              </External>
            </article>
          </div>
        </section>

        <section className="ds-dark" aria-labelledby="ds-foundation-title">
          <div className="ds-dark-inner">
            <h2 id="ds-foundation-title" className="ds-h2 ds-h2-light">
              Give every activity a solid foundation.
            </h2>
            <div className="ds-features">
              <article className="ds-feature">
                <Layers className="ds-icon-lg ds-feature-icon" />
                <h3 className="ds-feature-title">Reusable activity types</h3>
                <p className="ds-feature-text">
                  Content, choices and outcomes are shared node types. Apps add their own, like product bundles and
                  practice questions, all played by one runtime.
                </p>
                <div className="ds-feature-art ds-nodes" aria-hidden="true">
                  <span className="ds-node-list">
                    <span className="ds-node-chip">Content</span>
                    <span className="ds-node-chip">Choice</span>
                    <span className="ds-node-chip">Outcome</span>
                  </span>
                  <span className="ds-node-join" />
                  <span className="ds-node-play">
                    <Play className="ds-icon-sm" />
                  </span>
                </div>
              </article>
              <article className="ds-feature">
                <Shield className="ds-icon-lg ds-feature-icon" />
                <h3 className="ds-feature-title">Checks before playback</h3>
                <p className="ds-feature-text">
                  Activity definitions are checked against documented structural and supported semantic rules before
                  playback, with messages that name the exact JSON path.
                </p>
                <div className="ds-feature-art" aria-hidden="true">
                  <span className="ds-error-pill">
                    <Alert className="ds-icon-sm" />
                    Missing destination: nap
                  </span>
                  <span className="ds-mini-code">
                    <span className="ds-line">
                      <span className="ds-ln">5</span>
                      {'  { "to": "longBreak", … },'}
                    </span>
                    <span className="ds-line">
                      <span className="ds-ln">6</span>
                      {'  { "to": "quickReset", … },'}
                    </span>
                    <span className="ds-line ds-line-bad">
                      <span className="ds-ln">7</span>
                      {'  { "to": "nap" }'}
                    </span>
                  </span>
                </div>
              </article>
              <article className="ds-feature">
                <Terminal className="ds-icon-lg ds-feature-icon" />
                <h3 className="ds-feature-title">A new app in one command</h3>
                <p className="ds-feature-text">
                  The scaffold writes a working app with the shared player, routes, tests and a sample activity.
                </p>
                <div className="ds-feature-art ds-terminal" aria-hidden="true">
                  <span className="ds-term-line">
                    <span className="ds-term-prompt">$</span> pnpm create-app quiz-sprint
                  </span>
                  <span className="ds-term-line ds-term-muted">wrote 22 files, 670 lines</span>
                  <span className="ds-term-line ds-term-ok">
                    <Check className="ds-icon-xs" /> Next steps printed
                  </span>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="how" className="ds-section ds-how" aria-labelledby="ds-how-title">
          <div className="ds-how-text">
            <h2 id="ds-how-title" className="ds-h2 ds-h2-left">
              Define it. Check it. Play it.
            </h2>
            <ul className="ds-steps">
              <li>
                <Code className="ds-icon ds-blue" />
                Describe your activity in JSON
              </li>
              <li>
                <Shield className="ds-icon ds-blue" />
                Check its structure and references
              </li>
              <li>
                <Play className="ds-icon ds-blue" />
                Run it with the shared player
              </li>
            </ul>
            <p className="ds-how-hint">Try it: press “Break it” above the code, then “Fix it”.</p>
            <div className="ds-how-links">
              <External href={DOCS_URL} className="ds-text-link">
                Read the docs <ArrowRight className="ds-icon-sm" />
              </External>
              <External href={REPO_URL} className="ds-text-link">
                Explore the source <ArrowUpRight className="ds-icon-sm" />
              </External>
            </div>
          </div>
          <CodeDemo />
        </section>

        <section className="ds-cta" aria-labelledby="ds-cta-title">
          <h2 id="ds-cta-title" className="ds-h2">
            What will you make playable?
          </h2>
          <p className="ds-cta-text">Start with an example and make it your own.</p>
          <a className="ds-btn ds-btn-primary" href="#examples">
            Explore the demos <ArrowRight className="ds-icon-sm" />
          </a>
          <p className="ds-fineprint">
            These checks catch specified errors, such as missing references or prohibited cycles. They do not establish
            factual accuracy, accessibility, the correctness of custom code, or that every possible interaction behaves
            as intended.
          </p>
        </section>
      </main>

      <footer className="ds-footer">
        <div className="ds-footer-left">
          <Brand />
          <span className="ds-footer-note">Open source · MIT licensed</span>
        </div>
        <ul className="ds-footer-links">
          <li>
            <External href={REPO_URL}>GitHub</External>
          </li>
          <li>
            <External href={DOCS_URL}>Docs</External>
          </li>
          <li>
            <External href={LICENSE_URL}>MIT License</External>
          </li>
          <li>
            <a href="#examples">Examples</a>
          </li>
        </ul>
      </footer>
    </div>
  );
}
