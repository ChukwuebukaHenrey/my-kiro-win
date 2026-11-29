// Example tests for the DREAME landing site. The machine, lab and previews run real repository
// code (validator, runtime, ActivityPlayer, demo manifests), so these tests check the page's
// claims against that code. The axe scan catches some accessibility errors only. The repo-wide
// source scan (packages/schema/test/source-scan.test.ts) covers apps/site for forbidden APIs.
// Evidence for the cases listed, not a proof of correctness.
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { coreProfile } from '@dreame/node-types';
import { validateManifestText } from '@dreame/schema';
import { App } from '../src/App.tsx';
import { COIN_RUN, SHOP_SELECT } from '../src/data.ts';
import { codeLines, FAULTS, makeVariant } from '../src/lab.ts';

const AXE_OPTIONS: axe.RunOptions = {
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
  rules: { 'color-contrast': { enabled: false } },
};

describe('DREAME landing site', () => {
  it('shows the hero and every section heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Build things people can play.');
    for (const name of [
      /Two apps came off this line/,
      'From a JSON file to something you can play.',
      'Six parts. Each does one job.',
      'Break it on purpose.',
      'Make the next one.',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeTruthy();
    }
    for (const name of ['Shop Challenge', 'Practice Path', 'Check an activity', 'Quiz Sprint']) {
      expect(screen.getByRole('heading', { level: 3, name })).toBeTruthy();
    }
    // the station titles; their step numbers are aria-hidden
    for (const name of ['Define', 'Check', 'Play']) {
      expect(screen.getByRole('heading', { level: 3, name })).toBeTruthy();
    }
  });

  it('opens every link to another origin over https in a new tab with rel noopener noreferrer', () => {
    const { container } = render(<App />);
    const external = [...container.querySelectorAll('a')].filter((a) => !a.getAttribute('href')?.startsWith('#'));
    expect(external.length).toBeGreaterThan(10);
    for (const a of external) {
      expect(a.getAttribute('href')?.startsWith('https://'), a.outerHTML).toBe(true);
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toBe('noopener noreferrer');
      expect(a.textContent).toContain('(opens in a new tab)');
    }
  });

  it('passes an axe scan', async () => {
    const { container } = render(<App />);
    const result = await axe.run(container, AXE_OPTIONS);
    expect(result.passes.length).toBeGreaterThan(0);
    expect(result.violations).toEqual([]);
  });
});

describe('the machine', () => {
  it('plays activities/site-coin-run.json, which passes the real validator', () => {
    const checked = validateManifestText(JSON.stringify(COIN_RUN), coreProfile);
    expect(checked.ok).toBe(true);
    render(<App />);
    expect(screen.getByText(/site-coin-run\.json · 6 nodes · checked, 0 errors/)).toBeTruthy();
  });

  it('reaches the gold ending with the PLAY key, the joystick and a tap, and prints the path', async () => {
    const user = userEvent.setup();
    render(<App />);
    const play = screen.getByRole('button', { name: 'Machine key: Play' });
    await user.click(play);
    expect(screen.getByRole('heading', { level: 2, name: 'The path splits. Which way?' })).toBeTruthy();

    // the joystick moves the highlight; PLAY confirms the highlighted option
    const stick = screen.getByRole('button', { name: 'Joystick: move the highlight' });
    stick.focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /Through the tunnel/ }).className).toContain('crt-option-on');
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: /Over the pipes/ }).className).toContain('crt-option-on');
    await user.click(screen.getByRole('button', { name: 'Machine key: Pick' }));

    expect(screen.getByRole('heading', { level: 2, name: 'A gap in the floor. What now?' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Build a bridge/ }));

    expect(screen.getByRole('heading', { level: 2, name: 'Gold run' })).toBeTruthy();
    const ticket = screen.getAllByRole('status').find((el) => el.classList.contains('m-ticket'));
    if (ticket === undefined) throw new Error('no printed ticket');
    expect(ticket.textContent).toContain('Gold run');
    expect(ticket.textContent).toContain('coins 4');
    expect(ticket.textContent).toContain('intro → split → gap → gold');
    expect(screen.getByText('Coins:').parentElement?.textContent).toContain('4');

    await user.click(screen.getByRole('button', { name: /Run again/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'Coin Run' })).toBeTruthy();
  });

  it('reaches the lift ending when the player waits, whatever the coins', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Machine key: Play' }));
    await user.click(screen.getByRole('button', { name: /Over the pipes/ }));
    await user.click(screen.getByRole('button', { name: /Wait for the lift/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'Slow and steady' })).toBeTruthy();
  });
});

