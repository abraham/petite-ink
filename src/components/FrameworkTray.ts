import { COMPARISON_PRESETS, FRAMEWORK_MAP } from '../data/frameworks.ts';
import { presetFrameworkIds } from '../data/metrics.ts';
import type { ComparisonStore } from '../state/comparison-store.ts';
import { sameIds, type ComparisonState } from '../state/url-state.ts';
import { createFrameworkPicker, gzipBadge } from './FrameworkPicker.ts';

const HEADING_ID = 'framework-tray-heading';

function button(text: string, onClick: () => void): HTMLButtonElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = text;
  el.addEventListener('click', onClick);
  return el;
}

export function mountFrameworkTray(mount: HTMLElement, store: ComparisonStore): void {
  const setCompare = (compare: readonly string[]): void => store.set({ compare });

  const heading = document.createElement('h2');
  heading.id = HEADING_ID;
  heading.textContent = 'Compare frameworks';
  const count = document.createElement('p');
  const header = document.createElement('div');
  header.dataset.shell = 'panel-header';
  header.append(heading, count);

  const presetBar = document.createElement('div');
  presetBar.dataset.shell = 'preset-bar';
  const presetButtons = COMPARISON_PRESETS.map((preset) => {
    const ids = presetFrameworkIds(preset);
    const el = button(preset.label, () => setCompare(ids));
    el.title = preset.description;
    presetBar.append(el);
    return { el, ids };
  });
  const clearButton = button('Clear all', () => setCompare([]));
  presetBar.append(clearButton);

  const chips = document.createElement('ul');
  chips.dataset.shell = 'active-chips';
  chips.ariaLabel = 'Selected frameworks';
  const emptyMessage = document.createElement('p');
  emptyMessage.textContent = 'No frameworks selected. Pick a preset or add frameworks below.';

  const picker = createFrameworkPicker((id, selected) => {
    const { compare } = store.get();
    setCompare(selected ? [...compare, id] : compare.filter((other) => other !== id));
  });

  const removeAt = (index: number): void => {
    setCompare(store.get().compare.filter((_, i) => i !== index));
    // The removed chip's button is gone, so keep keyboard focus inside the tray.
    const remaining = chips.querySelectorAll('button');
    (remaining[Math.min(index, remaining.length - 1)] ?? picker.summary).focus();
  };

  const renderChip = (id: string, index: number): HTMLLIElement => {
    const name = FRAMEWORK_MAP.get(id)?.name ?? id;
    const remove = button('×', () => removeAt(index));
    remove.ariaLabel = `Remove ${name}`;
    const chip = document.createElement('li');
    chip.dataset.shell = 'chip';
    chip.append(name, gzipBadge(id), remove);
    return chip;
  };

  const render = ({ compare }: ComparisonState): void => {
    count.textContent = `${compare.length} selected`;
    for (const { el, ids } of presetButtons) {
      el.ariaPressed = String(sameIds(ids, compare));
    }
    clearButton.disabled = compare.length === 0;
    chips.replaceChildren(...compare.map(renderChip));
    chips.hidden = compare.length === 0;
    emptyMessage.hidden = compare.length > 0;
    picker.sync(compare);
  };

  mount.setAttribute('aria-labelledby', HEADING_ID);
  mount.replaceChildren(header, presetBar, chips, emptyMessage, picker.element);
  store.subscribe(render);
  render(store.get());
}
