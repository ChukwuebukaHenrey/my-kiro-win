// Example tests for the Locator (activity-check design C1; Requirement 5.1).
// Evidence for the cases listed, not a proof of correctness.
import { describe, expect, it } from 'vitest';
import { locatePointer } from '../src/check/locate.ts';

const PRETTY = JSON.stringify({ a: { b: [10, { 'c/d': 'x', 'e~f': true }] }, g: null }, null, 2);

function at(text: string, pointer: string): string | null {
  const loc = locatePointer(text, pointer);
  return loc === null ? null : text.slice(loc.offset, loc.end);
}

describe('locatePointer', () => {
  it('names the whole value for the empty pointer, after leading whitespace', () => {
    expect(locatePointer('  [1]', '')).toEqual({ offset: 2, end: 5, line: 1, column: 3 });
  });

  it('finds object members and array items in pretty-printed text', () => {
    expect(at(PRETTY, '/a/b/0')).toBe('10');
    expect(at(PRETTY, '/g')).toBe('null');
    expect(locatePointer(PRETTY, '/a/b/0')).toMatchObject({ line: 4, column: 7 });
  });

  it('unescapes ~1 and ~0 in segments', () => {
    expect(at(PRETTY, '/a/b/1/c~1d')).toBe('"x"');
    expect(at(PRETTY, '/a/b/1/e~0f')).toBe('true');
  });

  it('uses the last of repeated keys, as JSON.parse does', () => {
    expect(at('{"k": 1, "k": 22}', '/k')).toBe('22');
  });

  it('matches keys by their decoded value', () => {
    expect(at('{"\\u0061": [true]}', '/a/0')).toBe('true');
  });

  it('returns null for a missing member, a bad index or a non-pointer', () => {
    expect(locatePointer(PRETTY, '/nope')).toBeNull();
    expect(locatePointer(PRETTY, '/a/b/2')).toBeNull();
    expect(locatePointer(PRETTY, '/a/b/01')).toBeNull();
    expect(locatePointer(PRETTY, '/a/b/-')).toBeNull();
    expect(locatePointer(PRETTY, 'a')).toBeNull();
    expect(locatePointer(PRETTY, '/g/x')).toBeNull();
  });

  it('returns null when the text is not valid JSON along the path', () => {
    expect(locatePointer('{"a": [1 2]}', '/a')).toBeNull();
    expect(locatePointer('{"a" 1}', '/a')).toBeNull();
    expect(locatePointer('', '')).toBeNull();
    expect(locatePointer('[,1]', '/0')).toBeNull();
    expect(locatePointer('[1,', '/1')).toBeNull();
  });

  it('counts lines with CRLF endings by their LF', () => {
    expect(locatePointer('{\r\n  "a": 5\r\n}', '/a')).toMatchObject({ line: 2, column: 8 });
  });

  it('returns null instead of overflowing on very deep nesting', () => {
    expect(locatePointer('['.repeat(5000), '')).toBeNull();
  });
});
