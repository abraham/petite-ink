import { FRAMEWORK_MAP, type FrameworkDefinition } from '../data/frameworks.ts';
import { frameworkMetrics } from '../data/metrics.ts';
import type { ComparisonStore } from '../state/comparison-store.ts';
import { MATRIX_GROUPS } from './feature-matrix-rows.ts';

const HEADING_ID = 'feature-matrix-heading';

function cell(tag: 'td' | 'th', text: string): HTMLTableCellElement {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}

let definitionCount = 0;

/** Adds a visible definition; the header's name stays the short label so screen readers don't repeat it per cell. */
function define(header: HTMLTableCellElement, label: string, definition: string | undefined): void {
  if (!definition) return;
  const small = document.createElement('small');
  small.id = `matrix-definition-${++definitionCount}`;
  small.append(
    ...definition.split('`').map((part, i) => {
      if (i % 2 === 0) return part;
      const code = document.createElement('code');
      code.textContent = part;
      return code;
    }),
  );
  header.append(small);
  header.ariaLabel = label;
  header.setAttribute('aria-describedby', small.id);
}

function columnHeader(fw: FrameworkDefinition): HTMLTableCellElement {
  const th = document.createElement('th');
  th.scope = 'col';
  const link = document.createElement('a');
  link.href = fw.homepageUrl;
  link.rel = 'noopener';
  link.textContent = fw.name;
  th.append(link);
  return th;
}

function buildTable(frameworks: readonly FrameworkDefinition[]): HTMLTableElement {
  const table = document.createElement('table');
  const caption = document.createElement('caption');
  caption.textContent =
    'Curated approach notes alongside counts and features detected from each stylesheet.';

  const headRow = document.createElement('tr');
  const corner = cell('td', '');
  headRow.append(corner, ...frameworks.map(columnHeader));
  const thead = document.createElement('thead');
  thead.append(headRow);
  table.append(caption, thead);

  for (const group of MATRIX_GROUPS) {
    const tbody = document.createElement('tbody');
    const groupHeader = cell('th', group.label);
    groupHeader.scope = 'colgroup';
    groupHeader.colSpan = frameworks.length + 1;
    define(groupHeader, group.label, group.definition);
    const groupRow = document.createElement('tr');
    groupRow.append(groupHeader);
    tbody.append(groupRow);

    for (const row of group.rows) {
      const rowHeader = cell('th', row.label);
      rowHeader.scope = 'row';
      define(rowHeader, row.label, row.definition);
      const tr = document.createElement('tr');
      tr.append(
        rowHeader,
        ...frameworks.map((fw) => cell('td', row.value(fw, frameworkMetrics(fw.id)))),
      );
      tbody.append(tr);
    }
    table.append(tbody);
  }
  return table;
}

export function mountFeatureMatrix(mount: HTMLElement, store: ComparisonStore): void {
  const heading = document.createElement('h2');
  heading.id = HEADING_ID;
  heading.textContent = 'Approaches & features';

  const scroller = document.createElement('div');
  scroller.dataset.shell = 'table-scroll';
  // Focusable so keyboard users can scroll a wide table.
  scroller.tabIndex = 0;
  scroller.role = 'region';
  scroller.ariaLabel = 'Feature comparison table';

  const emptyMessage = document.createElement('p');
  emptyMessage.textContent = 'Select frameworks to compare their approaches and features.';

  const render = (): void => {
    const frameworks = store
      .get()
      .compare.flatMap((id) => {
        const fw = FRAMEWORK_MAP.get(id);
        return fw ? [fw] : [];
      });
    scroller.replaceChildren(...(frameworks.length > 0 ? [buildTable(frameworks)] : []));
    scroller.hidden = frameworks.length === 0;
    emptyMessage.hidden = frameworks.length > 0;
  };

  mount.setAttribute('aria-labelledby', HEADING_ID);
  mount.replaceChildren(heading, scroller, emptyMessage);
  store.subscribe((state, previous) => {
    if (state.compare !== previous.compare) render();
  });
  render();
}
