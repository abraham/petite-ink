import { describe, expect, it } from 'vitest';
import { normalizeCssForSandbox, normalizeSelectorList } from '../../scripts/lib/css-normalizer.ts';

const compact = (css: string): string => css.replace(/\s+/g, ' ').trim();

describe('normalizeSelectorList', () => {
  it.each([
    [':root', ':host'],
    ['html', ':host'],
    ['body', ':host > .sandbox-body'],
    ['body > header', ':host > .sandbox-body > header'],
    ['html body p', ':host .sandbox-body p'],
    ['body::before', ':host > .sandbox-body::before'],
    [':where(:root), :where(:host)', ':host'],
    [':where(:root, :host)', ':host'],
    [':where(:root, :host, [data-theme])', ':host,:where([data-theme])'],
  ])('maps %s to %s', (input, expected) => {
    expect(normalizeSelectorList(input)).toBe(expected);
  });

  it('leaves selectors without root, body, or theme hooks untouched', () => {
    for (const selector of ['p', 'a:not(html)', 'svg:not(:root)', '.button.dark']) {
      expect(normalizeSelectorList(selector)).toBe(selector);
    }
  });

  it('lets the sandbox dark theme override a "not dark" root qualifier', () => {
    expect(normalizeSelectorList(':root:not([data-theme=dark])')).toBe(
      ':host(:not([data-theme=dark]):not([data-sandbox-theme="dark"]))',
    );
  });

  it.each([
    [
      '[data-theme=dark] input',
      ['[data-theme=dark] input', ':host([data-theme=dark]) input', ':host([data-sandbox-theme="dark"]) input'],
    ],
    ['[data-theme=light]', ['[data-theme=light]', ':host([data-theme=light])', ':host([data-sandbox-theme="light"])']],
    [':root[data-theme="light"]', [':host([data-theme="light"])', ':host([data-sandbox-theme="light"])']],
    [
      ':where([data-theme="dark"])',
      [':where([data-theme="dark"])', ':host([data-theme="dark"])', ':host([data-sandbox-theme="dark"])'],
    ],
    [
      '.holiday-css-dark nav',
      ['.holiday-css-dark nav', ':host(.holiday-css-dark) nav', ':host([data-sandbox-theme="dark"]) nav'],
    ],
    ['.-no-dark-theme p', ['.-no-dark-theme p', ':host(.-no-dark-theme) p', ':host([data-sandbox-theme="light"]) p']],
  ])('adds host and sandbox-theme variants for %s', (input, expected) => {
    expect(normalizeSelectorList(input).split(',')).toEqual(expected);
  });

  it('drops :has() qualifiers that are invalid inside :host()', () => {
    expect(normalizeSelectorList(':root:not(:has(meta[name=color-scheme])).-dark-theme')).toBe(
      ':host(.-dark-theme),:host([data-sandbox-theme="dark"])',
    );
  });
});

