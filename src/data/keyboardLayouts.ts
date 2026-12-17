export interface KeyboardKeyDef {
  code: string;
  label: string;
  subLabel?: string;
  span?: number;
  align?: 'left' | 'center' | 'right';
}

export interface KeyboardRow {
  id: string;
  keys: KeyboardKeyDef[];
}

export interface ArrowClusterRow {
  id: string;
  keys: Array<KeyboardKeyDef | null>;
}

// Standard Windows laptop main block (60 columns grid for crisp key proportions)
export const MAIN_KEYBOARD_ROWS: KeyboardRow[] = [
  {
    id: 'function',
    keys: [
      { code: 'Escape', label: 'Esc', span: 5 },
      { code: 'F1', label: 'F1', span: 4.5 },
      { code: 'F2', label: 'F2', span: 4.5 },
      { code: 'F3', label: 'F3', span: 4.5 },
      { code: 'F4', label: 'F4', span: 4.5 },
      { code: 'F5', label: 'F5', span: 4.5 },
      { code: 'F6', label: 'F6', span: 4.5 },
      { code: 'F7', label: 'F7', span: 4.5 },
      { code: 'F8', label: 'F8', span: 4.5 },
      { code: 'F9', label: 'F9', span: 4.5 },
      { code: 'F10', label: 'F10', span: 4.5 },
      { code: 'F11', label: 'F11', span: 4.5 },
      { code: 'F12', label: 'F12', span: 5.5 },
    ],
  },
  {
    id: 'numbers',
    keys: [
      { code: 'Backquote', label: '`', subLabel: '~', span: 4 },
      { code: 'Digit1', label: '1', subLabel: '!', span: 4 },
      { code: 'Digit2', label: '2', subLabel: '@', span: 4 },
      { code: 'Digit3', label: '3', subLabel: '#', span: 4 },
      { code: 'Digit4', label: '4', subLabel: '$', span: 4 },
      { code: 'Digit5', label: '5', subLabel: '%', span: 4 },
      { code: 'Digit6', label: '6', subLabel: '^', span: 4 },
      { code: 'Digit7', label: '7', subLabel: '&', span: 4 },
      { code: 'Digit8', label: '8', subLabel: '*', span: 4 },
      { code: 'Digit9', label: '9', subLabel: '(', span: 4 },
      { code: 'Digit0', label: '0', subLabel: ')', span: 4 },
      { code: 'Minus', label: '-', subLabel: '_', span: 4 },
      { code: 'Equal', label: '=', subLabel: '+', span: 4 },
      { code: 'Backspace', label: 'Backspace', span: 8, align: 'right' },
    ],
  },
  {
    id: 'top',
    keys: [
      { code: 'Tab', label: 'Tab', span: 6, align: 'left' },
      { code: 'KeyQ', label: 'Q', span: 4 },
      { code: 'KeyW', label: 'W', span: 4 },
      { code: 'KeyE', label: 'E', span: 4 },
      { code: 'KeyR', label: 'R', span: 4 },
      { code: 'KeyT', label: 'T', span: 4 },
      { code: 'KeyY', label: 'Y', span: 4 },
      { code: 'KeyU', label: 'U', span: 4 },
      { code: 'KeyI', label: 'I', span: 4 },
      { code: 'KeyO', label: 'O', span: 4 },
      { code: 'KeyP', label: 'P', span: 4 },
      { code: 'BracketLeft', label: '[', subLabel: '{', span: 4 },
      { code: 'BracketRight', label: ']', subLabel: '}', span: 4 },
      { code: 'Backslash', label: '\\', subLabel: '|', span: 6 },
    ],
  },
  {
    id: 'home',
    keys: [
      { code: 'CapsLock', label: 'Caps Lock', span: 7, align: 'left' },
      { code: 'KeyA', label: 'A', span: 4 },
      { code: 'KeyS', label: 'S', span: 4 },
      { code: 'KeyD', label: 'D', span: 4 },
      { code: 'KeyF', label: 'F', span: 4 },
      { code: 'KeyG', label: 'G', span: 4 },
      { code: 'KeyH', label: 'H', span: 4 },
      { code: 'KeyJ', label: 'J', span: 4 },
      { code: 'KeyK', label: 'K', span: 4 },
      { code: 'KeyL', label: 'L', span: 4 },
      { code: 'Semicolon', label: ';', subLabel: ':', span: 4 },
      { code: 'Quote', label: "'", subLabel: '"', span: 4 },
      { code: 'Enter', label: 'Enter', span: 9, align: 'right' },
    ],
  },
  {
    id: 'bottom',
    keys: [
      { code: 'ShiftLeft', label: 'Shift', span: 9, align: 'left' },
      { code: 'KeyZ', label: 'Z', span: 4 },
      { code: 'KeyX', label: 'X', span: 4 },
      { code: 'KeyC', label: 'C', span: 4 },
      { code: 'KeyV', label: 'V', span: 4 },
      { code: 'KeyB', label: 'B', span: 4 },
      { code: 'KeyN', label: 'N', span: 4 },
      { code: 'KeyM', label: 'M', span: 4 },
      { code: 'Comma', label: ',', subLabel: '<', span: 4 },
      { code: 'Period', label: '.', subLabel: '>', span: 4 },
      { code: 'Slash', label: '/', subLabel: '?', span: 4 },
      { code: 'ShiftRight', label: 'Shift', span: 11, align: 'right' },
    ],
  },
  {
    id: 'modifiers',
    keys: [
      { code: 'ControlLeft', label: 'Ctrl', span: 5.5, align: 'left' },
      { code: 'MetaLeft', label: 'Win', span: 5 },
      { code: 'AltLeft', label: 'Alt', span: 5 },
      { code: 'Space', label: 'Space', span: 24.5 },
      { code: 'AltRight', label: 'Alt', span: 5 },
      { code: 'MetaRight', label: 'Win', span: 5 },
      { code: 'ContextMenu', label: 'Menu', span: 4.5 },
      { code: 'ControlRight', label: 'Ctrl', span: 5.5, align: 'right' },
    ],
  },
];

