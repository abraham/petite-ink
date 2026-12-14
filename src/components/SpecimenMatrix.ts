import { FRAMEWORK_MAP, type FrameworkDefinition } from '../data/frameworks.ts';
import { SPECIMENS } from '../data/specimens.ts';
import type { ColorSchemePreference } from '../host/color-scheme.ts';
import type { SandboxRender } from '../sandbox/PetiteSandbox.ts';
import type { ComparisonStore } from '../state/comparison-store.ts';
import { createSegmented } from './segmented.ts';
import { createSpecimenCard } from './SpecimenCard.ts';

const HEADING_ID = 'specimens-heading';

function labelledControl(text: string, control: HTMLElement): HTMLDivElement {
  const field = document.createElement('div');
  field.dataset.shell = 'control-field';
  const label = document.createElement('span');
  label.textContent = text;
  field.append(label, control);
  return field;
}

export function mountSpecimenMatrix(mount: HTMLElement, store: ComparisonStore): void {
  let render: SandboxRender = 'shadow';
  let theme: ColorSchemePreference = 'system';

  const heading = document.createElement('h2');
  heading.id = HEADING_ID;
  heading.textContent = 'Components';

  const markup = createSegmented(
    'Markup for all specimens',
    [
      { value: 'semantic', label: 'Strict semantic' },
      { value: 'idiomatic', label: 'Idiomatic' },
    ],
    (mode) => {
      for (const card of cards) card.resetMode();
      // Re-render even if the store already had this mode, so per-card choices reset visibly.
      if (store.get().mode === mode) renderAll();
      store.set({ mode });
    },
  );
  const renderToggle = createSegmented(
    'Rendering',
    [
      { value: 'shadow', label: 'Shadow DOM' },
      { value: 'iframe', label: 'iframe' },
    ],
    (value) => {
      render = value;
      renderAll();
    },
  );
  const themeToggle = createSegmented(
    'Specimen color scheme',
    [
      { value: 'system', label: 'System' },
      { value: 'light', label: 'Light' },
      { value: 'dark', label: 'Dark' },
    ],
    (value) => {
      theme = value;
      renderAll();
    },
  );

  const controls = document.createElement('div');
  controls.dataset.shell = 'host-controls';
  controls.append(
    labelledControl('Markup', markup.element),
    labelledControl('Render', renderToggle.element),
    labelledControl('Theme', themeToggle.element),
  );
  const header = document.createElement('div');
  header.dataset.shell = 'panel-header';
  header.append(heading, controls);

  const note = document.createElement('p');
  note.textContent =
    'Shadow DOM renders every cell instantly but media queries see the whole page’s viewport. ' +
    'iframe mode loads each framework’s unmodified stylesheet in its own document and supports viewport resizing.';
  const emptyMessage = document.createElement('p');
  emptyMessage.textContent = 'Select frameworks to render their components side by side.';

  const cards = SPECIMENS.map(createSpecimenCard);
  const cardList = document.createElement('div');
  cardList.dataset.shell = 'specimen-list';
  cardList.append(...cards.map((card) => card.element));

  function renderAll(): void {
    const { compare, mode } = store.get();
    const frameworks = compare.flatMap((id): FrameworkDefinition[] => {
      const fw = FRAMEWORK_MAP.get(id);
      return fw ? [fw] : [];
    });
    markup.setValue(mode);
    renderToggle.setValue(render);
    themeToggle.setValue(theme);
    cardList.hidden = frameworks.length === 0;
    emptyMessage.hidden = frameworks.length > 0;
    for (const card of cards) {
      card.update({ frameworks, mode, render, theme });
    }
  }

  mount.setAttribute('aria-labelledby', HEADING_ID);
  mount.replaceChildren(header, note, emptyMessage, cardList);
  store.subscribe((state, previous) => {
    if (state.mode !== previous.mode) {
      for (const card of cards) card.resetMode();
    }
    if (state.compare !== previous.compare || state.mode !== previous.mode) {
      renderAll();
    }
  });
  renderAll();
}
