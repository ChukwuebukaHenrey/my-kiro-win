// The DREAME machine (hero). A layered composition: PNG props from the asset pack around a monitor
// and control deck built in CSS, so the screen stays sharp and holds real text. The screen plays
// activities/site-coin-run.json through the real validator, runtime and `ActivityPlayer`; the
// pixel scene, coin counter, lamps and printed ticket are all read from the attempt state.
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { coreProfile } from '@dreame/node-types';
import type { AttemptState } from '@dreame/runtime';
import { validateManifest } from '@dreame/schema';
import { ActivityPlayer } from '@dreame/ui';
import { COIN_RUN } from '../data.ts';
import { useInView, useReducedMotion } from '../motion.ts';
import { ControlsContext, type MachineControls } from './controls.ts';
import { crtViews } from './crt-views.tsx';

type Pose = 'idle' | 'run' | 'jump';
type Tilt = '' | 'up' | 'down' | 'left' | 'right';

const TILES = ['code', 'check', 'branch', 'controller', 'flag', 'logo'] as const;

function newSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;
}

interface OutcomeNode {
  readonly id: string;
  readonly type: string;
  readonly config: { readonly title?: string };
}

export function Machine(): ReactNode {
  const checked = useMemo(() => validateManifest(COIN_RUN, coreProfile), []);
  const stage = useRef<HTMLDivElement>(null);
  const live = useInView(stage);
  const reduced = useReducedMotion();

  const [run, setRun] = useState(0);
  const [seed, setSeed] = useState(newSeed);
  const [attempt, setAttempt] = useState<AttemptState | null>(null);
  const [selected, setSelected] = useState(0);
  const [pose, setPose] = useState<Pose>('idle');
  const [gain, setGain] = useState<{ readonly n: number; readonly key: number } | null>(null);
  const [tilt, setTilt] = useState<Tilt>('');
  const [pressed, setPressed] = useState(false);

  const count = useRef(0);
  const action = useRef<(() => void) | null>(null);
  const previous = useRef<AttemptState | null>(null);

  const restart = useCallback((): void => {
    setSeed(newSeed());
    setRun((n) => n + 1);
    setAttempt(null);
    previous.current = null;
    setPose('idle');
    setGain(null);
  }, []);

  const select = useCallback((index: number): void => setSelected(index), []);
  const setCount = useCallback((n: number): void => {
    count.current = n;
  }, []);
  const setAction = useCallback((fn: (() => void) | null): void => {
    action.current = fn;
  }, []);
  const controls: MachineControls = useMemo(
    () => ({ selected, select, setCount, setAction, restart }),
    [selected, select, setCount, setAction, restart],
  );

  // Pose and coin pop-ups follow the attempt: a new step runs (or jumps, for the "jump" answer),
  // an ending jumps once, then the player idles.
  useEffect(() => {
    const before = previous.current;
    previous.current = attempt;
    if (attempt === null || before === null || attempt.path.length <= before.path.length) return undefined;
    const coinsNow = Number(attempt.vars['coins'] ?? 0);
    const coinsBefore = Number(before.vars['coins'] ?? 0);
    if (coinsNow > coinsBefore) setGain({ n: coinsNow - coinsBefore, key: attempt.path.length });
    const jumped = attempt.answers['gap'] === 'jump' && before.answers['gap'] === undefined;
    const next: Pose = jumped || attempt.status !== 'playing' ? 'jump' : 'run';
    setPose(reduced ? 'idle' : next);
    const timer = setTimeout(() => setPose('idle'), next === 'jump' ? 640 : 900);
    return () => clearTimeout(timer);
  }, [attempt, reduced]);

  const press = (): void => {
    setPressed(true);
    setTimeout(() => setPressed(false), 140);
    action.current?.();
  };

  const move = (delta: number): void => {
    const n = count.current;
    if (n === 0) return;
    setSelected((s) => (s + delta + n) % n);
  };

  const onStickKey = (event: KeyboardEvent<HTMLButtonElement>): void => {
    const map: Record<string, [Tilt, number]> = {
      ArrowUp: ['up', -1],
      ArrowLeft: ['left', -1],
      ArrowDown: ['down', 1],
      ArrowRight: ['right', 1],
    };
    const hit = map[event.key];
    if (hit === undefined) return;
    event.preventDefault();
    setTilt(hit[0]);
    move(hit[1]);
    setTimeout(() => setTilt(''), 160);
  };

  // Dragging the stick tilts it and moves the highlight once per push past the dead zone.
  const drag = useRef<{ x: number; y: number; fired: boolean } | null>(null);
  const onStickDown = (event: PointerEvent<HTMLButtonElement>): void => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, fired: false };
  };
  const onStickMove = (event: PointerEvent<HTMLButtonElement>): void => {
    const d = drag.current;
    if (d === null) return;
    const dx = event.clientX - d.x;
    const dy = event.clientY - d.y;
    if (Math.hypot(dx, dy) < 12) {
      setTilt('');
      return;
    }
    const dir: Tilt = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    setTilt(dir);
    if (!d.fired) {
      d.fired = true;
      move(dir === 'down' || dir === 'right' ? 1 : -1);
    }
  };
  const onStickUp = (): void => {
    const d = drag.current;
    drag.current = null;
    setTilt('');
    // A tap without a push moves the highlight down by one.
    if (d !== null && !d.fired) move(1);
  };

  // Subtle pointer parallax on the layers (desktop pointers only, never under reduced motion).
  useEffect(() => {
    const el = stage.current;
    if (el === null || reduced || !live || typeof matchMedia !== 'function' || !matchMedia('(pointer: fine)').matches) {
      return undefined;
    }
    let frame = 0;
    let px = 0;
    let py = 0;
    const apply = (): void => {
      frame = 0;
      el.style.setProperty('--px', px.toFixed(3));
      el.style.setProperty('--py', py.toFixed(3));
    };
    const onMove = (e: globalThis.PointerEvent): void => {
      const r = el.getBoundingClientRect();
      px = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
      py = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
      if (frame === 0) frame = requestAnimationFrame(apply);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [reduced, live]);

  const status = attempt?.status ?? 'playing';
  const finished = status !== 'playing';
  const stepIndex = Math.max(0, (attempt?.path.length ?? 1) - 1);
  const started = stepIndex > 0;
  const coins = Number(attempt?.vars['coins'] ?? 0);
  const nodeId = attempt?.currentNodeId ?? '';

  const ending = useMemo(() => {
    if (!checked.ok || !finished) return null;
    const node = (checked.manifest.nodes as readonly OutcomeNode[]).find((n) => n.id === nodeId);
    return node?.config.title ?? nodeId;
  }, [checked, finished, nodeId]);

  const errors = checked.diagnostics.filter((d) => d.severity === 'error').length;
  const playLabel = finished ? 'Again' : started ? 'Pick' : 'Play';

  const classes = [
    'machine',
    live ? 'is-live' : '',
    started ? 'is-running' : '',
    finished ? 'is-done' : '',
    pressed ? 'is-pressed' : '',
  ].join(' ');

  return (
    <ControlsContext.Provider value={controls}>
      <div className={classes} ref={stage}>
        <div className="m-layer m-back" aria-hidden="true">
          <img className="m-pipe-u" src="/assets/machine/pipe-u.webp" alt="" width={171} height={128} />
          <img className="m-chamber" src="/assets/machine/cube-chamber.webp" alt="" width={89} height={178} />
          <span className="m-chamber-glow" />
          <img className="m-pipe-v" src="/assets/machine/pipe-vertical.webp" alt="" width={96} height={186} />
          <img className="m-code" src="/assets/machine/code-panel.webp" alt="" width={160} height={110} />
          <img className="m-vent" src="/assets/machine/vent.webp" alt="" width={100} height={104} />
        </div>

        <div className="m-belt" aria-hidden="true">
          <img className="m-belt-img" src="/assets/machine/conveyor-long.webp" alt="" width={710} height={82} />
          <span className="m-belt-track">
            {TILES.map((t) => (
              <img key={t} className={`m-tile m-tile-${t}`} src={`/assets/tiles/${t}.webp`} alt="" width={88} height={88} />
            ))}
          </span>
        </div>

        <div className="m-monitor">
          <span className="m-beacon" aria-hidden="true">
            <img src="/assets/machine/beacon.webp" alt="" width={63} height={63} />
          </span>
          <span className="m-screw m-screw-tl" aria-hidden="true" />
          <span className="m-screw m-screw-tr" aria-hidden="true" />
          <span className="m-screw m-screw-bl" aria-hidden="true" />
          <span className="m-screw m-screw-br" aria-hidden="true" />
          <div className="crt">
            <div className="crt-hud">
              <span className="crt-brand">&gt; DREAME runtime</span>
              <span className="crt-node-id" aria-hidden="true">
                node: {nodeId || 'intro'}
              </span>
              <span className="crt-coins">
                <span className="coin-sprite" aria-hidden="true" />
                <span className="ds-visually-hidden">Coins: </span>
                {coins}
              </span>
            </div>
            <div className="crt-scene" aria-hidden="true">
              <img className="px-cloud px-cloud-a" src="/assets/pixel/cloud-large.webp" alt="" width={135} height={78} />
              <img className="px-cloud px-cloud-b" src="/assets/pixel/cloud-small.webp" alt="" width={78} height={50} />
              <img className="px-flag" src="/assets/pixel/flag-platform.webp" alt="" width={101} height={132} />
              <span className="px-ground" />
              <span className={`px-player px-pos-${Math.min(stepIndex, 3)} is-${pose}`} />
              {gain === null ? null : (
                <span key={gain.key} className={`px-gain px-pos-${Math.min(stepIndex, 3)}`}>
                  +{gain.n}
                </span>
              )}
            </div>
            <div className="crt-text">
              {checked.ok ? (
                <ActivityPlayer
                  key={run}
                  profile={coreProfile}
                  manifest={checked.manifest}
                  seed={seed}
                  views={crtViews}
                  onStep={setAttempt}
                />
              ) : (
                <p className="crt-body">The checker rejected this activity, so it was not played.</p>
              )}
            </div>
            <p className="crt-check">
              <span aria-hidden="true">{errors === 0 ? '✓' : '✕'}</span> site-coin-run.json · {checked.ok ? checked.manifest.nodes.length : 0} nodes ·
              checked, {errors} errors
            </p>
          </div>
        </div>

        <div className="m-deck">
          <span className="m-leds" aria-hidden="true">
            <span className="m-led is-on">PWR</span>
            <span className={started && !finished ? 'm-led is-on' : 'm-led'}>RUN</span>
            <span className={finished ? 'm-led is-on' : 'm-led'}>END</span>
          </span>
          <span className="m-play-wrap">
            <button type="button" className="m-play" onClick={press} aria-describedby="m-play-hint">
              <span className="m-play-cap" aria-hidden="true" />
              <span className="ds-visually-hidden">Machine key: {playLabel}</span>
            </button>
            <span className="m-play-label" aria-hidden="true">
              {playLabel}
            </span>
          </span>
          <span className="m-stick-wrap">
            <button
              type="button"
              className={`m-stick ${tilt === '' ? '' : `is-${tilt}`}`}
              aria-label="Joystick: move the highlight"
              aria-describedby="m-play-hint"
              onKeyDown={onStickKey}
              onPointerDown={onStickDown}
              onPointerMove={onStickMove}
              onPointerUp={onStickUp}
              onPointerCancel={onStickUp}
            >
              <span className="m-stick-rod" aria-hidden="true" />
              <span className="m-stick-ball" aria-hidden="true" />
            </button>
          </span>
          <span id="m-play-hint" className="ds-visually-hidden">
            The joystick moves the highlight on the screen; the play key confirms it. You can also use the buttons on
            the screen.
          </span>
        </div>

        <div className={finished ? 'm-printer is-printing' : 'm-printer'}>
          <img src="/assets/machine/printer.webp" alt="" width={177} height={146} aria-hidden="true" />
          {finished && ending !== null && attempt !== null ? (
            <p className="m-ticket" role="status">
              <span className="m-ticket-head">Ending</span>
              <strong className="m-ticket-title">{ending}</strong>
              <span className="m-ticket-line">coins {coins}</span>
              <span className="m-ticket-line">{attempt.path.map((p) => p.nodeId).join(' → ')}</span>
            </p>
          ) : null}
        </div>
      </div>
    </ControlsContext.Provider>
  );
}
