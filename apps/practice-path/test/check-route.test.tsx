// Example tests for the Check_Page (activity-check design "Testing strategy"; Requirements 1.1,
// 1.2, 1.4, 2.1, 2.2, 3.2, 3.4, 4.1, 4.2, 6.1). The axe scan catches some accessibility errors
// only. These tests are evidence for the cases listed, not a proof of correctness.
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router';
import type { StorageBackend } from '@dreame/storage';
import { App } from '../src/app/App.tsx';
import { ProgressProvider } from '../src/app/ProgressProvider.tsx';
import { BROKEN_EXAMPLES, DEMO_TEXT } from '../src/check/examples.ts';

const AXE_OPTIONS: axe.RunOptions = {
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
  rules: { 'color-contrast': { enabled: false } },
};

function memoryBackend(): StorageBackend & { readonly data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

function renderCheck(backend = memoryBackend()): ReturnType<typeof render> & { backend: typeof backend } {
  const view = render(
    <ProgressProvider backend={backend}>
      <MemoryRouter initialEntries={['/check']}>
        <App />
      </MemoryRouter>
    </ProgressProvider>,
  );
  return Object.assign(view, { backend });
}

/** The result panel: the parent of the result heading. */
function resultPanel(name: string | RegExp): HTMLElement {
  const panel = screen.getByRole('heading', { name }).parentElement;
  if (panel === null) throw new Error('the result heading has no parent');
  return panel;
}

function editor(): HTMLTextAreaElement {
  return screen.getByLabelText('Activity JSON') as HTMLTextAreaElement;
}

describe('Check_Page', () => {
  it('is linked from the header and the landing page', () => {
    render(
      <ProgressProvider backend={memoryBackend()}>
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      </ProgressProvider>,
    );
    const links = screen.getAllByRole('link', { name: 'Check an activity' });
    expect(links.length).toBe(2);
    for (const link of links) expect(link.getAttribute('href')).toBe('/check');
  });

  it('opens with the demo lesson in the Editor', () => {
    renderCheck();
    expect(screen.getByRole('heading', { level: 1, name: 'Check an activity' })).toBeTruthy();
    expect(editor().value).toBe(DEMO_TEXT);
  });

  it('shows the message, path, line and stage of a broken example and selects it in the Editor', async () => {
    const user = userEvent.setup();
    renderCheck();
    await user.click(screen.getByRole('button', { name: 'Load a broken example' }));
    const first = BROKEN_EXAMPLES[0];
    expect(first).toBeDefined();
    if (first === undefined) return;
    expect(editor().value).toBe(first.text);
    expect(screen.getByRole('status').textContent).toContain(first.summary);

    await user.click(screen.getByRole('button', { name: 'Check' }));
    const heading = screen.getByRole('heading', { name: '1 error found' });
    expect(document.activeElement).toBe(heading);
    const item = within(resultPanel('1 error found')).getByRole('listitem');
    expect(item.textContent).toContain('correctOptionId "zz" names no option of this question.');
    expect(item.textContent).toContain('/nodes/2/config/correctOptionId');
    expect(item.textContent).toMatch(/line \d+, column \d+/);
    expect(item.textContent).toContain('conditions/dangling-ref');
    expect(screen.queryByRole('button', { name: 'Play this activity' })).toBeNull();

    await user.click(within(item).getByRole('button', { name: 'Show in editor' }));
    const box = editor();
    expect(document.activeElement).toBe(box);
    expect(box.value.slice(box.selectionStart, box.selectionEnd)).toBe('"zz"');
  });

  it('cycles through every broken example, each failing with its expected code', async () => {
    const user = userEvent.setup();
    renderCheck();
    for (const example of BROKEN_EXAMPLES) {
      await user.click(screen.getByRole('button', { name: 'Load a broken example' }));
      expect(editor().value).toBe(example.text);
      await user.click(screen.getByRole('button', { name: 'Check' }));
      expect(within(resultPanel(/found$/)).getByRole('list').textContent).toContain(example.expected);
    }
    await user.click(screen.getByRole('button', { name: 'Load a broken example' }));
    expect(editor().value).toBe(BROKEN_EXAMPLES[0]?.text);
  });

  it('marks the result out of date after an edit and hides Play', async () => {
    const user = userEvent.setup();
    renderCheck();
    await user.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByRole('heading', { name: 'No errors found' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Play this activity' })).toBeTruthy();
    fireEvent.change(editor(), { target: { value: `${DEMO_TEXT} ` } });
    expect(screen.getByText(/You changed the JSON after this check/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Play this activity' })).toBeNull();
  });

  it('plays a passing activity without writing progress, and passes an axe scan', async () => {
    const user = userEvent.setup();
    const { backend, container } = renderCheck();
    await user.click(screen.getByRole('button', { name: 'Load a broken example' }));
    await user.click(screen.getByRole('button', { name: 'Load the demo lesson' }));
    expect(editor().value).toBe(DEMO_TEXT);
    await user.click(screen.getByRole('button', { name: 'Check' }));
    await user.click(screen.getByRole('button', { name: 'Play this activity' }));
    expect(screen.getByRole('heading', { name: 'Fractions and percentages' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Start' }));
    expect(backend.data.size).toBe(0);
    const result = await axe.run(container, AXE_OPTIONS);
    expect(result.passes.length).toBeGreaterThan(0);
    expect(result.violations).toEqual([]);
  });
});
