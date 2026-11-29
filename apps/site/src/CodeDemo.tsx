// "Define it. Check it. Play it." (visual-redesign D2, after the DREAME landing mock): the real
// JSON of one step next to the real player. "Break it" points the last edge at a step that does
// not exist; the real validator rejects the copy and the preview shows its diagnostics.
import { useMemo, useState, type ReactNode } from 'react';
import { coreProfile } from '@dreame/node-types';
import { validateManifest } from '@dreame/schema';
import { ActivityPlayer, coreViews } from '@dreame/ui';
import { brokenManifest, codeLines, DEMO_MANIFEST, MISSING_NODE } from './demo.ts';
import { Alert, File, Play } from './Icons.tsx';

function newSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;
}

export function CodeDemo(): ReactNode {
  const valid = useMemo(() => validateManifest(DEMO_MANIFEST, coreProfile), []);
  const broken = useMemo(() => validateManifest(brokenManifest(), coreProfile), []);
  const [isBroken, setBroken] = useState(false);
  const [run, setRun] = useState(0);
  const [seed, setSeed] = useState(newSeed);
  const lines = codeLines(isBroken);

  const toggle = (): void => {
    if (isBroken) {
      setRun((n) => n + 1);
      setSeed(newSeed());
    }
    setBroken(!isBroken);
  };

  return (
    <div className="ds-demo">
      <div className="ds-window ds-code">
        <div className="ds-window-bar">
          <span className="ds-window-name">
            <File className="ds-icon-sm" />
            activity.json
          </span>
          <button type="button" className={isBroken ? 'ds-toggle ds-toggle-fix' : 'ds-toggle'} onClick={toggle}>
            {isBroken ? 'Fix it' : 'Break it'}
          </button>
        </div>
        {isBroken ? (
          <p className="ds-error-pill">
            <Alert className="ds-icon-sm" />
            Missing destination: {MISSING_NODE}
          </p>
        ) : null}
        <pre className="ds-pre" aria-label="The edges of the How long? step">
          {lines.map((line) => (
            <span key={line.n} className={line.changed ? 'ds-line ds-line-bad' : 'ds-line'}>
              <span className="ds-ln" aria-hidden="true">
                {line.n}
              </span>
              {line.text}
              {'\n'}
            </span>
          ))}
        </pre>
      </div>
      <div className="ds-window ds-preview">
        <div className="ds-window-bar">
          <span className="ds-window-name">
            <Play className="ds-icon-sm" />
            Preview
          </span>
        </div>
        <div className="ds-preview-body">
          {isBroken ? (
            <section className="ds-diagnostics" aria-labelledby="ds-diag-title">
              <h3 id="ds-diag-title" className="ds-diag-title">
                The checker stopped it before playback
              </h3>
              <ul>
                {broken.diagnostics.map((d, i) => (
                  <li key={`${i}:${d.code}`}>
                    <span className="ds-diag-message">{d.message}</span>
                    <code className="ds-diag-where">
                      {d.path} · {d.stage}/{d.code}
                    </code>
                  </li>
                ))}
              </ul>
            </section>
          ) : valid.ok ? (
            <ActivityPlayer key={run} profile={coreProfile} manifest={valid.manifest} seed={seed} views={coreViews} />
          ) : (
            <p className="dr-error">The demo activity did not pass the checker.</p>
          )}
        </div>
      </div>
    </div>
  );
}
