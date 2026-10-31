import {
  parseComparisonState,
  sameIds,
  serializeComparisonState,
  type ComparisonState,
} from './url-state.ts';

export type ComparisonListener = (state: ComparisonState, previous: ComparisonState) => void;

export interface ComparisonStore {
  readonly get: () => ComparisonState;
  readonly set: (patch: Partial<ComparisonState>) => void;
  readonly subscribe: (listener: ComparisonListener) => () => void;
}

function sameState(a: ComparisonState, b: ComparisonState): boolean {
  return a.host === b.host && a.theme === b.theme && a.mode === b.mode && sameIds(a.compare, b.compare);
}

export function createComparisonStore(initial: ComparisonState): ComparisonStore {
  let state = initial;
  const listeners = new Set<ComparisonListener>();

  return {
    get: () => state,
    set(patch) {
      const next = { ...state, ...patch };
      if (sameState(next, state)) return;
      const previous = state;
      state = next;
      for (const listener of listeners) {
        listener(state, previous);
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Mirrors store state into the query string and applies back/forward navigation to the store. */
export function syncComparisonStoreWithLocation(store: ComparisonStore): () => void {
  const writeUrl = (state: ComparisonState): void => {
    const search = serializeComparisonState(state, location.search);
    if (search !== location.search) {
      history.replaceState(history.state, '', `${location.pathname}${search}${location.hash}`);
    }
  };
  const onPopState = (): void => store.set(parseComparisonState(location.search));

  writeUrl(store.get());
  const unsubscribe = store.subscribe(writeUrl);
  window.addEventListener('popstate', onPopState);

  return () => {
    unsubscribe();
    window.removeEventListener('popstate', onPopState);
  };
}