describe('the showcase previews', () => {
  it('uses the live demo\'s budget and flags a bundle over it', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(SHOP_SELECT.budget).toBe(50);
    const shop = screen.getByRole('group', { name: /Pick 2 to 3 gifts, up to \$50/ });
    // the preview starts with the candle and the mug; adding the perfume goes over $50
    await user.click(within(shop).getByRole('checkbox', { name: /Mini perfume/ }));
    expect(screen.getByText('Over budget by $9')).toBeTruthy();
    await user.click(within(shop).getByRole('checkbox', { name: /Mini perfume/ }));
    expect(screen.getByText('Bundle ready')).toBeTruthy();
  });

  it('shows the real explanation after a wrong answer to the first Practice Path question', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /2\/3/ }));
    expect(screen.getByText(/Not quite\. 3\/6 simplifies to 1\/2/)).toBeTruthy();
    expect(screen.getByText(/comes back in the review round/)).toBeTruthy();
  });
});

describe('the parts rack', () => {
  it('is a tab set; arrow keys move between modules and the readout follows', async () => {
    const user = userEvent.setup();
    render(<App />);
    const validator = screen.getByRole('tab', { name: 'Validator' });
    expect(validator.getAttribute('aria-selected')).toBe('true');
    validator.focus();
    await user.keyboard('{ArrowRight}');
    const runtime = screen.getByRole('tab', { name: 'Runtime' });
    expect(runtime.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(runtime);
    expect(screen.getByRole('tabpanel').textContent).toContain('@dreame/runtime');
  });
});

describe('the lab', () => {
  const expected: Record<string, string> = {
    dangling: 'refs/dangling-ref',
    loop: 'dag/cycle',
    unsafe: 'schema/schema',
    blank: 'conditions/blank-text',
  };

  it('each fault is rejected by the real validator at the stage the page shows', () => {
    for (const fault of FAULTS) {
      const r = validateManifestText(JSON.stringify(makeVariant(fault.id, 3).manifest), coreProfile);
      if (fault.id === 'none') {
        expect(r.ok).toBe(true);
        continue;
      }
      expect(r.ok, fault.id).toBe(false);
      const first = r.diagnostics.find((d) => d.severity === 'error');
      expect(`${first?.stage}/${first?.code}`).toBe(expected[fault.id]);
    }
  });

  it('the threshold is a safe value: every setting passes, and the changed line is marked', () => {
    for (const t of [1, 2, 3, 4, 5, 6]) {
      const v = makeVariant('none', t);
      expect(validateManifestText(JSON.stringify(v.manifest), coreProfile).ok).toBe(true);
      const marked = codeLines(v).filter((l) => l.changed);
      expect(marked.length).toBe(t === 3 ? 0 : 1);
      if (t !== 3) expect(marked[0]?.text).toContain(`"value": ${t}`);
    }
  });

  it('stops playback for a fault and shows the diagnostic; removing it plays again', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('radio', { name: /Loop/ }));
    const stop = screen.getByRole('region', { name: 'The checker stopped it before playback' });
    expect(within(stop).getByText(/closes the cycle/)).toBeTruthy();
    expect(stop.textContent).toContain('dag/cycle');
    expect(screen.getByText('dag', { selector: '.lab-stage.is-fail' })).toBeTruthy();
    await user.click(within(stop).getByRole('button', { name: /Remove the fault/ }));
    expect(screen.getByRole('button', { name: 'Start' })).toBeTruthy();
  });
});