describe('normalizeCssForSandbox', () => {
  it('returns host defaults for an empty stylesheet', () => {
    const { sandboxCss, hoistedAtRules } = normalizeCssForSandbox('');
    expect(sandboxCss).toBe(':host { display: block; }');
    expect(hoistedAtRules).toEqual([]);
  });

  it('forces the sandbox color-scheme only when the root opts into both schemes', () => {
    const forced = ':host([data-sandbox-theme="dark"]) { color-scheme: dark; }';
    expect(compact(normalizeCssForSandbox(':root { color-scheme: light dark; }').sandboxCss)).toContain(forced);
    expect(
      compact(
        normalizeCssForSandbox(':where(:root, :host, [data-theme]) { color-scheme: var(--scheme, light dark); }')
          .sandboxCss,
      ),
    ).toContain(forced);
    expect(compact(normalizeCssForSandbox('body { color: #333; }').sandboxCss)).not.toContain(forced);
    expect(compact(normalizeCssForSandbox('.card { color-scheme: light dark; }').sandboxCss)).not.toContain(forced);
  });

  it('drops bare :host fallback rules when document html styles exist and isolates theme-only custom properties', () => {
    const css = compact(
      normalizeCssForSandbox(
        ':where([data-theme="dark"]) { --scheme: dark; } :where(html) { background-color: var(--surface); } :where(:host) { background-color: transparent; }',
      ).sandboxCss,
    );
    expect(css).toContain('@layer petite-isolation { :host { --scheme: initial; } }');
    expect(css).toContain(':host { background-color: var(--surface); }');
    expect(css).not.toContain('background-color: transparent');
  });

  it('removes @charset and @import and hoists @property and @font-face', () => {
    const { sandboxCss, hoistedAtRules } = normalizeCssForSandbox(
      '@charset "utf-8"; @import url("https://example.com/font.css"); @property --x { syntax: "<length>"; inherits: false; initial-value: 0px; } @font-face { font-family: X; src: url(x.woff2); }',
    );
    expect(sandboxCss).not.toContain('@charset');
    expect(sandboxCss).not.toContain('@import');
    expect(sandboxCss).not.toContain('@property');
    expect(sandboxCss).toContain('@font-face');
    expect(hoistedAtRules).toHaveLength(2);
    expect(hoistedAtRules[0]).toMatch(/^@property --x/);
  });

  it('clones prefers-color-scheme: dark rules for per-sandbox theme toggles, in source order', () => {
    const css = compact(
      normalizeCssForSandbox(
        '@media (prefers-color-scheme: dark) { :root[color-mode=user] { --bg: #000; } body { color: white; } }',
      ).sandboxCss,
    );
    expect(css).toContain(
      '@media (prefers-color-scheme: dark) { :host(:not([data-sandbox-theme="light"])) { --bg: #000; } :host(:not([data-sandbox-theme="light"])) > .sandbox-body { color: white; } }',
    );
    expect(css).toContain(
      ':host([data-sandbox-theme="dark"]) { --bg: #000; } :host([data-sandbox-theme="dark"]) > .sandbox-body { color: white; }',
    );
  });

  it('flattens nested rules under root selectors before rewriting them', () => {
    const css = compact(normalizeCssForSandbox('html { & * { box-sizing: border-box; } }').sandboxCss);
    expect(css).toContain(':host * { box-sizing: border-box; }');
  });

  it('leaves @keyframes selectors alone', () => {
    const css = compact(normalizeCssForSandbox('@keyframes spin { from { opacity: 0 } to { opacity: 1 } }').sandboxCss);
    expect(css).toContain('@keyframes spin { from { opacity: 0 } to { opacity: 1 } }');
  });

  it('copies body backgrounds onto the host in the low canvas layer, keeping media context', () => {
    const css = compact(
      normalizeCssForSandbox(
        'body, p { background: var(--bg) !important; color: red; } @media (prefers-color-scheme: dark) { body { background-color: #000; } } main { background: blue; }',
      ).sandboxCss,
    );
    expect(css).toContain(
      '@layer petite-canvas { :host { background: var(--bg); } @media (prefers-color-scheme: dark) { :host(:not([data-sandbox-theme="light"])) { background-color: #000; } } :host([data-sandbox-theme="dark"]) { background-color: #000; } }',
    );
    expect(css.slice(css.indexOf('@layer petite-canvas'))).not.toContain('blue');
  });

  describe('rem units', () => {
    const rewrite = (css: string): string => compact(normalizeCssForSandbox(css).sandboxCss);

    it('rewrites rem lengths to the sandbox root size', () => {
      expect(rewrite('p { padding: .5rem -1rem; margin: 1.25rem; }')).toContain(
        'p { padding: calc(.5 * var(--petite-rem)) calc(-1 * var(--petite-rem)); margin: calc(1.25 * var(--petite-rem)); }',
      );
    });

    it("uses em for the root's own font-size, which rem defines", () => {
      expect(rewrite(':root { font-size: 1.25rem; }')).toContain(':host { font-size: 1.25em; }');
    });

    it('does not touch identifiers or media query conditions', () => {
      const css = rewrite('body { margin: var(--space-2rem); } @media (min-width: 40rem) { p { color: red; } }');
      expect(css).toContain('margin: var(--space-2rem)');
      expect(css).toContain('@media (min-width: 40rem)');
    });

    it('defines the sandbox rem on the host', () => {
      expect(rewrite('p { color: red; }')).toContain('--petite-rem: 1em;');
    });
  });
});
