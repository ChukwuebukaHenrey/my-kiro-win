// CRT views for the core node types. They are registered with `createRenderRegistry` and passed
// to the real `ActivityPlayer`, the same extension point an app uses for its own look, so the
// machine's screen is the DREAME runtime with a custom renderer, not a recording.
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import type { ChoiceConfig, ChoiceResponse, ContentConfig, OutcomeConfig } from '@dreame/node-types';
import { createRenderRegistry, orderedOptions, type RenderProps, type RenderRegistry } from '@dreame/ui';
import { useControls } from './controls.ts';

function ContentScreen({ cfg, onRespond }: RenderProps<ContentConfig, Record<string, never>>): ReactNode {
  const { setAction, setCount } = useControls();
  const done = useRef(false);
  const go = (): void => {
    if (done.current) return;
    done.current = true;
    onRespond({});
  };
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    setCount(0);
    setAction(() => goRef.current());
    return () => setAction(null);
  }, [setAction, setCount]);
  return (
    <div className="crt-node">
      {cfg.title === undefined ? null : (
        <h2 className="crt-title" tabIndex={-1}>
          {cfg.title}
        </h2>
      )}
      <p className="crt-body">{cfg.body}</p>
      <button type="button" className="crt-option crt-option-on" onClick={go}>
        <span className="crt-caret" aria-hidden="true">
          ▸
        </span>
        {cfg.continueLabel ?? 'Continue'}
      </button>
    </div>
  );
}

function ChoiceScreen({ cfg, onRespond, nodeState, rejections }: RenderProps<ChoiceConfig, ChoiceResponse>): ReactNode {
  const { selected, select, setAction, setCount } = useControls();
  const options = orderedOptions(cfg, nodeState);
  const responded = useRef(false);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    responded.current = false;
  }, [rejections]);

  const answer = (index: number): void => {
    const option = options[index];
    if (responded.current || option === undefined) return;
    responded.current = true;
    select(index);
    onRespond({ optionId: option.id });
  };
  const answerRef = useRef(answer);
  answerRef.current = answer;
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  useEffect(() => {
    setCount(options.length);
    select(0);
    setAction(() => answerRef.current(selectedRef.current));
    return () => setAction(null);
  }, [options.length, select, setAction, setCount]);

  // Arrow keys move focus and the highlight together (a roving tab stop over the option buttons).
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    const delta = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 0;
    if (delta === 0) return;
    event.preventDefault();
    const next = (index + delta + options.length) % options.length;
    select(next);
    list.current?.querySelectorAll('button')[next]?.focus();
  };

  return (
    <div className="crt-node">
      <h2 className="crt-title" tabIndex={-1}>
        {cfg.prompt}
      </h2>
      <ul className="crt-options" ref={list}>
        {options.map((option, i) => {
          const on = i === selected;
          return (
            <li key={option.id}>
              <button
                type="button"
                className={on ? 'crt-option crt-option-on' : 'crt-option'}
                tabIndex={on ? 0 : -1}
                onClick={() => answer(i)}
                onFocus={() => select(i)}
                onKeyDown={(e) => onKeyDown(e, i)}
              >
                <span className="crt-caret" aria-hidden="true">
                  {on ? '▸' : ' '}
                </span>
                {option.label}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function OutcomeScreen({ cfg }: RenderProps<OutcomeConfig, Record<string, never>>): ReactNode {
  const { restart, setAction, setCount } = useControls();
  useEffect(() => {
    setCount(0);
    setAction(restart);
    return () => setAction(null);
  }, [restart, setAction, setCount]);
  return (
    <div className="crt-node crt-outcome">
      <h2 className="crt-title" tabIndex={-1}>
        {cfg.title}
      </h2>
      <p className="crt-body">{cfg.body}</p>
      <button type="button" className="crt-option crt-option-on" onClick={restart}>
        <span className="crt-caret" aria-hidden="true">
          ↻
        </span>
        Run again
      </button>
    </div>
  );
}

export const crtViews: RenderRegistry = createRenderRegistry([
  { type: 'content', Render: ContentScreen },
  { type: 'choice', Render: ChoiceScreen },
  { type: 'outcome', Render: OutcomeScreen },
]);
