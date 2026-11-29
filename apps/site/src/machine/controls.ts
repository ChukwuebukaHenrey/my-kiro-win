// The link between the machine's physical controls (joystick, PLAY key) and the node views on its
// screen. The views register what PLAY does for the current node; the joystick moves the
// selection of a choice node. No React import beyond the context type, so it stays tiny.
import { createContext, useContext } from 'react';

export interface MachineControls {
  /** Index of the highlighted option of the current choice node. */
  readonly selected: number;
  readonly select: (index: number) => void;
  /** The current node's option count (0 when the node has no options). */
  readonly setCount: (count: number) => void;
  /** What the PLAY key does for the current node; `null` clears it. */
  readonly setAction: (action: (() => void) | null) => void;
  /** Starts a new attempt with a new seed. */
  readonly restart: () => void;
}

const noop = (): void => undefined;

export const ControlsContext = createContext<MachineControls>({
  selected: 0,
  select: noop,
  setCount: noop,
  setAction: noop,
  restart: noop,
});

export function useControls(): MachineControls {
  return useContext(ControlsContext);
}
