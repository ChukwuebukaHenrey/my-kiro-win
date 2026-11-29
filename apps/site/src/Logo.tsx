// The DREAME mark (visual-redesign D2): the user's "modular playmark" logo redrawn as SVG —
// a cobalt "D" split into three bars on the left, with a play triangle. Decorative: the wordmark
// next to it carries the name.
import type { ReactNode } from 'react';

export interface LogoMarkProps {
  readonly className?: string;
}

export function LogoMark({ className }: LogoMarkProps): ReactNode {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path className="ds-mark-d" d="M14 10h36a40 40 0 0 1 0 80H14a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z" />
      <path className="ds-mark-cut" d="M8 35h28v7H8zM8 58h28v7H8z" />
      <path className="ds-mark-cut" d="M40 30l34 20-34 20z" />
    </svg>
  );
}
