// "How it works" as a production line. Scrolling moves a manifest cube along the belt; each
// station lights when the cube reaches it, and the check station lights the validator's real
// stages in their real order (packages/schema/src/graph.ts stops at the first stage with errors).
import { useRef, type ReactNode } from 'react';
import { useScrollProgress } from '../motion.ts';

/** The stage names of `Stage` in packages/schema/src/diagnostics.ts, in run order. */
const STAGES = ['parse', 'schema', 'caps', 'ids', 'refs', 'dag', 'terminal', 'conditions'] as const;

const STATIONS = [
  {
    n: 1,
    key: 'define',
    title: 'Define',
    img: '/assets/scenes/define-station.webp',
    w: 437,
    h: 294,
    text: 'Write the activity as a JSON manifest: nodes, edges between them, and variables. Each node type brings its own config schema.',
    proof: '{ "id": "gap", "type": "choice", … }',
  },
  {
    n: 2,
    key: 'check',
    title: 'Check',
    img: '/assets/scenes/build-reactor.webp',
    w: 419,
    h: 323,
    text: 'The validator runs fixed stages in order and stops at the first stage with errors, naming the JSON path of each one.',
    proof: null,
  },
  {
    n: 3,
    key: 'play',
    title: 'Play',
    img: '/assets/scenes/run-monitor.webp',
    w: 418,
    h: 324,
    text: 'A pure reducer plays it. The same seed and the same answers give the same result; property tests with fast-check give evidence for that.',
    proof: 'reduce(runtime, state, action, clock)',
  },
] as const;

export function Line(): ReactNode {
  const ref = useRef<HTMLElement>(null);
  // 0..24: stations light at 4, 12 and 20; stage lamps fill between 8 and 16
  const step = useScrollProgress(ref, 24, 0.5);
  const lit = (n: number): boolean => step >= [4, 12, 20][n - 1]!;
  const stagesLit = Math.max(0, Math.min(STAGES.length, step - 8));

  return (
    <section id="line" ref={ref} className="ds-section line" aria-labelledby="line-title">
      <div className="ds-wrap">
        <header className="ds-section-head line-head">
          <p className="ds-label">How it works</p>
          <h2 id="line-title" className="ds-h2">
            From a JSON file to something you can play.
          </h2>
          <p className="ds-lead">
            Every activity goes down the same line. Nothing reaches the player until the checker has passed it.
          </p>
        </header>

        <div className="line-floor">
          <div className="line-belt" aria-hidden="true">
            <span className="line-belt-surface" />
            <span className="line-cube">
              <img src="/assets/machine/cube.webp" alt="" width={69} height={75} />
            </span>
          </div>

          <ol className="line-stations">
            {STATIONS.map((s) => (
              <li key={s.key} className={lit(s.n) ? `station station-${s.key} is-lit` : `station station-${s.key}`}>
                <div className="station-art" aria-hidden="true">
                  <span className="station-glow" />
                  <img src={s.img} alt="" width={s.w} height={s.h} loading="lazy" />
                </div>
                <div className="station-plate">
                  <h3 className="station-title">
                    <span className="station-n" aria-hidden="true">
                      {s.n}
                    </span>
                    {s.title}
                  </h3>
                  <p className="station-text">{s.text}</p>
                  {s.proof === null ? (
                    <ol className="stage-lamps" aria-label="Validator stages, in order">
                      {STAGES.map((stage, i) => (
                        <li key={stage} className={i < stagesLit ? 'stage-lamp is-on' : 'stage-lamp'}>
                          {stage}
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <code className="station-proof">{s.proof}</code>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
