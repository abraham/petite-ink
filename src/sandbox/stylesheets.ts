import { frameworkStylesheetHref } from '../data/framework-assets.ts';

// Stops the host page's inherited font, color, and color-scheme from leaking into the sandbox,
// and paints a canvas so unstyled baselines stay legible in dark mode.
// Layered first so it loses to every framework rule, including frameworks' own @layer rules.
const ISOLATION_CSS =
  '@layer petite-isolation { :host { all: initial; display: block; background-color: Canvas; color: CanvasText; } }';

let isolationSheet: CSSStyleSheet | null = null;
const frameworkSheets = new Map<string, Promise<CSSStyleSheet>>();

function getIsolationSheet(): CSSStyleSheet {
  if (!isolationSheet) {
    isolationSheet = new CSSStyleSheet();
    isolationSheet.replaceSync(ISOLATION_CSS);
  }
  return isolationSheet;
}

async function fetchSandboxSheet(frameworkId: string): Promise<CSSStyleSheet> {
  const href = frameworkStylesheetHref(frameworkId, 'sandbox');
  const response = await fetch(href);
  if (!response.ok) {
    throw new Error(`Failed to load ${href} (${response.status})`);
  }
  return new CSSStyleSheet().replace(await response.text());
}

/** One parsed sheet per framework, shared by every sandbox that renders it. */
export async function loadSandboxSheets(frameworkId: string): Promise<CSSStyleSheet[]> {
  let sheet = frameworkSheets.get(frameworkId);
  if (!sheet) {
    sheet = fetchSandboxSheet(frameworkId);
    sheet.catch(() => frameworkSheets.delete(frameworkId));
    frameworkSheets.set(frameworkId, sheet);
  }
  return [getIsolationSheet(), await sheet];
}

export const OUTER_HOST_CSS = `${ISOLATION_CSS} iframe { display: block; width: 100%; border: 0; }`;
