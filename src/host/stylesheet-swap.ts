/**
 * Loads `href` into a new <link> placed after `current`, and removes `current`
 * only once the new sheet has loaded, so the page is never unstyled.
 */
export function swapStylesheet(
  current: HTMLLinkElement,
  href: string,
  signal: AbortSignal,
): Promise<HTMLLinkElement> {
  return new Promise((resolve, reject) => {
    const next = document.createElement('link');
    next.rel = 'stylesheet';
    next.href = href;
    let settled = false;

    const settle = (fn: () => void): void => {
      if (settled) return;
      settled = true;
      fn();
    };

    next.addEventListener(
      'load',
      () =>
        settle(() => {
          next.id = current.id;
          current.remove();
          resolve(next);
        }),
      { once: true },
    );
    next.addEventListener(
      'error',
      () =>
        settle(() => {
          next.remove();
          reject(new Error(`Failed to load stylesheet ${href}`));
        }),
      { once: true },
    );
    signal.addEventListener(
      'abort',
      () =>
        settle(() => {
          next.remove();
          reject(signal.reason);
        }),
      { once: true },
    );

    current.after(next);
  });
}
