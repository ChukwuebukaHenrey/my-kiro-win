// "Built with DREAME": the two live apps as two different scenes, each with a small working
// preview built from its demo's real data (items, prices, limits; question, answer key and
// explanation), clearly labelled as a preview, and a link to the real app.
import { useRef, useState, type ReactNode } from 'react';
import { CHECK_URL, PRACTICE_Q1, PRACTICE_QUESTIONS, PRACTICE_URL, SHOP_SELECT, SHOP_URL } from '../data.ts';
import { External } from '../External.tsx';
import { ArrowUpRight, Check } from '../Icons.tsx';
import { useSeen } from '../motion.ts';

function ShopPreview(): ReactNode {
  const { items, min, max, budget } = SHOP_SELECT;
  const [picked, setPicked] = useState<readonly string[]>(['candle', 'mug']);
  const total = items.filter((i) => picked.includes(i.id)).reduce((sum, i) => sum + i.price, 0);
  const over = total > budget;
  const countOk = picked.length >= min && picked.length <= max;
  const ready = countOk && !over;
  const toggle = (id: string): void => {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= max ? p : [...p, id]));
  };
  const status = over ? `Over budget by $${total - budget}` : countOk ? 'Bundle ready' : `Pick ${min} to ${max} gifts`;
  return (
    <div className="shop-ui">
      <fieldset className="shop-items">
        <legend className="shop-legend">
          Pick {min} to {max} gifts, up to ${budget}
        </legend>
        {items.map((item) => {
          const on = picked.includes(item.id);
          const full = !on && picked.length >= max;
          return (
            <label key={item.id} className={on ? 'shop-item is-on' : full ? 'shop-item is-full' : 'shop-item'}>
              <input type="checkbox" checked={on} disabled={full} onChange={() => toggle(item.id)} />
              <span className="shop-emoji" aria-hidden="true">
                {item.emoji}
              </span>
              <span className="shop-name">{item.name}</span>
              <span className="shop-price">${item.price}</span>
            </label>
          );
        })}
      </fieldset>
      <div className={ready ? 'shop-meter is-ready' : over ? 'shop-meter is-over' : 'shop-meter'}>
        <div className="shop-meter-row">
          <span className="shop-meter-label">Budget</span>
          <span className="shop-meter-value">
            ${total} <span>/ ${budget}</span>
          </span>
        </div>
        <meter className="shop-gauge" min={0} max={budget} low={budget * 0.8} high={budget} optimum={budget * 0.5} value={Math.min(total, budget)} aria-label={`Budget used: $${total} of $${budget}`} />
        <p className="shop-status" role="status">
          <span className="shop-lamp" aria-hidden="true" />
          {status}
        </p>
      </div>
    </div>
  );
}

