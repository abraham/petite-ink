import { FRAMEWORKS, FRAMEWORK_MAP, type FrameworkDefinition } from '../data/frameworks.ts';
import {
  COLOR_SCHEME_PREFERENCES,
  canForceScheme,
  unsupportedSchemeMessage,
  type ColorSchemePreference,
} from '../host/color-scheme.ts';
import { applyHostAdapter } from '../host/host-adapter.ts';
import { swapStylesheet } from '../host/stylesheet-swap.ts';

export interface HostThemeState {
  readonly hostId: string;
  readonly scheme: ColorSchemePreference;
  readonly nativeWidth: boolean;
}

export interface HostThemeSwitcherOptions {
  readonly initial: HostThemeState;
  readonly onChange?: (state: HostThemeState) => void;
}

export interface HostThemeSwitcher {
  readonly getState: () => HostThemeState;
  readonly update: (patch: Partial<HostThemeState>) => Promise<void>;
}

const HOST_LINK_ID = 'host-framework-css';

const SCHEME_LABELS: Readonly<Record<ColorSchemePreference, string>> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

function stylesheetHref(frameworkId: string): string {
  return `${import.meta.env.BASE_URL}frameworks/${encodeURIComponent(frameworkId)}.raw.css`;
}

function buildHostSelect(): HTMLSelectElement {
  const select = document.createElement('select');
  select.name = 'host-framework';
  const groups = new Map<string, HTMLOptGroupElement>();
  for (const fw of FRAMEWORKS) {
    let group = groups.get(fw.paradigmLabel);
    if (!group) {
      group = document.createElement('optgroup');
      group.label = fw.paradigmLabel;
      groups.set(fw.paradigmLabel, group);
      select.append(group);
    }
    group.append(new Option(fw.name, fw.id));
  }
  return select;
}

function labeled(text: string, control: HTMLElement, controlFirst = false): HTMLLabelElement {
  const label = document.createElement('label');
  label.dataset.shell = 'control-field';
  label.append(...(controlFirst ? [control, text] : [text, control]));
  return label;
}

export function mountHostThemeSwitcher(
  mount: HTMLElement,
  options: HostThemeSwitcherOptions,
): HostThemeSwitcher {
  const initialLink = document.getElementById(HOST_LINK_ID);
  if (!(initialLink instanceof HTMLLinkElement)) {
    throw new Error(`Missing <link id="${HOST_LINK_ID}"> in the document head.`);
  }
  let activeLink = initialLink;
  // State reflects the stylesheet actually loaded; the requested host is applied below.
  let state: HostThemeState = {
    ...options.initial,
    hostId: activeLink.dataset.hostId ?? options.initial.hostId,
  };
  let pending: AbortController | null = null;
  let undoAdapter = (): void => {};

  const hostSelect = buildHostSelect();
  hostSelect.value = options.initial.hostId;

  const schemeGroup = document.createElement('div');
  schemeGroup.role = 'group';
  schemeGroup.ariaLabel = 'Color scheme';
  schemeGroup.dataset.shell = 'segmented-group';
  const schemeButtons = COLOR_SCHEME_PREFERENCES.map((scheme) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = SCHEME_LABELS[scheme];
    button.addEventListener('click', () => void update({ scheme }));
    schemeGroup.append(button);
    return { scheme, button };
  });

  const widthToggle = document.createElement('input');
  widthToggle.type = 'checkbox';
  widthToggle.role = 'switch';
  widthToggle.addEventListener('change', () => void update({ nativeWidth: widthToggle.checked }));

  const status = document.createElement('small');
  status.role = 'status';
  status.dataset.shell = 'host-status';

  mount.replaceChildren(
    labeled('Style this site with', hostSelect),
    schemeGroup,
    labeled('Native framework width', widthToggle, true),
    status,
  );

  hostSelect.addEventListener('change', () => void update({ hostId: hostSelect.value }));

  function framework(id: string): FrameworkDefinition {
    const fw = FRAMEWORK_MAP.get(id);
    if (!fw) {
      throw new Error(`Unknown framework "${id}".`);
    }
    return fw;
  }

  function applyPresentation(): void {
    const fw = framework(state.hostId);
    const forced = state.scheme === 'system' ? null : state.scheme;
    const supported = forced === null || canForceScheme(fw, forced);

    undoAdapter();
    undoAdapter = applyHostAdapter(fw.hostAdapter, supported ? forced : null);
    document.documentElement.style.colorScheme = supported && forced ? forced : '';
    document.body.dataset.workbenchWide = String(!state.nativeWidth);

    hostSelect.value = state.hostId;
    widthToggle.checked = state.nativeWidth;
    for (const { scheme, button } of schemeButtons) {
      button.ariaPressed = String(scheme === state.scheme);
    }
    status.textContent = supported || !forced ? '' : unsupportedSchemeMessage(fw, forced);
  }

  async function loadHost(hostId: string): Promise<boolean> {
    pending?.abort();
    if (hostId === state.hostId) {
      pending = null;
      return true;
    }
    const fw = framework(hostId);
    const controller = new AbortController();
    pending = controller;
    status.textContent = `Loading ${fw.name}…`;
    try {
      activeLink = await swapStylesheet(activeLink, stylesheetHref(hostId), controller.signal);
    } catch {
      if (!controller.signal.aborted) {
        pending = null;
        hostSelect.value = state.hostId;
        status.textContent = `Couldn't load ${fw.name}.`;
      }
      return false;
    }
    pending = null;
    activeLink.dataset.hostId = hostId;
    state = { ...state, hostId };
    return true;
  }

  async function update(patch: Partial<HostThemeState>): Promise<void> {
    const { hostId, ...rest } = patch;
    state = { ...state, ...rest };
    if (hostId !== undefined && !(await loadHost(hostId))) {
      return;
    }
    applyPresentation();
    options.onChange?.(state);
  }

  applyPresentation();
  if (options.initial.hostId !== state.hostId) {
    void update({ hostId: options.initial.hostId });
  }

  return {
    getState: () => state,
    update,
  };
}
