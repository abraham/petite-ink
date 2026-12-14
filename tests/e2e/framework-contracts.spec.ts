import { expect, test } from '@playwright/test';
import { FRAMEWORKS, type FrameworkDefinition } from '../../src/data/frameworks.ts';
import {
  contrastRatio,
  expectHostLoaded,
  luminance,
  paragraphLegibility,
  sandboxStyles,
  setSpecimenTheme,
  waitForSandboxes,
} from './support/sandbox.ts';

const BASELINE_ID = 'browser-default';
const MIN_TEXT_CONTRAST = 4.5;

const flipsToDark = (fw: FrameworkDefinition): boolean => fw.darkMode !== 'none';

async function styleSignature(page: import('@playwright/test').Page, frameworkId: string) {
  return {
    typography: await sandboxStyles(
      page,
      'typography',
      frameworkId,
      { body: '.sandbox-body', h1: 'h1', code: 'code', blockquote: 'blockquote' },
      ['font-family', 'font-size', 'line-height', 'color', 'margin-top', 'padding-left'],
    ),
    buttons: await sandboxStyles(page, 'buttons', frameworkId, { button: 'button' }, [
      'background-color',
      'border-radius',
      'padding-top',
      'color',
    ]),
    forms: await sandboxStyles(page, 'forms', frameworkId, { input: 'input[type="text"]' }, [
      'border-top-color',
      'border-radius',
      'padding-left',
      'width',
    ]),
  };
}

test.describe('framework contracts in Shadow DOM sandboxes', () => {
  for (const fw of FRAMEWORKS) {
    test(`${fw.name} renders, stays legible, and handles dark mode`, async ({ page }) => {
      const compare = fw.id === BASELINE_ID ? BASELINE_ID : `${BASELINE_ID},${fw.id}`;
      await page.goto(`/components?compare=${compare}`);
      await waitForSandboxes(page);

      if (fw.id !== BASELINE_ID) {
        expect(await styleSignature(page, fw.id), 'differs from the unstyled baseline').not.toEqual(
          await styleSignature(page, BASELINE_ID),
        );
      }

      await setSpecimenTheme(page, 'Light');
      const light = await paragraphLegibility(page, fw.id);
      expect(contrastRatio(light.text, light.background), 'light text contrast').toBeGreaterThanOrEqual(
        MIN_TEXT_CONTRAST,
      );

      await setSpecimenTheme(page, 'Dark');
      const dark = await paragraphLegibility(page, fw.id);
      expect(contrastRatio(dark.text, dark.background), 'dark text contrast').toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);

      if (flipsToDark(fw)) {
        expect(luminance(dark.background), 'dark background is darker').toBeLessThan(luminance(light.background));
        expect(luminance(dark.text), 'dark text is lighter').toBeGreaterThan(luminance(light.text));
      } else {
        expect(dark.background, 'no dark theme, so the background stays the same').toEqual(light.background);
      }
    });
  }
});

test.describe('framework as the site host', () => {
  for (const fw of FRAMEWORKS) {
    test(`${fw.name} keeps the workbench wide and the header usable`, async ({ page }) => {
      await page.goto(`/?host=${fw.id}`);
      await expectHostLoaded(page, fw.id);

      const viewportWidth = page.viewportSize()?.width ?? 0;
      const mainWidth = await page.locator('#app').evaluate((main) => main.getBoundingClientRect().width);
      expect(mainWidth).toBeGreaterThanOrEqual(0.85 * viewportWidth);

      const hostSelect = page.getByRole('combobox', { name: 'Style this site with' });
      await expect(hostSelect).toBeVisible();
      await expect(hostSelect).toBeEnabled();
      const selectLayout = await hostSelect.evaluate((el) => {
        const style = getComputedStyle(el);
        return { appearance: style.appearance, display: style.display };
      });
      if (selectLayout.appearance === 'base-select') {
        expect(selectLayout.display).toMatch(/flex$/);
      }

      const widthSwitch = page.getByRole('switch', { name: 'Native framework width' });
      const switchBox = await widthSwitch.boundingBox();
      expect(switchBox?.width ?? 0).toBeGreaterThanOrEqual(12);

      const dark = page.getByRole('group', { name: 'Color scheme', exact: true }).getByRole('button', { name: 'Dark' });
      await dark.click();
      await expect(dark).toHaveAttribute('aria-pressed', 'true');
    });
  }
});
