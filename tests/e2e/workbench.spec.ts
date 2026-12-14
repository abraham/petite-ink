import { expect, test } from '@playwright/test';
import { expectHostLoaded, sandboxStyles, waitForSandboxes } from './support/sandbox.ts';

const cells = (page: import('@playwright/test').Page) => page.locator('#specimen-buttons petite-sandbox');

test.describe('comparison tray', () => {
  test('adds and removes frameworks, updating the URL and the columns', async ({ page }) => {
    await page.goto('/components');
    await waitForSandboxes(page);
    await expect(cells(page)).toHaveCount(4);

    await page.getByText('Add or remove frameworks').click();
    await page.getByRole('checkbox', { name: /^Sakura/ }).check();
    await expect(page).toHaveURL(/compare=modern,pico,oat,chota,sakura/);
    await expect(cells(page)).toHaveCount(5);
    await expect(page.locator('#specimen-buttons petite-sandbox[framework="sakura"]')).toBeAttached();

    await page.getByRole('button', { name: 'Remove modern.css' }).click();
    await expect(page).toHaveURL(/compare=pico,oat,chota,sakura/);
    await expect(cells(page)).toHaveCount(4);
  });

  test('applies a preset', async ({ page }) => {
    await page.goto('/components');
    const preset = page.getByRole('button', { name: 'Pure Classless Showdown' });
    await preset.click();
    await expect(preset).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(
      /compare=modern,water,simple,sakura,mvp,newcss,holiday,awsm,marx,bahunya,tacit,almond,concrete,bedrocss,pico-classless/,
    );
    await expect(cells(page)).toHaveCount(15);
  });
});

test.describe('pages', () => {
  test('page links keep the comparison, host, and theme', async ({ page }) => {
    await page.goto('/?compare=water,pico&host=sakura');
    await expectHostLoaded(page, 'sakura');
    await expect(page.locator('#feature-matrix table')).toBeVisible();
    await expect(page.locator('petite-sandbox')).toHaveCount(0);
    await page.getByRole('button', { name: 'Remove Water.css' }).click();

    const nav = page.getByRole('navigation', { name: 'Pages' });
    await nav.getByRole('link', { name: 'Components' }).click();
    await expect(page).toHaveURL(/\/components\?compare=pico&host=sakura$/);
    await expect(nav.getByRole('link', { name: 'Components' })).toHaveAttribute('aria-current', 'page');
    await waitForSandboxes(page);
    await expect(cells(page)).toHaveCount(1);
    await expect(page.locator('#feature-matrix')).toHaveCount(0);

    await nav.getByRole('link', { name: 'Features' }).click();
    await expect(page).toHaveURL(/\/\?compare=pico&host=sakura$/);
  });
});

test.describe('host switching', () => {
  test('swaps the host stylesheet and keeps it across reloads', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('combobox', { name: 'Style this site with' }).selectOption('sakura');
    await expectHostLoaded(page, 'sakura');
    await expect(page.locator('#host-framework-css')).toHaveAttribute('href', /sakura\.raw\.css$/);
    await expect(page).toHaveURL(/host=sakura/);

    await page.reload();
    await expectHostLoaded(page, 'sakura');
  });

  test('never changes how a sandbox renders', async ({ page }) => {
    const selectors = { body: '.sandbox-body', h1: 'h1', p: 'p', code: 'code', blockquote: 'blockquote' };
    const properties = [
      'font-family',
      'font-size',
      'line-height',
      'color',
      'background-color',
      'margin-top',
      'padding-left',
      'color-scheme',
    ];
    const snapshots = [];
    for (const host of ['pico', 'sakura', 'chota']) {
      await page.goto(`/components?compare=water&host=${host}`);
      await expectHostLoaded(page, host);
      await waitForSandboxes(page);
      snapshots.push(await sandboxStyles(page, 'typography', 'water', selectors, properties));
    }
    expect(snapshots[1]).toEqual(snapshots[0]);
    expect(snapshots[2]).toEqual(snapshots[0]);
  });
});

test.describe('specimen workbench', () => {
  test('switches between strict semantic and idiomatic markup', async ({ page }) => {
    await page.goto('/components?compare=water,pico');
    await waitForSandboxes(page);
    const picoButtons = page.locator('#specimen-buttons petite-sandbox[framework="pico"]');
    await expect(picoButtons.locator('button.secondary')).toHaveCount(0);

    await page
      .getByRole('group', { name: 'Markup for all specimens' })
      .getByRole('button', { name: 'Idiomatic' })
      .click();
    await expect(page).toHaveURL(/mode=idiomatic/);
    await expect(picoButtons.locator('button.secondary')).not.toHaveCount(0);
    await expect(
      page.locator('#specimen-buttons [data-shell="cell-toolbar"]').filter({ hasText: 'Pico CSS' }),
    ).toContainText(/\+\d+ class/);
  });

  test('renders every framework in iframes sized to their content', async ({ page }) => {
    await page.goto('/components?compare=water,pico&mode=idiomatic');
    await page.getByRole('group', { name: 'Rendering' }).getByRole('button', { name: 'iframe' }).click();
    await page.getByRole('group', { name: 'Specimen color scheme' }).getByRole('button', { name: 'Dark' }).click();
    await page.locator('#specimen-typography').scrollIntoViewIfNeeded();
    await waitForSandboxes(page, '#specimen-typography');

    const frames = await page.locator('#specimen-typography petite-sandbox').evaluateAll((sandboxes) =>
      sandboxes.map((sandbox) => {
        const iframe = sandbox.shadowRoot?.querySelector('iframe');
        const doc = iframe?.contentDocument;
        return {
          framework: sandbox.getAttribute('framework'),
          height: Number.parseFloat(iframe?.style.height ?? '0'),
          contentHeight: doc?.documentElement.scrollHeight ?? 0,
          heading: doc?.querySelector('h1')?.textContent ?? '',
          theme: doc?.documentElement.dataset['theme'] ?? null,
        };
      }),
    );
    expect(frames).toHaveLength(2);
    for (const frame of frames) {
      expect(frame.heading).toContain('Typographic Scale');
      expect(frame.height).toBeGreaterThan(100);
      expect(frame.height).toBe(frame.contentHeight);
    }
    expect(frames.find((frame) => frame.framework === 'pico')?.theme).toBe('dark');
  });

  test('keeps open dialogs inside their sandbox', async ({ page }) => {
    await page.goto('/components?compare=pico,water');
    await waitForSandboxes(page);
    for (const framework of ['pico', 'water']) {
      const sandbox = page.locator(`#specimen-dialog petite-sandbox[framework="${framework}"]`);
      const sandboxBox = await sandbox.boundingBox();
      const dialogBox = await sandbox.locator('dialog').boundingBox();
      expect(sandboxBox && dialogBox).toBeTruthy();
      if (!sandboxBox || !dialogBox) continue;
      expect(dialogBox.y).toBeGreaterThanOrEqual(sandboxBox.y - 1);
      expect(dialogBox.y + dialogBox.height).toBeLessThanOrEqual(sandboxBox.y + sandboxBox.height + 1);
    }
  });
});