export const NAV_UTILITY_KEYS: KeyboardKeyDef[] = [
  { code: 'PrintScreen', label: 'PrtSc' },
  { code: 'ScrollLock', label: 'ScrLk' },
  { code: 'Pause', label: 'Pause' },
  { code: 'Insert', label: 'Ins' },
  { code: 'Home', label: 'Home' },
  { code: 'PageUp', label: 'PgUp' },
  { code: 'Delete', label: 'Del' },
  { code: 'End', label: 'End' },
  { code: 'PageDown', label: 'PgDn' },
];

export const COMPACT_NAV_ROW: KeyboardKeyDef[] = [
  { code: 'PrintScreen', label: 'PrtSc' },
  { code: 'Delete', label: 'Del' },
  { code: 'Home', label: 'Home' },
  { code: 'End', label: 'End' },
  { code: 'PageUp', label: 'PgUp' },
  { code: 'PageDown', label: 'PgDn' },
];

export const ARROW_CLUSTER_ROWS: ArrowClusterRow[] = [
  {
    id: 'arrow-top',
    keys: [null, { code: 'ArrowUp', label: '↑' }, null],
  },
  {
    id: 'arrow-bottom',
    keys: [
      { code: 'ArrowLeft', label: '←' },
      { code: 'ArrowDown', label: '↓' },
      { code: 'ArrowRight', label: '→' },
    ],
  },
];

export const NUMPAD_KEYS: Array<KeyboardKeyDef & { colSpan?: number; rowSpan?: number }> = [
  { code: 'NumLock', label: 'Num' },
  { code: 'NumpadDivide', label: '/' },
  { code: 'NumpadMultiply', label: '*' },
  { code: 'NumpadSubtract', label: '-' },
  { code: 'Numpad7', label: '7' },
  { code: 'Numpad8', label: '8' },
  { code: 'Numpad9', label: '9' },
  { code: 'NumpadAdd', label: '+', rowSpan: 2 },
  { code: 'Numpad4', label: '4' },
  { code: 'Numpad5', label: '5' },
  { code: 'Numpad6', label: '6' },
  { code: 'Numpad1', label: '1' },
  { code: 'Numpad2', label: '2' },
  { code: 'Numpad3', label: '3' },
  { code: 'NumpadEnter', label: 'Enter', rowSpan: 2 },
  { code: 'Numpad0', label: '0', colSpan: 2 },
  { code: 'NumpadDecimal', label: '.' },
];

export type KeyboardLayoutMode = 'compact' | 'full';

export function getLayoutKeyCodes(mode: KeyboardLayoutMode): string[] {
  const codes = new Set<string>();

  for (const row of MAIN_KEYBOARD_ROWS) {
    for (const key of row.keys) {
      codes.add(key.code);
    }
  }

  for (const row of ARROW_CLUSTER_ROWS) {
    for (const key of row.keys) {
      if (key) {
        codes.add(key.code);
      }
    }
  }

  if (mode === 'compact') {
    for (const key of COMPACT_NAV_ROW) {
      codes.add(key.code);
    }
  } else {
    for (const key of NAV_UTILITY_KEYS) {
      codes.add(key.code);
    }
    for (const key of NUMPAD_KEYS) {
      codes.add(key.code);
    }
  }

  return Array.from(codes);
}
