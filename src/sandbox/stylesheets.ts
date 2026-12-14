import { frameworkStylesheetHref } from '../data/framework-assets.ts';
import { frameworkMetrics } from '../data/metrics.ts';

// Stops the host page's inherited font, color, and color-scheme from leaking into the sandbox,
// and paints a canvas so unstyled baselines stay legible in dark mode.
// Layered first so it loses to every framework rule, including frameworks' own @layer rules.
// The explicit `font-size: medium` matters in WebKit: `all: initial` keeps the host page's
// "size came from a keyword" flag, which decides whether generic monospace shrinks to 13px.
// petite-canvas holds body backgrounds copied to the host by the build (canvas propagation).
const ISOLATION_CSS = `@layer petite-isolation, petite-canvas;
@layer petite-isolation {
  :host { all: initial; font-size: medium; display: block; background-color: Canvas; color: CanvasText; }
}`;

/** Inset painted with the framework's canvas so frameworks that zero body margins don't touch the cell edge. */
export const SANDBOX_GUTTER = '12px';

// Stands in for the root element and the UA's 8px body margin.
const FRAMEWORK_HOST_CSS = `${ISOLATION_CSS}
@layer petite-isolation {
  :host { padding: ${SANDBOX_GUTTER}; }
  .sandbox-body { margin: 8px; }
}`;

let isolationSheet: CSSStyleSheet | null = null;
const frameworkSheets = new Map<string, Promise<CSSStyleSheet>>();
const linkedImports = new Set<string>();

function getIsolationSheet(): CSSStyleSheet {
  if (!isolationSheet) {
    isolationSheet = new CSSStyleSheet();
    isolationSheet.replaceSync(FRAMEWORK_HOST_CSS);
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

/**
 * Constructable sheets ignore `@import`, so link a framework's remote imports (such as web fonts)
 * into the document, where their @font-face rules also reach shadow trees.
 */
function linkExternalImports(frameworkId: string): void {
  for (const href of frameworkMetrics(frameworkId)?.external.imports ?? []) {
    if (linkedImports.has(href)) continue;
    linkedImports.add(href);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.frameworkImport = frameworkId;
    document.head.append(link);
  }
}

/** One parsed sheet per framework, shared by every sandbox that renders it. */
export async function loadSandboxSheets(frameworkId: string): Promise<CSSStyleSheet[]> {
  linkExternalImports(frameworkId);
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
// The framework host is a flow root, like <html>, so body margins stay inside its background.
export const OUTER_HOST_CSS = `${ISOLATION_CSS}
:host { contain: layout; }
div, iframe { display: block; min-height: inherit; }
div { display: flow-root; }
iframe { width: 100%; border: 0; }`;
