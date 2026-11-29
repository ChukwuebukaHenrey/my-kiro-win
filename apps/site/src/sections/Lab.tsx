// "The lab": a workbench for one real activity. Choose a fault or change a safe value; the real
// validator checks the edited manifest at once, the stage lamps show where it stopped, and the
// real ActivityPlayer plays it only when it passes.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { coreProfile } from '@dreame/node-types';
import { validateManifestText, type Stage } from '@dreame/schema';
import { ActivityPlayer, coreViews } from '@dreame/ui';
import { codeLines, DEFAULT_THRESHOLD, FAULTS, makeVariant, type FaultId } from '../lab.ts';
import { Alert, Check, File, Play } from '../Icons.tsx';

const STAGES: readonly Stage[] = ['parse', 'schema', 'caps', 'ids', 'refs', 'dag', 'terminal', 'conditions'];

function newSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;
}

export function Lab(): ReactNode {
  const [fault, setFault] = useState<FaultId>('none');
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD);
  const [run, setRun] = useState(0);
  const [seed, setSeed] = useState(newSeed);
  const code = useRef<HTMLPreElement>(null);

  const variant = useMemo(() => makeVariant(fault, threshold), [fault, threshold]);
  const result = useMemo(() => validateManifestText(JSON.stringify(variant.manifest), coreProfile), [variant]);
  const lines = codeLines(variant);
  const errors = result.diagnostics.filter((d) => d.severity === 'error');
  const failedAt = errors.length === 0 ? -1 : STAGES.indexOf(errors[0]!.stage);

  // Bring the changed line into view inside the code panel only (never scroll the page).
  useEffect(() => {
    const pre = code.current;
    const line = pre?.querySelector<HTMLElement>('.lab-line.is-changed');
    if (pre === null || line === null || line === undefined) return;
    pre.scrollTop = Math.max(0, line.offsetTop - pre.clientHeight / 2);
  }, [variant]);

  const replay = (): void => {
    setSeed(newSeed());
    setRun((n) => n + 1);
  };

  return (
    <section id="lab" className="ds-section lab" aria-labelledby="lab-title">
      <div className="ds-wrap">
        <header className="ds-section-head">
          <p className="ds-label">Developer lab</p>
          <h2 id="lab-title" className="ds-h2">
            Break it on purpose.
          </h2>
          <p className="ds-lead">
            This is <code className="ds-mono">activities/core-demo-study-break.json</code> from the repository. Pick a
            fault and the real validator checks the edited manifest straight away. Change the threshold and the same
            answers lead to a different ending.
          </p>
        </header>

        <div className="bench">
          <div className="bench-controls">
            <fieldset className="dial">
              <legend className="bench-legend">Inject a fault</legend>
              <div className="dial-options">
                {FAULTS.map((f) => (
                  <label key={f.id} className={f.id === fault ? 'dial-option is-on' : 'dial-option'}>
                    <input type="radio" name="lab-fault" value={f.id} checked={f.id === fault} onChange={() => setFault(f.id)} />
                    <span className="dial-lamp" aria-hidden="true" />
                    <span className="dial-label">{f.label}</span>
                    <span className="dial-hint">{f.hint}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="stepper" role="group" aria-labelledby="lab-threshold-label">
              <p id="lab-threshold-label" className="bench-legend">
                Rest needed for the long break
              </p>
              <div className="stepper-row">
                <button
                  type="button"
                  className="stepper-key"
                  aria-label="Lower the threshold"
                  disabled={threshold <= 1}
                  onClick={() => setThreshold((t) => Math.max(1, t - 1))}
                >
                  −
                </button>
                <output className="stepper-value" aria-live="polite">
                  restNeed ≥ {threshold}
                </output>
                <button
                  type="button"
                  className="stepper-key"
                  aria-label="Raise the threshold"
                  disabled={threshold >= 6}
                  onClick={() => setThreshold((t) => Math.min(6, t + 1))}
                >
                  +
                </button>
              </div>
              <p className="stepper-note">A safe value: the activity still passes, and the endings move.</p>
            </div>
          </div>

          <div className="bench-code">
            <div className="panel-bar">
              <span className="panel-name">
                <File className="ds-icon-sm" />
                {variant.focus.id} · node
              </span>
              <span className={errors.length === 0 ? 'panel-badge is-ok' : 'panel-badge is-bad'}>
                {errors.length === 0 ? 'passes' : `${errors.length} error${errors.length === 1 ? '' : 's'}`}
              </span>
            </div>
            <pre className="lab-code" ref={code} aria-label={`JSON of the ${variant.focus.id} node`}>
              {lines.map((line) => (
                <span key={line.n} className={line.changed ? 'lab-line is-changed' : 'lab-line'}>
                  <span className="lab-ln" aria-hidden="true">
                    {line.n}
                  </span>
                  <span className="lab-txt">{line.text}</span>
                  {'\n'}
                </span>
              ))}
            </pre>
          </div>

          <div className="bench-out">
            <ol className="lab-stages" aria-label="Validator stages">
              {STAGES.map((stage, i) => {
                const state = failedAt === -1 || i < failedAt ? 'is-pass' : i === failedAt ? 'is-fail' : 'is-skip';
                return (
                  <li key={stage} className={`lab-stage ${state}`}>
                    <span className="lab-stage-lamp" aria-hidden="true" />
                    {stage}
                    <span className="ds-visually-hidden">
                      {state === 'is-pass' ? ': passed' : state === 'is-fail' ? ': stopped here' : ': not run'}
                    </span>
                  </li>
                );
              })}
            </ol>

            {result.ok ? (
              <div className="lab-screen">
                <div className="panel-bar">
                  <span className="panel-name">
                    <Play className="ds-icon-sm" />
                    Player · core views
                  </span>
                  <button type="button" className="panel-action" onClick={replay}>
                    Restart
                  </button>
                </div>
                <div className="lab-player">
                  <ActivityPlayer
                    key={`${fault}:${threshold}:${run}`}
                    profile={coreProfile}
                    manifest={result.manifest}
                    seed={seed}
                    views={coreViews}
                  />
                </div>
              </div>
            ) : (
              <section className="lab-stop" aria-labelledby="lab-stop-title">
                <h3 id="lab-stop-title" className="lab-stop-title">
                  <Alert className="ds-icon-sm" />
                  The checker stopped it before playback
                </h3>
                <ul className="lab-diags">
                  {errors.map((d, i) => (
                    <li key={`${i}:${d.code}`}>
                      <p className="lab-diag-msg">{d.message}</p>
                      <code className="lab-diag-where">
                        {d.stage}/{d.code} · {d.path}
                      </code>
                    </li>
                  ))}
                </ul>
                <button type="button" className="ds-key ds-key-sm ds-key-ghost" onClick={() => setFault('none')}>
                  <Check className="ds-icon-xs" /> Remove the fault
                </button>
              </section>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
