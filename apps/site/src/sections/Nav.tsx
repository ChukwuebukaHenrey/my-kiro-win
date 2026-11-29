// Navigation as an instrument panel: one lamp per section, lit for the section on screen.
// Plain links underneath; on narrow screens a "Panel" key opens the same links as a sheet.
import { useEffect, useState, type ReactNode } from 'react';
import { DOCS_URL, REPO_URL } from '../data.ts';
import { External } from '../External.tsx';
import { ArrowUpRight, GitHub } from '../Icons.tsx';
import { LogoMark } from '../Logo.tsx';

const SECTIONS = [
  { id: 'showcase', label: 'Showcase' },
  { id: 'line', label: 'How it works' },
  { id: 'parts', label: 'Parts' },
  { id: 'lab', label: 'Lab' },
] as const;

function useActiveSection(): string {
  const [active, setActive] = useState('');
  useEffect(() => {
    if (typeof IntersectionObserver !== 'function') return undefined;
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        const first = SECTIONS.find((s) => seen.get(s.id) === true);
        setActive(first?.id ?? '');
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (el !== null) io.observe(el);
    }
    return () => io.disconnect();
  }, []);
  return active;
}

export function Nav(): ReactNode {
  const active = useActiveSection();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="nav-bar">
      <div className={open ? 'nav-panel is-open' : 'nav-panel'}>
        <a className="nav-brand" href="#top" aria-label="DREAME, back to the top">
          <LogoMark className="nav-mark" />
          <span className="nav-word">DREAME</span>
        </a>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen(!open)}
        >
          <span className="nav-toggle-lamp" aria-hidden="true" />
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="nav-links" className="nav-links" aria-label="Sections">
          <ul>
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className={active === s.id ? 'nav-link is-active' : 'nav-link'}
                  aria-current={active === s.id ? 'true' : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span className="nav-lamp" aria-hidden="true" />
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="nav-actions">
            <External href={REPO_URL} className="nav-git">
              <GitHub className="ds-icon-sm" />
              GitHub
            </External>
            <External href={DOCS_URL} className="ds-key ds-key-sm">
              Start building <ArrowUpRight className="ds-icon-xs" />
            </External>
          </div>
        </nav>
      </div>
    </header>
  );
}
