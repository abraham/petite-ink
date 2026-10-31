import type { HostThemeAdapter } from '../data/frameworks.ts';

export type ForcedScheme = 'light' | 'dark';

/**
 * Applies a framework's host adapter to the document and returns a function
 * that undoes exactly what was applied.
 */
export function applyHostAdapter(
  adapter: HostThemeAdapter,
  scheme: ForcedScheme | null,
  root: HTMLElement = document.documentElement,
): () => void {
  const previousAttrs = new Map<string, string | null>();
  const addedRootClasses: string[] = [];

  const setAttr = (name: string, value: string): void => {
    if (!previousAttrs.has(name)) {
      previousAttrs.set(name, root.getAttribute(name));
    }
    root.setAttribute(name, value);
  };

  for (const [name, value] of Object.entries(adapter.htmlAttributes ?? {})) {
    setAttr(name, value);
  }

  if (scheme) {
    for (const [name, value] of Object.entries(adapter.themeHtmlAttributes?.[scheme] ?? {})) {
      setAttr(name, value);
    }
    for (const cls of adapter.themeHtmlClasses?.[scheme] ?? []) {
      if (!root.classList.contains(cls)) {
        root.classList.add(cls);
        addedRootClasses.push(cls);
      }
    }
  }

  const undoShellClasses = adapter.shellElementClasses
    ? decorateShellElements(adapter.shellElementClasses, document.body)
    : () => {};

  return () => {
    undoShellClasses();
    root.classList.remove(...addedRootClasses);
    for (const [name, previous] of previousAttrs) {
      if (previous === null) {
        root.removeAttribute(name);
      } else {
        root.setAttribute(name, previous);
      }
    }
  };
}

/** Adds framework classes to matching shell elements, including ones rendered later. */
function decorateShellElements(
  selectorClasses: Readonly<Record<string, readonly string[]>>,
  container: HTMLElement,
): () => void {
  const added = new Map<Element, string[]>();

  const decorate = (scope: Element): void => {
    for (const [selector, classes] of Object.entries(selectorClasses)) {
      const targets = [...scope.querySelectorAll(selector)];
      if (scope.matches(selector)) {
        targets.push(scope);
      }
      for (const target of targets) {
        for (const cls of classes) {
          if (target.classList.contains(cls)) continue;
          target.classList.add(cls);
          added.set(target, [...(added.get(target) ?? []), cls]);
        }
      }
    }
  };

  decorate(container);
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof Element) {
          decorate(node);
        }
      }
    }
  });
  observer.observe(container, { childList: true, subtree: true });

  return () => {
    observer.disconnect();
    for (const [target, classes] of added) {
      target.classList.remove(...classes);
    }
  };
}
