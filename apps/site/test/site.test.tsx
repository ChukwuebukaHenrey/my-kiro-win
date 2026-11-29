// Example tests for the DREAME landing site (visual-redesign D2). The axe scan catches some
// accessibility errors only. The repo-wide source scan (packages/schema/test/source-scan.test.ts)
// covers apps/site for forbidden APIs. Evidence for the cases listed, not a proof of correctness.
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App.tsx';

const AXE_OPTIONS: axe.RunOptions = {
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
  rules: { 'color-contrast': { enabled: false } },
};

describe('DREAME landing site', () => {
  it('shows the hero, the two example cards and the foundation features', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Turn ideas into playable experiences.');
    for (const name of ['Shop Challenge', 'Practice Path', 'Reusable activity types', 'Checks before playback']) {
      expect(screen.getByRole('heading', { level: 3, name })).toBeTruthy();
    }
  });

  it('opens every link to another origin over https in a new tab with rel noopener noreferrer', () => {
    const { container } = render(<App />);
    const external = [...container.querySelectorAll('a')].filter((a) => !a.getAttribute('href')?.startsWith('#'));
    expect(external.length).toBeGreaterThan(5);
    for (const a of external) {
      expect(a.getAttribute('href')?.startsWith('https://'), a.outerHTML).toBe(true);
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toBe('noopener noreferrer');
      expect(a.textContent).toContain('(opens in a new tab)');
    }
  });

  it('plays the demo, and shows the validator diagnostic when broken', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await user.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByText(/How do you feel after your last study session/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Break it' }));
    const panel = screen.getByRole('region', { name: 'The checker stopped it before playback' });
    expect(within(panel).getByText(/goes to node "nap", which does not exist/)).toBeTruthy();
    expect(panel.textContent).toContain('/nodes/2/edges/2/to');
    expect(panel.textContent).toContain('refs/dangling-ref');
    expect(container.querySelector('.ds-code .ds-line-bad')?.textContent).toContain('"to": "nap"');
    await user.click(screen.getByRole('button', { name: 'Fix it' }));
    expect(screen.getByRole('button', { name: 'Start' })).toBeTruthy();
    expect(container.querySelector('.ds-code .ds-line-bad')).toBeNull();
  });

  it('passes an axe scan', async () => {
    const { container } = render(<App />);
    const result = await axe.run(container, AXE_OPTIONS);
    expect(result.passes.length).toBeGreaterThan(0);
    expect(result.violations).toEqual([]);
  });
});
