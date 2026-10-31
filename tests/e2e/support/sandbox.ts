import { expect, type Page } from '@playwright/test';

export type Rgba = readonly [number, number, number, number];

export interface Legibility {
  readonly text: Rgba;
  readonly background: Rgba;
}

/**
 * Waits until every sandbox inside `scope` has rendered its current markup.
 * Iframes load lazily, so scope iframe waits to specimens that are on screen.
 */
export async function waitForSandboxes(page: Page, scope = 'body'): Promise<void> {
  await page.waitForFunction((scope) => {
    const sandboxes = [...document.querySelectorAll(`${scope} petite-sandbox`)];
    return (
      sandboxes.length > 0 &&
      sandboxes.every((sandbox) => {
        const outer = sandbox.shadowRoot;
        const iframe = outer?.querySelector('iframe');
        if (iframe) return Number.parseFloat(iframe.style.height) > 0;
        return Boolean(outer?.firstElementChild?.shadowRoot?.querySelector('.sandbox-body'));
      })
    );
  }, scope);
}

export async function setSpecimenTheme(page: Page, label: 'System' | 'Light' | 'Dark'): Promise<void> {
  await page.getByRole('group', { name: 'Specimen color scheme' }).getByRole('button', { name: label }).click();
  await waitForSandboxes(page);
}

/** Computed styles for elements inside one Shadow DOM sandbox. */
export async function sandboxStyles(
  page: Page,
  specimenId: string,
  frameworkId: string,
  selectors: Readonly<Record<string, string>>,
  properties: readonly string[],
): Promise<Record<string, Record<string, string>>> {
  return page.evaluate(
    ({ specimenId, frameworkId, selectors, properties }) => {
      const host = document.querySelector(`#specimen-${specimenId} petite-sandbox[framework="${frameworkId}"]`);
      const root = host?.shadowRoot?.firstElementChild?.shadowRoot;
      if (!root) throw new Error(`No rendered ${frameworkId} sandbox in ${specimenId}`);
      const result: Record<string, Record<string, string>> = {};
      for (const [name, selector] of Object.entries(selectors)) {
        const element = root.querySelector(selector);
        if (!element) throw new Error(`No ${selector} in ${frameworkId}/${specimenId}`);
        const style = getComputedStyle(element);
        result[name] = Object.fromEntries(properties.map((p) => [p, style.getPropertyValue(p)]));
      }
      return result;
    },
    { specimenId, frameworkId, selectors, properties },
  );
}

/** Text color of the first typography paragraph and the background actually painted behind it. */
export async function paragraphLegibility(page: Page, frameworkId: string): Promise<Legibility> {
  return page.evaluate((frameworkId) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('No 2D canvas context');
    // Painting converts any CSS color syntax (rgb, color(), oklab, ...) to sRGB bytes.
    const toRgba = (color: string): [number, number, number, number] => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a / 255];
    };
    const over = (top: number[], bottom: number[]): [number, number, number, number] => {
      const alpha = top[3] ?? 1;
      return [0, 1, 2].map((i) => (top[i] ?? 0) * alpha + (bottom[i] ?? 0) * (1 - alpha)).concat(1) as [
        number,
        number,
        number,
        number,
      ];
    };

    const host = document.querySelector(`#specimen-typography petite-sandbox[framework="${frameworkId}"]`);
    const paragraph = host?.shadowRoot?.firstElementChild?.shadowRoot?.querySelector('p');
    if (!paragraph) throw new Error(`No rendered paragraph for ${frameworkId}`);

    const layers: [number, number, number, number][] = [];
    let node: Element | null = paragraph;
    while (node) {
      const layer = toRgba(getComputedStyle(node).backgroundColor);
      if (layer[3] > 0) layers.push(layer);
      if (layer[3] >= 1) break;
      node = node.parentElement ?? ((node.getRootNode() as ShadowRoot).host ?? null);
    }
    let background: [number, number, number, number] = [255, 255, 255, 1];
    for (const layer of layers.reverse()) background = over(layer, background);
    return { text: over(toRgba(getComputedStyle(paragraph).color), background), background };
  }, frameworkId);
}

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminance([r, g, b]: Rgba): number {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: Rgba, b: Rgba): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

export async function expectHostLoaded(page: Page, hostId: string): Promise<void> {
  await expect(page.locator('#host-framework-css')).toHaveAttribute('data-host-id', hostId);
}
