import { FRAMEWORK_MAP, type FrameworkDefinition } from '../data/frameworks.ts';
import type { ForcedScheme } from '../host/host-adapter.ts';
import { buildSandboxSrcdoc } from './iframe-document.ts';
import { loadSandboxSheets, OUTER_HOST_CSS } from './stylesheets.ts';

export type SandboxRender = 'shadow' | 'iframe';

let outerHostSheet: CSSStyleSheet | null = null;

function getOuterHostSheet(): CSSStyleSheet {
  if (!outerHostSheet) {
    outerHostSheet = new CSSStyleSheet();
    outerHostSheet.replaceSync(OUTER_HOST_CSS);
  }
  return outerHostSheet;
}

function statusMessage(text: string): HTMLParagraphElement {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

/**
 * Renders `html` styled by one framework, isolated from the page and other sandboxes.
 * Attributes: `framework`, `render` ("shadow" | "iframe"), `data-sandbox-theme` ("light" | "dark").
 */
export class PetiteSandbox extends HTMLElement {
  static readonly observedAttributes = ['framework', 'render', 'data-sandbox-theme'];

  #html = '';
  #renderToken = 0;
  #renderQueued = false;
  #observers: ResizeObserver[] = [];
  #frameworkHost: HTMLDivElement | null = null;
  #frameworkShadow: ShadowRoot | null = null;

  get html(): string {
    return this.#html;
  }

  set html(value: string) {
    this.#html = value;
    this.#scheduleRender();
  }

  connectedCallback(): void {
    this.#scheduleRender();
  }

  disconnectedCallback(): void {
    this.#stopObserving();
  }

  attributeChangedCallback(): void {
    this.#scheduleRender();
  }

  #scheduleRender(): void {
    if (this.#renderQueued || !this.isConnected) return;
    this.#renderQueued = true;
    queueMicrotask(() => {
      this.#renderQueued = false;
      if (this.isConnected) void this.#render();
    });
  }

  #theme(): ForcedScheme | null {
    const theme = this.dataset.sandboxTheme;
    return theme === 'light' || theme === 'dark' ? theme : null;
  }

  #root(): ShadowRoot {
    if (this.shadowRoot) return this.shadowRoot;
    const root = this.attachShadow({ mode: 'open' });
    root.adoptedStyleSheets = [getOuterHostSheet()];
    return root;
  }

  /**
   * Frameworks style a nested host rather than this element, so their root font-size
   * percentages resolve against `medium` (this element's initial size) instead of the page.
   */
  #frameworkRoot(outer: ShadowRoot): { host: HTMLDivElement; root: ShadowRoot } {
    if (!this.#frameworkHost || !this.#frameworkShadow) {
      const host = document.createElement('div');
      const root = host.attachShadow({ mode: 'open' });
      // Specimen links and forms must not navigate or submit the comparison page.
      root.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('a[href]')) {
          event.preventDefault();
        }
      });
      root.addEventListener('submit', (event) => event.preventDefault());
      this.#frameworkHost = host;
      this.#frameworkShadow = root;
    }
    if (this.#frameworkHost.parentNode !== outer) {
      outer.replaceChildren(this.#frameworkHost);
    }
    return { host: this.#frameworkHost, root: this.#frameworkShadow };
  }

  async #render(): Promise<void> {
    const token = ++this.#renderToken;
    this.#stopObserving();
    const outer = this.#root();
    const fw = FRAMEWORK_MAP.get(this.getAttribute('framework') ?? '');
    if (!fw) {
      outer.replaceChildren(statusMessage('Unknown framework.'));
      return;
    }
    if (this.getAttribute('render') === 'iframe') {
      this.#renderIframe(outer, fw);
      return;
    }

    let sheets: CSSStyleSheet[];
    try {
      sheets = await loadSandboxSheets(fw.id);
    } catch {
      if (token === this.#renderToken) {
        outer.replaceChildren(statusMessage(`Couldn't load ${fw.name}.`));
      }
      return;
    }
    if (token !== this.#renderToken) return;

    const { host, root } = this.#frameworkRoot(outer);
    const theme = this.#theme();
    if (theme) {
      host.dataset.sandboxTheme = theme;
    } else {
      delete host.dataset.sandboxTheme;
    }
    const body = document.createElement('div');
    body.className = 'sandbox-body';
    body.innerHTML = this.#html;
    root.adoptedStyleSheets = sheets;
    root.replaceChildren(body);
  }

  #renderIframe(outer: ShadowRoot, fw: FrameworkDefinition): void {
    const theme = this.#theme();
    const iframe = document.createElement('iframe');
    iframe.title = `${fw.name} preview`;
    // Same-origin access lets us size the frame; no allow-scripts keeps specimen markup inert.
    iframe.setAttribute('sandbox', 'allow-same-origin');
    iframe.loading = 'lazy';
    // An iframe document's prefers-color-scheme follows the iframe element's color-scheme.
    iframe.style.colorScheme = theme ?? '';
    iframe.srcdoc = buildSandboxSrcdoc(fw, this.#html, theme);
    iframe.addEventListener('load', () => this.#fitIframeHeight(iframe));

    outer.replaceChildren(iframe);
  }

  #fitIframeHeight(iframe: HTMLIFrameElement): void {
    const doc = iframe.contentDocument;
    const frameWindow = iframe.contentWindow as (Window & typeof globalThis) | null;
    if (!doc?.body || !frameWindow) return;
    let lastWidth = -1;
    const measure = (): void => {
      // Collapse first so viewport-relative heights (100vh, height: 100%) can't feed back.
      iframe.style.height = '0px';
      iframe.style.height = `${doc.documentElement.scrollHeight}px`;
    };
    this.#stopObserving();
    // Observers only report sizes for their own document: one inside the frame for content
    // changes (e.g. an opened <details>), one here for width changes from the cell or slider.
    const contentObserver = new frameWindow.ResizeObserver(measure);
    contentObserver.observe(doc.body.firstElementChild ?? doc.body);
    const hostObserver = new ResizeObserver(() => {
      if (this.clientWidth !== lastWidth) {
        lastWidth = this.clientWidth;
        measure();
      }
    });
    hostObserver.observe(this);
    this.#observers = [contentObserver, hostObserver];
    measure();
  }

  #stopObserving(): void {
    for (const observer of this.#observers) {
      observer.disconnect();
    }
    this.#observers = [];
  }
}

if (!customElements.get('petite-sandbox')) {
  customElements.define('petite-sandbox', PetiteSandbox);
}
