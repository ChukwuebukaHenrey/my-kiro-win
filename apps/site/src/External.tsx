// A link to another origin: https only, new tab, rel="noopener noreferrer", and a hidden
// "(opens in a new tab)" so screen-reader users hear where it goes (security.md, Links).
import type { ReactNode } from 'react';

export const NEW_TAB = ' (opens in a new tab)';

export function External({ href, className, children }: { readonly href: string; readonly className?: string; readonly children: ReactNode }): ReactNode {
  if (!href.startsWith('https://')) throw new Error(`External: only https links are allowed, got ${href}`);
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="ds-visually-hidden">{NEW_TAB}</span>
    </a>
  );
}
