// "The parts": the workspace packages as modules on one rack, joined by the pipes data really
// flows through. Choosing a module lights its pipes and shows its job, its real exports and who
// uses it. A WAI-ARIA tab set: arrow keys move between modules.
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Blocks, Cpu, Database, Monitor, Schema, Shield } from '../Icons.tsx';

interface Part {
  readonly id: string;
  readonly name: string;
  readonly pkg: string;
  readonly icon: (p: { className?: string }) => ReactNode;
  readonly job: string;
  readonly exports: readonly string[];
  readonly feeds: string;
  /** Pipe ids lit when this part is chosen. */
  readonly pipes: readonly string[];
}

const PARTS: readonly Part[] = [
  {
    id: 'schema',
    name: 'Schema',
    pkg: '@dreame/schema',
    icon: Schema,
    job: 'Describes the manifest with TypeBox. Validators are compiled ahead of time with Ajv standalone code, so no schema is compiled in the browser and no Ajv ships to it.',
    exports: ['composeManifestSchema', 'parseManifestText', 'Diagnostic'],
    feeds: 'Gives the validator a precompiled shape check for each profile.',
    pipes: ['p-schema-check'],
  },
  {
    id: 'check',
    name: 'Validator',
    pkg: '@dreame/schema',
    icon: Shield,
    job: 'Checks a manifest in fixed stages (parse, schema, caps, ids, refs, dag, terminal, conditions) and stops at the first stage with errors. Each diagnostic names a JSON path.',
    exports: ['validateManifest', 'validateManifestText', 'sortDiagnostics'],
    feeds: 'Hands the runtime a ValidManifest, the only type the runtime accepts.',
    pipes: ['p-schema-check', 'p-check-run', 'p-types-check'],
  },
  {
    id: 'run',
    name: 'Runtime',
    pkg: '@dreame/runtime',
    icon: Cpu,
    job: 'A pure reducer with a node-type registry, conditions, effects and a seeded random generator. No React and no app code.',
    exports: ['createRuntime', 'createAttempt', 'reduce', 'evaluateCond'],
    feeds: 'Produces plain-JSON attempt state: current node, variables, answers, path.',
    pipes: ['p-check-run', 'p-run-ui', 'p-types-run'],
  },
  {
    id: 'ui',
    name: 'Renderer',
    pkg: '@dreame/ui',
    icon: Monitor,
    job: 'Accessible React views and the ActivityPlayer. A render registry maps each node type to a view, so an app can swap the look; the machine at the top of this page does.',
    exports: ['ActivityPlayer', 'createRenderRegistry', 'coreViews'],
    feeds: 'Shows the current node and sends each answer back to the reducer.',
    pipes: ['p-run-ui', 'p-types-ui'],
  },
  {
    id: 'types',
    name: 'Node types',
    pkg: '@dreame/node-types',
    icon: Blocks,
    job: 'The shared content, choice and outcome types: config schema, checks, response shape and reducer step for each. Apps add their own, like collectionSelect or recall.',
    exports: ['coreProfile', 'choiceNodeType', 'outcomeNodeType'],
    feeds: 'Plugs into the validator, the runtime and the renderer at once.',
    pipes: ['p-types-check', 'p-types-run', 'p-types-ui'],
  },
  {
    id: 'store',
    name: 'Storage',
    pkg: '@dreame/storage',
    icon: Database,
    job: 'A small, safe wrapper around the browser’s local storage: versioned JSON, size caps and typed errors. Nothing is sent to a server.',
    exports: ['browserStorage', 'readJson', 'writeJson'],
    feeds: 'Used by apps beside the player; Practice Path keeps progress on the device with it.',
    pipes: [],
  },
];

export function Parts(): ReactNode {
  const [chosen, setChosen] = useState('check');
  const tabs = useRef<HTMLDivElement>(null);
  const part = PARTS.find((p) => p.id === chosen) ?? PARTS[0]!;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    let next = -1;
    if (event.key in keys) next = (index + keys[event.key]! + PARTS.length) % PARTS.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = PARTS.length - 1;
    if (next < 0) return;
    event.preventDefault();
    setChosen(PARTS[next]!.id);
    tabs.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  const on = (pipe: string): string => (part.pipes.includes(pipe) ? 'pipe is-on' : 'pipe');

  return (
    <section id="parts" className="ds-section parts" aria-labelledby="parts-title">
      <div className="ds-wrap">
        <header className="ds-section-head">
          <p className="ds-label">The framework</p>
          <h2 id="parts-title" className="ds-h2">
            Six parts. Each does one job.
          </h2>
          <p className="ds-lead">
            Pick a module to see what it does, what it exports, and which pipes it feeds. These are the real workspace
            packages.
          </p>
        </header>

        <div className="rack">
          <svg className="rack-pipes" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path id="p-schema-check" className={on('p-schema-check')} d="M50 55 H150" />
            <path id="p-check-run" className={on('p-check-run')} d="M150 55 H250" />
            <path id="p-run-ui" className={on('p-run-ui')} d="M250 55 H350" />
            <path id="p-types-check" className={on('p-types-check')} d="M200 165 V120 Q200 110 190 110 H160 Q150 110 150 100 V55" />
            <path id="p-types-run" className={on('p-types-run')} d="M200 165 V120 Q200 110 210 110 H240 Q250 110 250 100 V55" />
            <path id="p-types-ui" className={on('p-types-ui')} d="M200 165 V130 Q200 128 210 128 H340 Q350 128 350 118 V55" />
          </svg>
          <div className="rack-modules" role="tablist" aria-label="Framework parts" ref={tabs}>
            {PARTS.map((p, i) => {
              const Icon = p.icon;
              const selected = p.id === chosen;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  id={`part-tab-${p.id}`}
                  aria-selected={selected}
                  aria-controls="part-panel"
                  tabIndex={selected ? 0 : -1}
                  className={`module module-${p.id}${selected ? ' is-on' : ''}`}
                  onClick={() => setChosen(p.id)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                >
                  <span className="module-face">
                    <Icon className="module-icon" />
                  </span>
                  <span className="module-name">{p.name}</span>
                  <span className="module-lamp" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>

        <div id="part-panel" className="readout" role="tabpanel" aria-labelledby={`part-tab-${part.id}`} tabIndex={0}>
          <div className="readout-head">
            <h3 className="ds-h3 readout-title">{part.name}</h3>
            <code className="readout-pkg">{part.pkg}</code>
          </div>
          <p className="readout-job">{part.job}</p>
          <div className="readout-grid">
            <div>
              <p className="readout-label">Exports (some of)</p>
              <ul className="readout-exports">
                {part.exports.map((x) => (
                  <li key={x}>
                    <code>{x}</code>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="readout-label">Connects</p>
              <p className="readout-feeds">{part.feeds}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
