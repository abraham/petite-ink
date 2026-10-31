import type { FrameworkDefinition } from '../data/frameworks.ts';
import { extractClassesFromHtmlSnippet } from '../data/specimens/html-classes.ts';
import type { IdiomaticOverride, SpecimenDefinition } from '../data/specimens.ts';
import type { ColorSchemePreference } from '../host/color-scheme.ts';
import { PetiteSandbox, type SandboxRender } from '../sandbox/PetiteSandbox.ts';
import type { MarkupMode } from '../state/url-state.ts';
import { diffLines, renderDiff } from './html-diff.ts';
import { createSegmented } from './segmented.ts';

export interface SpecimenRenderContext {
  readonly frameworks: readonly FrameworkDefinition[];
  readonly mode: MarkupMode;
  readonly render: SandboxRender;
  readonly theme: ColorSchemePreference;
}

export interface SpecimenCard {
  readonly element: HTMLElement;
  readonly update: (context: SpecimenRenderContext) => void;
  readonly resetMode: () => void;
}

const MIN_WIDTH = 320;
const MAX_WIDTH = 1600;

function variantBadge(mode: MarkupMode, override: IdiomaticOverride | undefined): string {
  if (mode === 'semantic') return 'Strict semantic';
  if (!override) return 'No idiomatic variant';
  const classCount = extractClassesFromHtmlSnippet(override.html).length;
  if (classCount === 0) return 'Idiomatic attributes';
  return `+${classCount} ${classCount === 1 ? 'class' : 'classes'}`;
}

function codeBlock(text: string): HTMLPreElement {
  const pre = document.createElement('pre');
  const code = document.createElement('code');
  code.textContent = text;
  pre.append(code);
  return pre;
}

function buildCodeViewer(
  specimen: SpecimenDefinition,
  frameworks: readonly FrameworkDefinition[],
): HTMLDetailsElement {
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'View HTML';
  const semanticHeading = document.createElement('h4');
  semanticHeading.textContent = 'Strict semantic markup';
  details.append(summary, semanticHeading, codeBlock(specimen.semanticHtml));

  const variants = frameworks.flatMap((fw) => {
    const override = specimen.idiomaticOverrides[fw.id];
    return override ? [{ fw, override }] : [];
  });
  if (variants.length === 0) {
    const none = document.createElement('p');
    none.textContent = 'None of the selected frameworks has an idiomatic variant for this specimen.';
    details.append(none);
  }
  for (const { fw, override } of variants) {
    const heading = document.createElement('h4');
    heading.textContent = `${fw.name} idiomatic changes`;
    const note = document.createElement('p');
    note.textContent = override.note;
    details.append(heading, note, renderDiff(diffLines(specimen.semanticHtml, override.html)));
  }
  return details;
}

export function createSpecimenCard(specimen: SpecimenDefinition): SpecimenCard {
  let modeOverride: MarkupMode | null = null;
  let width: number | null = null;
  let context: SpecimenRenderContext | null = null;
  let sandboxes: PetiteSandbox[] = [];

  const rerender = (): void => {
    if (context) update(context);
  };

  const heading = document.createElement('h3');
  heading.textContent = specimen.title;
  const markup = createSegmented(
    `${specimen.title} markup`,
    [
      { value: 'semantic', label: 'Strict semantic' },
      { value: 'idiomatic', label: 'Idiomatic' },
    ],
    (value) => {
      modeOverride = value;
      rerender();
    },
  );

  const widthInput = document.createElement('input');
  widthInput.type = 'range';
  widthInput.min = String(MIN_WIDTH);
  widthInput.max = String(MAX_WIDTH);
  widthInput.step = '10';
  widthInput.value = '768';
  const widthOutput = document.createElement('output');
  const fitButton = document.createElement('button');
  fitButton.type = 'button';
  fitButton.textContent = 'Fit';
  const widthField = document.createElement('label');
  widthField.dataset.shell = 'control-field';
  widthField.append('Viewport width', widthInput, widthOutput);
  const widthControls = document.createElement('div');
  widthControls.dataset.shell = 'width-controls';
  widthControls.append(widthField, fitButton);

  const applyWidth = (): void => {
    widthOutput.textContent = width === null ? 'Fit' : `${width}px`;
    fitButton.disabled = width === null;
    for (const sandbox of sandboxes) {
      sandbox.style.width = width === null ? '' : `${width}px`;
    }
  };
  widthInput.addEventListener('input', () => {
    width = Number(widthInput.value);
    applyWidth();
  });
  fitButton.addEventListener('click', () => {
    width = null;
    applyWidth();
  });

  const controls = document.createElement('div');
  controls.dataset.shell = 'host-controls';
  controls.append(markup.element, widthControls);
  const header = document.createElement('header');
  header.dataset.shell = 'panel-header';
  header.append(heading, controls);

  const description = document.createElement('p');
  description.textContent = specimen.description;
  const grid = document.createElement('div');
  grid.dataset.shell = 'specimen-grid';
  const codeSlot = document.createElement('div');

  const card = document.createElement('article');
  card.id = `specimen-${specimen.id}`;
  card.dataset.shell = 'specimen-card';
  card.append(header, description, grid, codeSlot);

  function update(next: SpecimenRenderContext): void {
    context = next;
    const mode = modeOverride ?? next.mode;
    markup.setValue(mode);
    widthControls.hidden = next.render !== 'iframe';

    sandboxes = [];
    grid.style.setProperty('--petite-col-count', String(Math.max(next.frameworks.length, 1)));
    grid.replaceChildren(
      ...next.frameworks.map((fw) => {
        const override = specimen.idiomaticOverrides[fw.id];
        const sandbox = new PetiteSandbox();
        sandbox.setAttribute('framework', fw.id);
        sandbox.setAttribute('render', next.render);
        if (next.theme !== 'system') {
          sandbox.dataset.sandboxTheme = next.theme;
        }
        sandbox.html = mode === 'idiomatic' && override ? override.html : specimen.semanticHtml;
        if (specimen.sandboxMinHeight) {
          sandbox.style.minHeight = specimen.sandboxMinHeight;
        }
        sandboxes.push(sandbox);

        const name = document.createElement('strong');
        name.textContent = fw.name;
        const badge = document.createElement('span');
        badge.dataset.shell = 'badge';
        badge.textContent = variantBadge(mode, override);
        const toolbar = document.createElement('div');
        toolbar.dataset.shell = 'cell-toolbar';
        toolbar.append(name, badge);

        const viewport = document.createElement('div');
        viewport.dataset.shell = 'sandbox-viewport';
        viewport.append(sandbox);

        const cell = document.createElement('div');
        cell.dataset.shell = 'specimen-cell';
        cell.append(toolbar, viewport);
        return cell;
      }),
    );
    applyWidth();

    const wasOpen = codeSlot.querySelector('details')?.open ?? false;
    const viewer = buildCodeViewer(specimen, next.frameworks);
    viewer.open = wasOpen;
    codeSlot.replaceChildren(viewer);
  }

  return {
    element: card,
    update,
    resetMode() {
      modeOverride = null;
    },
  };
}