function PracticePreview(): ReactNode {
  const { prompt, options, correctOptionId, explanation } = PRACTICE_Q1;
  const [answer, setAnswer] = useState<string | null>(null);
  const right = answer === correctOptionId;
  return (
    <div className="practice-ui">
      <p className="practice-count">Question 1 of {PRACTICE_QUESTIONS}</p>
      <fieldset className="practice-q">
        <legend className="practice-prompt">{prompt}</legend>
        <div className="practice-options">
          {options.map((o, i) => {
            const state = answer === null ? '' : o.id === correctOptionId ? ' is-right' : o.id === answer ? ' is-wrong' : ' is-dim';
            return (
              <button
                key={o.id}
                type="button"
                className={`practice-opt${state}`}
                aria-pressed={answer === o.id}
                disabled={answer !== null}
                onClick={() => setAnswer(o.id)}
              >
                <span className="practice-letter" aria-hidden="true">
                  {String.fromCharCode(65 + i)}
                </span>
                {o.label}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="practice-feedback" role="status">
        {answer === null ? null : (
          <>
            <p className={right ? 'practice-verdict is-right' : 'practice-verdict is-wrong'}>
              {right ? 'Correct.' : 'Not quite.'} {explanation}
            </p>
            {right ? null : <p className="practice-note">In the app, a missed question comes back in the review round.</p>}
            <button type="button" className="practice-reset" onClick={() => setAnswer(null)}>
              Try again
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function Showcase(): ReactNode {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeen(ref, 0.1);
  return (
    <section id="showcase" ref={ref} className={seen ? 'ds-section showcase is-seen' : 'ds-section showcase'} aria-labelledby="showcase-title">
      <div className="ds-wrap">
        <header className="ds-section-head">
          <p className="ds-label">Built with DREAME</p>
          <h2 id="showcase-title" className="ds-h2">
            Two apps came off this line.
            <br />
            <span className="ds-dim">Same runtime, different games.</span>
          </h2>
          <p className="ds-lead">
            Each app adds its own node types and views on top of the shared core. Both are live, with no sign-up. The
            previews below use the demos' real items, prices, questions and rules.
          </p>
        </header>

        <article className="scene scene-shop" aria-labelledby="shop-title">
          <div className="scene-art" aria-hidden="true">
            <span className="scene-awning" />
            <img className="scene-img" src="/assets/scenes/shop-kiosk.webp" alt="" width={437} height={327} loading="lazy" />
          </div>
          <div className="scene-copy">
            <p className="scene-kicker">For small online sellers</p>
            <h3 id="shop-title" className="ds-h3 scene-title">
              Shop Challenge
            </h3>
            <p className="scene-text">
              Shoppers build a gift bundle for an occasion under a budget, get a suggestion, and message the seller on
              WhatsApp or Telegram.
            </p>
            <ul className="scene-chips" aria-label="Node types this app adds">
              <li>collectionSelect</li>
              <li>recommendOutcome</li>
            </ul>
            <External href={`${SHOP_URL}play/demo/shop-gift-bundle`} className="ds-key">
              Play the demo <ArrowUpRight className="ds-icon-sm" />
            </External>
          </div>
          <div className="scene-preview">
            <p className="scene-preview-tag">Preview · the demo's real items and limits</p>
            <ShopPreview />
          </div>
        </article>

        <article className="scene scene-practice" aria-labelledby="practice-title">
          <div className="scene-art" aria-hidden="true">
            <img className="scene-img" src="/assets/scenes/practice-terrain.webp" alt="" width={451} height={304} loading="lazy" />
          </div>
          <div className="scene-copy">
            <p className="scene-kicker">For tutors</p>
            <h3 id="practice-title" className="ds-h3 scene-title">
              Practice Path
            </h3>
            <p className="scene-text">
              Learners answer, read why, and every question they miss comes back in a review round. Progress stays on
              the device, and learners can send their result to the tutor.
            </p>
            <ul className="scene-chips" aria-label="Node types this app adds">
              <li>recall</li>
              <li>reviewQueue</li>
              <li>masterySummary</li>
            </ul>
            <External href={`${PRACTICE_URL}play/demo/practice-fractions`} className="ds-key">
              Play the demo <ArrowUpRight className="ds-icon-sm" />
            </External>
          </div>
          <div className="scene-preview">
            <p className="scene-preview-tag">Preview · the demo's first question</p>
            <PracticePreview />
          </div>
        </article>

        <div className="scene-strip">
          <article className="mini mini-check" aria-labelledby="check-title">
            <img className="mini-img" src="/assets/tiles/check.webp" alt="" width={88} height={88} loading="lazy" />
            <div>
              <h3 id="check-title" className="mini-title">
                Check an activity
              </h3>
              <p className="mini-text">
                Paste or break a manifest in the browser and see each error with its JSON path and line.
              </p>
              <External href={CHECK_URL} className="ds-link">
                Open the checker <ArrowUpRight className="ds-icon-xs" />
              </External>
            </div>
          </article>
          <article className="mini mini-quiz" aria-labelledby="quiz-title">
            <img className="mini-img mini-img-tall" src="/assets/scenes/quiz-cabinet.webp" alt="" width={324} height={341} loading="lazy" />
            <div>
              <h3 id="quiz-title" className="mini-title">
                Quiz Sprint
              </h3>
              <p className="mini-text">
                A third app, made by <code className="ds-mono">pnpm create-app quiz-sprint</code> from core node types
                only. It runs locally; it is not deployed.
              </p>
              <p className="mini-proof">
                <Check className="ds-icon-xs" /> In the repo under <code className="ds-mono">apps/quiz-sprint</code>
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
