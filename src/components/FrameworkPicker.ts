import { FRAMEWORKS, PARADIGM_LABELS, type FrameworkDefinition } from '../data/frameworks.ts';
import { formatBytes, frameworkMetrics } from '../data/metrics.ts';

export interface FrameworkPicker {
  readonly element: HTMLDetailsElement;
  readonly summary: HTMLElement;
  readonly sync: (selectedIds: readonly string[]) => void;
}

function badge(text: string): HTMLSpanElement {
  const span = document.createElement('span');
  span.dataset.shell = 'badge';
  span.textContent = text;
  return span;
}

export function gzipBadge(frameworkId: string): HTMLSpanElement {
  const gzip = frameworkMetrics(frameworkId)?.sizes.gzipBytes ?? 0;
  return badge(`${formatBytes(gzip)} gzip`);
}

function searchText(fw: FrameworkDefinition): string {
  return [fw.name, fw.id, fw.packageName ?? '', PARADIGM_LABELS[fw.paradigm], fw.summary].join(' ').toLowerCase();
}

function buildParadigmSelect(): HTMLSelectElement {
  const select = document.createElement('select');
  select.name = 'framework-paradigm';
  select.append(new Option('All paradigms', ''));
  const seen = new Set<string>();
  for (const fw of FRAMEWORKS) {
    if (seen.has(fw.paradigm)) continue;
    seen.add(fw.paradigm);
    select.append(new Option(PARADIGM_LABELS[fw.paradigm], fw.paradigm));
  }
  return select;
}

export function createFrameworkPicker(onToggle: (frameworkId: string, selected: boolean) => void): FrameworkPicker {
  const details = document.createElement('details');
  details.dataset.shell = 'picker';
  const summary = document.createElement('summary');
  summary.textContent = 'Add or remove frameworks';

  const search = document.createElement('input');
  search.type = 'search';
  search.name = 'framework-search';
  search.placeholder = 'Search by name, package, or approach';
  search.ariaLabel = 'Search frameworks';

  const paradigmSelect = buildParadigmSelect();
  const paradigmLabel = document.createElement('label');
  paradigmLabel.dataset.shell = 'control-field';
  paradigmLabel.append('Paradigm', paradigmSelect);

  const filterBar = document.createElement('div');
  filterBar.dataset.shell = 'filter-bar';
  filterBar.append(search, paradigmLabel);

  const list = document.createElement('ul');
  list.dataset.shell = 'picker-list';
  list.ariaLabel = 'Available frameworks';

  const emptyMessage = document.createElement('p');
  emptyMessage.textContent = 'No frameworks match your search.';
  emptyMessage.hidden = true;

  const items = FRAMEWORKS.map((fw) => {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = fw.id;
    checkbox.addEventListener('change', () => onToggle(fw.id, checkbox.checked));

    const name = document.createElement('strong');
    name.textContent = fw.name;

    const option = document.createElement('label');
    option.dataset.shell = 'picker-option';
    option.append(checkbox, name, badge(PARADIGM_LABELS[fw.paradigm]), gzipBadge(fw.id));

    const description = document.createElement('small');
    description.textContent = fw.summary;

    const item = document.createElement('li');
    item.dataset.shell = 'picker-item';
    item.append(option, description);
    list.append(item);
    return { fw, item, checkbox, text: searchText(fw) };
  });

  const applyFilter = (): void => {
    const query = search.value.trim().toLowerCase();
    const paradigm = paradigmSelect.value;
    let visibleCount = 0;
    for (const { fw, item, text } of items) {
      const visible = (!paradigm || fw.paradigm === paradigm) && (!query || text.includes(query));
      item.hidden = !visible;
      visibleCount += visible ? 1 : 0;
    }
    emptyMessage.hidden = visibleCount > 0;
  };
  search.addEventListener('input', applyFilter);
  paradigmSelect.addEventListener('change', applyFilter);

  details.append(summary, filterBar, list, emptyMessage);

  return {
    element: details,
    summary,
    sync(selectedIds) {
      const selected = new Set(selectedIds);
      for (const { fw, checkbox } of items) {
        checkbox.checked = selected.has(fw.id);
      }
    },
  };
}
