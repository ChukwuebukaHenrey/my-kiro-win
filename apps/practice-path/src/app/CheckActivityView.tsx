// The Check_Page at `/check` (activity-check design C3, D1, D4, D5; Requirements 1–4).
// Edit a manifest, check it in the browser against the practice profile, read each diagnostic
// with its JSON path and line, jump to it in the Editor, and play the manifest once it passes.
// The Editor text stays in React state: it is never sent off the device or stored.
import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { HARD_LIMITS, validateManifestText, type Diagnostic, type ValidationResult, type ValidManifest } from '@dreame/schema';
import { ActivityPlayer } from '@dreame/ui';
import { BROKEN_EXAMPLES, DEMO_TEXT } from '../check/examples.ts';
import { locatePointer } from '../check/locate.ts';
import { STAGE_LABELS, describePath } from '../check/stages.ts';
import { practiceProfile } from '../profile.ts';
import { practiceViews } from '../views/registry.ts';

interface Checked {
  readonly text: string;
  readonly result: ValidationResult;
}

interface Play {
  readonly manifest: ValidManifest;
  readonly seed: number;
  readonly run: number;
}

function newSeed(): number {
  // A one-element array always has index 0.
  return crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;
}

export function CheckActivityView(): ReactNode {
  const editorId = useId();
  const [text, setText] = useState(DEMO_TEXT);
  const [checked, setChecked] = useState<Checked | null>(null);
  const [next, setNext] = useState(0);
  const [notice, setNotice] = useState('');
  const [play, setPlay] = useState<Play | null>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const checkCount = useRef(0);
  const [focusResult, setFocusResult] = useState(0);

  useEffect(() => {
    if (focusResult > 0) resultRef.current?.focus();
  }, [focusResult]);

  const load = (newText: string, message: string): void => {
    setText(newText);
    setChecked(null);
    setPlay(null);
    setNotice(message);
    if (editorRef.current !== null) editorRef.current.scrollTop = 0;
  };

  const loadBroken = (): void => {
    const example = BROKEN_EXAMPLES[next % BROKEN_EXAMPLES.length];
    if (example === undefined) return;
    setNext((n) => (n + 1) % BROKEN_EXAMPLES.length);
    load(
      example.text,
      `Loaded broken example ${(next % BROKEN_EXAMPLES.length) + 1} of ${BROKEN_EXAMPLES.length}: ${example.summary} Press Check to see what the checker finds.`,
    );
  };

  const check = (): void => {
    setChecked({ text, result: validateManifestText(text, practiceProfile) });
    setPlay(null);
    setNotice('');
    checkCount.current += 1;
    setFocusResult(checkCount.current);
  };

  const showInEditor = (offset: number, end: number, line: number): void => {
    const editor = editorRef.current;
    if (editor === null) return;
    editor.setSelectionRange(offset, end);
    editor.focus({ preventScroll: true });
    // Browsers do not reliably scroll a textarea to its selection, so scroll to the line by hand,
    // leaving a third of the box above it. jsdom has no layout, so these are no-ops in tests.
    const style = getComputedStyle(editor);
    const lineHeight = Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.5 || 0;
    editor.scrollTop = Math.max(0, (line - 1) * lineHeight - editor.clientHeight / 3);
    editor.scrollLeft = 0;
    if (typeof editor.scrollIntoView === 'function') editor.scrollIntoView({ block: 'nearest' });
  };

  const stale = checked !== null && checked.text !== text;
  const passed = checked !== null && checked.result.ok && !stale ? checked.result.manifest : null;
  const startPlay = (manifest: ValidManifest): void => {
    setPlay((p) => ({ manifest, seed: newSeed(), run: (p?.run ?? 0) + 1 }));
  };

  return (
    <section className="dr-node pp-check">
      <h1 className="dr-heading">Check an activity</h1>
      <p className="dr-body">
        Paste or edit an activity for Practice Path, press Check, and see every problem with its exact place in the
        file. When it passes, play it. Nothing you type leaves this page or is saved.
      </p>
      <label htmlFor={editorId} className="pp-section-title">
        Activity JSON
      </label>
      <textarea
        id={editorId}
        ref={editorRef}
        className="pp-editor"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
        }}
        rows={18}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        wrap="off"
      />
      <div className="pp-check-actions">
        <button type="button" className="dr-button dr-button-primary" onClick={check}>
          Check
        </button>
        <button type="button" className="dr-button" onClick={loadBroken}>
          Load a broken example
        </button>
        <button
          type="button"
          className="dr-button"
          onClick={() => {
            load(DEMO_TEXT, 'Loaded the demo lesson.');
          }}
        >
          Load the demo lesson
        </button>
      </div>
      <p className="dr-note" role="status">
        {notice}
      </p>
      {checked === null ? null : (
        <CheckResult
          checked={checked}
          stale={stale}
          headingRef={resultRef}
          onShow={showInEditor}
          onPlay={passed === null ? null : () => startPlay(passed)}
        />
      )}
      {play === null || passed === null ? null : (
        <div className="pp-check-play">
          <ActivityPlayer
            key={play.run}
            profile={practiceProfile}
            manifest={play.manifest}
            seed={play.seed}
            views={practiceViews}
          />
          <div className="pp-check-actions">
            <button type="button" className="dr-button" onClick={() => startPlay(passed)}>
              Play again
            </button>
            <button type="button" className="dr-button" onClick={() => setPlay(null)}>
              Stop playing
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

interface CheckResultProps {
  readonly checked: Checked;
  readonly stale: boolean;
  readonly headingRef: RefObject<HTMLHeadingElement | null>;
  readonly onShow: (offset: number, end: number, line: number) => void;
  readonly onPlay: (() => void) | null;
}

function CheckResult({ checked, stale, headingRef, onShow, onPlay }: CheckResultProps): ReactNode {
  const { result } = checked;
  const errors = result.diagnostics.filter((d) => d.severity === 'error').length;
  const shown = result.diagnostics.slice(0, HARD_LIMITS.maxDiagnostics);
  const heading = result.ok
    ? 'No errors found'
    : `${errors} ${errors === 1 ? 'error' : 'errors'} found`;
  return (
    <div className={result.ok ? 'pp-check-result pp-check-ok' : 'pp-check-result pp-check-failed'}>
      <h2 className="pp-section-title" tabIndex={-1} ref={headingRef}>
        {heading}
      </h2>
      {stale ? (
        <p className="dr-notice">You changed the JSON after this check. Press Check again to update the result.</p>
      ) : null}
      {shown.length > 0 ? (
        <ol className="pp-diagnostics">
          {shown.map((d, i) => (
            <DiagnosticItem key={`${i}:${d.code}:${d.path}`} diagnostic={d} text={checked.text} onShow={onShow} />
          ))}
        </ol>
      ) : null}
      {result.ok ? (
        <>
          <p className="dr-body">
            The checker found no errors against the Practice Path rules. These checks catch specified errors, such as
            missing references or prohibited cycles. They do not establish factual accuracy, accessibility, the
            correctness of custom code, or that every possible interaction behaves as intended.
          </p>
          {onPlay === null ? null : (
            <button type="button" className="dr-button dr-button-primary" onClick={onPlay}>
              Play this activity
            </button>
          )}
        </>
      ) : null}
    </div>
  );
}

interface DiagnosticItemProps {
  readonly diagnostic: Diagnostic;
  readonly text: string;
  readonly onShow: (offset: number, end: number, line: number) => void;
}

function DiagnosticItem({ diagnostic: d, text, onShow }: DiagnosticItemProps): ReactNode {
  const loc = d.stage === 'parse' ? null : locatePointer(text, d.path);
  return (
    <li className="pp-diagnostic">
      <span className="pp-diagnostic-message">
        {d.severity === 'warning' ? 'Warning: ' : ''}
        {d.message}
      </span>
      <span className="dr-note">
        Where: <code className="pp-code">{describePath(d.path)}</code>
        {loc === null ? null : ` (line ${loc.line}, column ${loc.column})`}
      </span>
      <span className="dr-note">
        Check: {STAGE_LABELS[d.stage]} · <code className="pp-code">{`${d.stage}/${d.code}`}</code>
      </span>
      {loc === null ? null : (
        <button
          type="button"
          className="dr-button pp-show-button"
          onClick={() => {
            onShow(loc.offset, loc.end, loc.line);
          }}
        >
          Show in editor
        </button>
      )}
    </li>
  );
}
