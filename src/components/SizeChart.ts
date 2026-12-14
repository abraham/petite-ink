import { FRAMEWORK_MAP } from '../data/frameworks.ts';
import { formatBytes, frameworkMetrics, type ByteMetrics } from '../data/metrics.ts';
import type { ComparisonStore } from '../state/comparison-store.ts';

type SizeMetric = keyof ByteMetrics;

const SIZE_METRICS: readonly { readonly key: SizeMetric; readonly label: string }[] = [
  { key: 'gzipBytes', label: 'Gzip' },
  { key: 'brotliBytes', label: 'Brotli' },
  { key: 'minifiedBytes', label: 'Minified' },
  { key: 'rawBytes', label: 'Raw' },
];

const HEADING_ID = 'size-chart-heading';

function span(shell: string, text = ''): HTMLSpanElement {
  const el = document.createElement('span');
  el.dataset.shell = shell;
  el.textContent = text;
  return el;
}

export function mountSizeChart(mount: HTMLElement, store: ComparisonStore): void {
  let metric: SizeMetric = 'gzipBytes';

  const heading = document.createElement('h2');
  heading.id = HEADING_ID;
  heading.textContent = 'Transfer size';
  const note = document.createElement('p');
  note.textContent =
    'Measured from the installed packages: minified with lightningcss, gzip level 9, Brotli quality 11.';

  const metricGroup = document.createElement('div');
  metricGroup.role = 'group';
  metricGroup.ariaLabel = 'Size metric';
  metricGroup.dataset.shell = 'segmented-group';
  const metricButtons = SIZE_METRICS.map(({ key, label }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => {
      metric = key;
      render();
    });
    metricGroup.append(button);
    return { key, button };
  });

  const header = document.createElement('div');
  header.dataset.shell = 'panel-header';
  header.append(heading, metricGroup);

  const chart = document.createElement('ul');
  chart.dataset.shell = 'size-chart';
  chart.ariaLabel = 'Stylesheet sizes';
  const legend = document.createElement('p');
  legend.dataset.shell = 'size-legend';
  const cssSwatch = span('size-swatch-css');
  cssSwatch.ariaHidden = 'true';
  const jsSwatch = span('size-swatch-js');
  jsSwatch.ariaHidden = 'true';
  legend.append(cssSwatch, ' CSS ', jsSwatch, ' Optional JS');

  const emptyMessage = document.createElement('p');
  emptyMessage.textContent = 'Select frameworks to compare their sizes.';

  function render(): void {
    const { compare } = store.get();
    for (const { key, button } of metricButtons) {
      button.ariaPressed = String(key === metric);
    }
    const rows = compare.map((id) => {
      const m = frameworkMetrics(id);
      return {
        name: FRAMEWORK_MAP.get(id)?.name ?? id,
        cssBytes: m?.sizes[metric] ?? 0,
        jsBytes: m?.jsSizes?.[metric] ?? 0,
      };
    });
    const max = Math.max(0, ...rows.map(({ cssBytes, jsBytes }) => cssBytes + jsBytes));
    const hasOptionalJs = rows.some(({ jsBytes }) => jsBytes > 0);

    chart.replaceChildren(
      ...rows.map(({ name, cssBytes, jsBytes }) => {
        const fill = span('size-bar-fill');
        fill.style.width = `${max > 0 ? (cssBytes / max) * 100 : 0}%`;
        const track = span('size-bar-track');
        track.ariaHidden = 'true';
        track.append(fill);
        if (jsBytes > 0) {
          const jsFill = span('size-bar-js');
          jsFill.style.width = `${max > 0 ? (jsBytes / max) * 100 : 0}%`;
          track.append(jsFill);
        }
        const label = jsBytes > 0 ? `${formatBytes(cssBytes)} + ${formatBytes(jsBytes)} JS` : formatBytes(cssBytes);
        const value = span('size-value', label);
        if (jsBytes > 0) {
          value.title = `${formatBytes(cssBytes)} CSS + ${formatBytes(jsBytes)} optional JS (${formatBytes(cssBytes + jsBytes)} total)`;
        }
        const row = document.createElement('li');
        row.dataset.shell = 'size-row';
        row.append(span('size-label', name), track, value);
        return row;
      }),
    );
    chart.hidden = rows.length === 0;
    legend.hidden = rows.length === 0 || !hasOptionalJs;
    emptyMessage.hidden = rows.length > 0;
  }

  mount.setAttribute('aria-labelledby', HEADING_ID);
  mount.replaceChildren(header, note, chart, legend, emptyMessage);
  store.subscribe(render);
  render();
}
