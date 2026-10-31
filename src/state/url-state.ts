import {
  DEFAULT_COMPARISON_IDS,
  DEFAULT_HOST_FRAMEWORK_ID,
  FRAMEWORK_MAP,
} from '../data/frameworks.ts';
import { COLOR_SCHEME_PREFERENCES, type ColorSchemePreference } from '../host/color-scheme.ts';

export type MarkupMode = 'semantic' | 'idiomatic';

export const MARKUP_MODES: readonly MarkupMode[] = ['semantic', 'idiomatic'];

export interface ComparisonState {
  readonly compare: readonly string[];
  readonly host: string;
  readonly theme: ColorSchemePreference;
  readonly mode: MarkupMode;
}

export const DEFAULT_COMPARISON_STATE: ComparisonState = {
  compare: DEFAULT_COMPARISON_IDS,
  host: DEFAULT_HOST_FRAMEWORK_ID,
  theme: 'system',
  mode: 'semantic',
};

function oneOf<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.find((candidate) => candidate === value) ?? fallback;
}

function knownFrameworkIds(raw: string): string[] {
  const ids = raw
    .split(',')
    .map((id) => id.trim())
    .filter((id) => FRAMEWORK_MAP.has(id));
  return [...new Set(ids)];
}

export function sameIds(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}

/** Reads state from a query string, dropping unknown or invalid values. */
export function parseComparisonState(search: string): ComparisonState {
  const params = new URLSearchParams(search);
  const compare = params.get('compare');
  const host = params.get('host');
  return {
    compare: compare === null ? DEFAULT_COMPARISON_STATE.compare : knownFrameworkIds(compare),
    host: host !== null && FRAMEWORK_MAP.has(host) ? host : DEFAULT_COMPARISON_STATE.host,
    theme: oneOf(params.get('theme'), COLOR_SCHEME_PREFERENCES, DEFAULT_COMPARISON_STATE.theme),
    mode: oneOf(params.get('mode'), MARKUP_MODES, DEFAULT_COMPARISON_STATE.mode),
  };
}

/** Writes state into `baseSearch`, omitting defaults and keeping unrelated params. */
export function serializeComparisonState(state: ComparisonState, baseSearch = ''): string {
  const params = new URLSearchParams(baseSearch);
  const defaults = DEFAULT_COMPARISON_STATE;

  if (sameIds(state.compare, defaults.compare)) {
    params.delete('compare');
  } else {
    params.set('compare', state.compare.join(','));
  }

  const scalarEntries = [
    ['host', state.host, defaults.host],
    ['theme', state.theme, defaults.theme],
    ['mode', state.mode, defaults.mode],
  ] as const;
  for (const [key, value, fallback] of scalarEntries) {
    if (value === fallback) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
  }

  // Framework ids never contain commas, so keep the list readable.
  const query = params.toString().replaceAll('%2C', ',');
  return query ? `?${query}` : '';
}
