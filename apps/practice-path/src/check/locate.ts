// Locator (activity-check design C1, D2; Requirements 5.1, 5.2): maps an RFC 6901 JSON Pointer
// to the position of the value it names in JSON text, so the Check_Page can show a line and
// column and select the value in the Editor. Pure and React-free; never throws.

export interface Location {
  /** UTF-16 offset of the first character of the value. */
  readonly offset: number;
  /** UTF-16 offset just after the last character of the value. */
  readonly end: number;
  /** Line of `offset`, from 1. */
  readonly line: number;
  /** Column of `offset`, from 1, in UTF-16 code units. */
  readonly column: number;
}

const ARRAY_INDEX = /^(0|[1-9][0-9]*)$/;
const NUMBER = /-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?/y;
const HEX4 = /^[0-9a-fA-F]{4}$/;
const SIMPLE_ESCAPES: Readonly<Record<string, string>> = {
  '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t',
};
/** Deepest nesting the scanner walks; deeper text returns `null` instead of overflowing the stack. */
const MAX_DEPTH = 512;

function skipWs(s: string, i: number): number {
  let j = i;
  while (j < s.length) {
    const c = s[j];
    if (c !== ' ' && c !== '\t' && c !== '\n' && c !== '\r') break;
    j++;
  }
  return j;
}

/** Reads the string starting at `s[i] === '"'`; returns its decoded value and the index after it. */
function readString(s: string, i: number): { readonly value: string; readonly next: number } | null {
  if (s[i] !== '"') return null;
  let value = '';
  let j = i + 1;
  while (j < s.length) {
    const c = s[j] ?? '';
    if (c === '"') return { value, next: j + 1 };
    if (c === '\\') {
      const e = s[j + 1] ?? '';
      if (e === 'u') {
        const hex = s.slice(j + 2, j + 6);
        if (!HEX4.test(hex)) return null;
        value += String.fromCharCode(Number.parseInt(hex, 16));
        j += 6;
        continue;
      }
      const simple = SIMPLE_ESCAPES[e];
      if (simple === undefined || !Object.hasOwn(SIMPLE_ESCAPES, e)) return null;
      value += simple;
      j += 2;
      continue;
    }
    if (c.charCodeAt(0) < 0x20) return null;
    value += c;
    j++;
  }
  return null;
}

/** Returns the index just after the value starting at `s[i]`, or `null` if it is not valid JSON. */
function skipValue(s: string, i: number, depth: number): number | null {
  if (depth > MAX_DEPTH) return null;
  const c = s[i];
  if (c === '"') return readString(s, i)?.next ?? null;
  if (c === '{' || c === '[') {
    const close = c === '{' ? '}' : ']';
    let j = skipWs(s, i + 1);
    if (s[j] === close) return j + 1;
    for (;;) {
      if (c === '{') {
        const key = readString(s, j);
        if (key === null) return null;
        j = skipWs(s, key.next);
        if (s[j] !== ':') return null;
        j = skipWs(s, j + 1);
      }
      const after = skipValue(s, j, depth + 1);
      if (after === null) return null;
      j = skipWs(s, after);
      if (s[j] === close) return j + 1;
      if (s[j] !== ',') return null;
      j = skipWs(s, j + 1);
    }
  }
  for (const word of ['true', 'false', 'null']) {
    if (s.startsWith(word, i)) return i + word.length;
  }
  NUMBER.lastIndex = i;
  const m = NUMBER.exec(s);
  return m === null ? null : i + m[0].length;
}

/** Index of the value that `segment` names in the object or array starting at `s[i]`, or `null`. */
function child(s: string, i: number, segment: string, depth: number): number | null {
  const c = s[i];
  if (c !== '{' && c !== '[') return null;
  if (c === '[' && !ARRAY_INDEX.test(segment)) return null;
  const close = c === '{' ? '}' : ']';
  const wanted = c === '[' ? Number(segment) : -1;
  let found: number | null = null;
  let index = 0;
  let j = skipWs(s, i + 1);
  if (s[j] === close) return null;
  for (;;) {
    let matches = index === wanted;
    if (c === '{') {
      const key = readString(s, j);
      if (key === null) return null;
      matches = key.value === segment;
      j = skipWs(s, key.next);
      if (s[j] !== ':') return null;
      j = skipWs(s, j + 1);
    }
    // A repeated key keeps the last one, as JSON.parse does; an array index is unique.
    if (matches) {
      found = j;
      if (c === '[') return found;
    }
    const after = skipValue(s, j, depth + 1);
    if (after === null) return null;
    j = skipWs(s, after);
    if (s[j] === close) return found;
    if (s[j] !== ',') return null;
    j = skipWs(s, j + 1);
    index++;
  }
}

function unescapeSegment(segment: string): string {
  return segment.replaceAll('~1', '/').replaceAll('~0', '~');
}

function lineAndColumn(s: string, offset: number): { readonly line: number; readonly column: number } {
  let line = 1;
  let lineStart = 0;
  for (let k = 0; k < offset; k++) {
    if (s[k] === '\n') {
      line++;
      lineStart = k + 1;
    }
  }
  return { line, column: offset - lineStart + 1 };
}

/**
 * The position of the value that `pointer` names in `text`, or `null` when the pointer is not
 * a JSON Pointer, names no value, or the text is not valid JSON along the way.
 */
export function locatePointer(text: string, pointer: string): Location | null {
  if (pointer !== '' && !pointer.startsWith('/')) return null;
  const segments = pointer === '' ? [] : pointer.slice(1).split('/').map(unescapeSegment);
  if (segments.length > MAX_DEPTH) return null;
  let i = skipWs(text, 0);
  let depth = 0;
  for (const segment of segments) {
    const next = child(text, i, segment, depth);
    if (next === null) return null;
    i = next;
    depth++;
  }
  const end = skipValue(text, i, depth);
  if (end === null) return null;
  return { offset: i, end, ...lineAndColumn(text, i) };
}
