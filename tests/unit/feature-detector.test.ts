import { describe, expect, it } from 'vitest';
import { detectFrameworkFeatures } from '../../scripts/lib/feature-detector.ts';

describe('detectFrameworkFeatures', () => {
  describe('dark mode strategy', () => {
    it.each([
      ['no dark rules', 'body { color: #111; }', 'none'],
      [
        'attribute-only theme toggle',
        ':root { color-scheme: dark; } :root[data-theme="light"] { color-scheme: light; }',
        'attribute',
      ],
      ['class-only root dark toggle', 'html { --bg: #fff; } html.dark { --bg: #222; }', 'class'],
      ['native color-scheme: light dark', 'html { color-scheme: light dark; }', 'color-scheme'],
      ['prefers-color-scheme only', '@media (prefers-color-scheme: dark) { :root { --bg: #000; } }', 'media-query'],
      [
        'media query plus [data-theme]',
        '[data-theme=dark] { --bg: #000; } @media (prefers-color-scheme: dark) { :root:not([data-theme]) { --bg: #000; } }',
        'media-and-attribute',
      ],
      [
        'media query plus opt-in attribute',
        '@media (prefers-color-scheme: dark) { :root[color-mode="user"] { --bg: #000; } }',
        'media-and-attribute',
      ],
      [
        'media query plus theme classes',
        '.holiday-css-dark { --bg: #000; } @media (prefers-color-scheme: dark) { :root { --bg: #000; } }',
        'media-and-class',
      ],
      ['light-dark()', ':root { color-scheme: light dark; --bg: light-dark(#fff, #000); }', 'light-dark-fn'],
    ])('detects %s', (_label, css, expected) => {
      expect(detectFrameworkFeatures(css).detectedDarkMode).toBe(expected);
    });
  });

  it('reports no features and no tokens for an empty stylesheet', () => {
    const catalog = detectFrameworkFeatures('');
    expect(catalog.detectedDarkMode).toBe('none');
    expect(Object.values(catalog.features).every((value) => value === false)).toBe(true);
    expect(catalog.classNames).toEqual([]);
  });

  it('detects styled native elements and states', () => {
    const { features } = detectFrameworkFeatures(`
      dialog { padding: 1rem; }
      [popover] { border: 1px solid; }
      summary { cursor: pointer; }
      progress, meter { width: 100%; }
      td { padding: 0; }
      legend { font-weight: bold; }
      kbd { font-family: monospace; }
      blockquote { margin: 0; }
      [role="button"] { cursor: pointer; }
      [aria-busy="true"] { cursor: progress; }
      a:focus-visible { outline: 2px solid; }
      input:user-invalid { border-color: red; }
      [dir="rtl"] ul { padding-right: 1rem; }
      @media (prefers-reduced-motion: reduce) { * { animation: none; } }
    `);
    expect(features).toMatchObject({
      stylesDialog: true,
      stylesPopover: true,
      stylesDetailsSummary: true,
      stylesProgress: true,
      stylesMeter: true,
      stylesTable: true,
      stylesFieldset: true,
      stylesKbdMark: true,
      stylesBlockquote: true,
      stylesRoleButton: true,
      stylesAriaBusy: true,
      stylesFocusVisible: true,
      stylesFormValidation: true,
      rtlSupport: true,
      prefersReducedMotion: true,
    });
  });

  it('detects tooltip hooks and switch toggles', () => {
    expect(detectFrameworkFeatures('[data-tooltip]::after { content: attr(data-tooltip); }').features).toMatchObject({
      stylesTooltip: true,
      stylesRoleSwitch: false,
    });
    expect(
      detectFrameworkFeatures('.ot-tooltip { position: fixed; } [switch] { appearance: none; }').features,
    ).toMatchObject({
      stylesTooltip: true,
      stylesRoleSwitch: true,
    });
    expect(detectFrameworkFeatures('.tooltips-list, [role="switch"] { color: red; }').features).toMatchObject({
      stylesTooltip: false,
      stylesRoleSwitch: true,
    });
  });

  it('detects modern CSS features', () => {
    const { features } = detectFrameworkFeatures(`
      @layer base { :root { --gap: 1rem; } }
      h1 { font-size: clamp(2rem, 4vw, 3rem); }
      body { font-family: system-ui, sans-serif; }
      .card { & > header { margin: 0; } }
    `);
    expect(features).toMatchObject({
      cssLayers: true,
      cssCustomProperties: true,
      fluidTypography: true,
      systemFontStack: true,
      cssNesting: true,
    });
  });

  it('collects class, attribute, and tag tokens, normalizing quoted values', () => {
    const catalog = detectFrameworkFeatures(
      '.button.primary, [data-variant="danger"], [role=switch] { color: red; } table { border: 0; }',
    );
    expect(catalog.classNames).toEqual(['button', 'primary']);
    expect(catalog.attributeTokens).toEqual(
      expect.arrayContaining(['data-variant', 'data-variant=danger', 'role', 'role=switch']),
    );
    expect(catalog.styledTags).toContain('table');
  });

  it('ignores selectors inside @keyframes and empty rules', () => {
    const catalog = detectFrameworkFeatures('@keyframes pulse { from { opacity: 0; } } dialog {}');
    expect(catalog.styledTags).not.toContain('from');
    expect(catalog.features.stylesDialog).toBe(false);
  });
});
