import { frameworkStylesheetHref } from '../data/framework-assets.ts';

// Stops the host page's inherited font, color, and color-scheme from leaking into the sandbox,
// and paints a canvas so unstyled baselines stay legible in dark mode.
// Layered first so it loses to every framework rule, including frameworks' own @layer rules.
// The explicit `font-size: medium` matters in WebKit: `all: initial` keeps the host page's
// "size came from a keyword" flag, which decides whether generic monospace shrinks to 13px.
const ISOLATION_CSS =
  '@layer petite-isolation { :host { all: initial; font-size: medium; display: block; background-color: Canvas; color: CanvasText; } }';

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

// Layout containment makes this element the containing block for position: fixed (e.g. modal
// overlays), so they cover only the sandbox; min-height lets a specimen reserve room for them.
export const OUTER_HOST_CSS = `${ISOLATION_CSS}
:host { contain: layout; }
div, iframe { display: block; min-height: inherit; }
iframe { width: 100%; border: 0; }`;
