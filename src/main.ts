import { mountFeatureMatrix } from './components/FeatureMatrix.ts';
import { mountFrameworkTray } from './components/FrameworkTray.ts';
import { mountHostThemeSwitcher } from './components/HostThemeSwitcher.ts';
import { mountSizeChart } from './components/SizeChart.ts';
import { mountSpecimenMatrix } from './components/SpecimenMatrix.ts';
import {
  createComparisonStore,
  syncComparisonStoreWithLocation,
} from './state/comparison-store.ts';
import { parseComparisonState } from './state/url-state.ts';

const store = createComparisonStore(parseComparisonState(location.search));
syncComparisonStoreWithLocation(store);

// Subscribed after the URL sync, so location.search is already current.
const pageLinks = document.querySelectorAll<HTMLAnchorElement>('[data-shell="page-nav"] a');
const updatePageLinks = (): void => {
  for (const link of pageLinks) link.search = location.search;
};
store.subscribe(updatePageLinks);
updatePageLinks();

const switcherMount = document.querySelector<HTMLElement>('#host-switcher-mount');
if (switcherMount) {
  const { host, theme } = store.get();
  const switcher = mountHostThemeSwitcher(switcherMount, {
    initial: { hostId: host, scheme: theme, nativeWidth: false },
    onChange: ({ hostId, scheme }) => store.set({ host: hostId, theme: scheme }),
  });

  store.subscribe(async (state) => {
    const current = switcher.getState();
    if (state.host === current.hostId && state.theme === current.scheme) return;
    await switcher.update({ hostId: state.host, scheme: state.theme });
    // A host that failed to load leaves the previous one active, unless a newer change superseded it.
    if (store.get() === state) {
      store.set({ host: switcher.getState().hostId });
    }
  });
}

const trayMount = document.querySelector<HTMLElement>('#framework-tray');
if (trayMount) {
  mountFrameworkTray(trayMount, store);
}

const sizeChartMount = document.querySelector<HTMLElement>('#size-chart');
if (sizeChartMount) {
  mountSizeChart(sizeChartMount, store);
}

const matrixMount = document.querySelector<HTMLElement>('#feature-matrix');
if (matrixMount) {
  mountFeatureMatrix(matrixMount, store);
}

const specimensMount = document.querySelector<HTMLElement>('#specimens');
if (specimensMount) {
  mountSpecimenMatrix(specimensMount, store);
}
