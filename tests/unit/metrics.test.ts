import { brotliCompressSync, constants as zlibConstants, gzipSync } from 'node:zlib';
import selectorParser from 'postcss-selector-parser';
import { describe, expect, it } from 'vitest';
import { analyzeFrameworkCss, measureAssetByteSizes, measureByteSizes } from '../../scripts/lib/metrics-analyzer.ts';
import { computeSelectorSpecificity } from '../../scripts/lib/metrics/specificity.ts';

function specificity(selector: string): readonly number[] {
  const parsed = selectorParser().astSync(selector).nodes[0];
  if (!parsed) throw new Error(`Unparseable selector ${selector}`);
  return computeSelectorSpecificity(parsed);
}

describe('measureByteSizes', () => {
  it('reports zero for an empty stylesheet', () => {
    expect(measureByteSizes('   ').sizes).toEqual({
      rawBytes: 0,
      minifiedBytes: 0,
      gzipBytes: 0,
      brotliBytes: 0,
    });
  });

  it('measures raw UTF-8 bytes and compresses the minified output', () => {
    const raw = '/* café */\nbody {\n  color: red;\n  margin: 0px;\n}\n';
    const { sizes, minifiedCss } = measureByteSizes(raw);
    const minified = Buffer.from(minifiedCss);

    expect(sizes.rawBytes).toBe(Buffer.byteLength(raw));
    expect(sizes.minifiedBytes).toBe(minified.byteLength);
    expect(sizes.minifiedBytes).toBeLessThan(sizes.rawBytes);
    expect(sizes.gzipBytes).toBe(gzipSync(minified, { level: 9 }).byteLength);
    expect(sizes.brotliBytes).toBe(
      brotliCompressSync(minified, {
        params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 11 },
      }).byteLength,
    );
  });
});

describe('computeSelectorSpecificity', () => {
  it.each([
    ['p', [0, 0, 1]],
    ['#app .card > p', [1, 1, 1]],
    ['a[href]:hover', [0, 2, 1]],
    ['p::before', [0, 0, 2]],
    [':where(#app .card) p', [0, 0, 1]],
    [':is(#app, .card) p', [1, 0, 1]],
    [':not(.a, #b)', [1, 0, 0]],
  ])('%s is %j', (selector, expected) => {
    expect(specificity(selector)).toEqual(expected);
  });
});

describe('analyzeFrameworkCss', () => {
  it('counts rules, selectors, declarations, and stylesheet anatomy', () => {
    const { metrics } = analyzeFrameworkCss(`
      :root { --gap: 1rem; --fg: #111; }
      body, main { margin: 0 !important; color: var(--fg); }
      #app .card { --gap: 2rem; }
      @media (min-width: 40rem) { .card { padding: var(--gap); } }
      @media (prefers-color-scheme: dark) { :root { --fg: #fff; } }
      @media (prefers-reduced-motion: reduce) { * { animation: none; } }
      @media print { body { color: black; } }
      @media (hover: hover) { a:hover { opacity: 0.8; } }
      @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
    `);
    expect(metrics.ast).toEqual({
      ruleCount: 8,
      selectorCount: 9,
      declarationCount: 12,
      importantCount: 1,
      vendorPrefixCount: 0,
      customPropertyCount: 2,
      uniqueClassCount: 1,
      mediaQueryCount: 5,
      mediaQueryBreakdown: {
        breakpoints: 1,
        colorScheme: 1,
        reducedMotion: 1,
        print: 1,
        other: 1,
      },
      maxSpecificity: [1, 1, 0],
      averageSpecificity: [0.11, 0.56, 0.44],
    });
  });

  it('counts vendor-prefixed properties and values, ignoring custom properties', () => {
    const { metrics } = analyzeFrameworkCss(`
      a { -webkit-appearance: none; display: -ms-flexbox; background: -moz-linear-gradient(red, blue); }
      b { --webkit-like: -webkit-thing; margin-inline: 0; }
    `);
    expect(metrics.ast.vendorPrefixCount).toBe(3);
  });

  it('lists absolute @import and url() references, skipping relative and data URLs', () => {
    const { metrics } = analyzeFrameworkCss(`
      @import url("https://fonts.example/css?family=A|B");
      @import 'local.css';
      @font-face { font-family: X; src: url(//cdn.example/x.woff2) format('woff2'), url(x.woff); }
      i { background: url('data:image/svg+xml,%3Csvg%3E'); }
    `);
    expect(metrics.external).toEqual({
      imports: ['https://fonts.example/css?family=A|B'],
      urls: ['//cdn.example/x.woff2'],
    });
  });

  it('measures raw, gzip, and brotli sizes for optional JS assets', () => {
    const js = 'export function init(){return "hello world".repeat(10);}\n';
    const sizes = measureAssetByteSizes(js);
    expect(sizes.rawBytes).toBe(Buffer.byteLength(js));
    expect(sizes.minifiedBytes).toBe(sizes.rawBytes);
    expect(sizes.gzipBytes).toBeGreaterThan(0);
    expect(sizes.brotliBytes).toBeGreaterThan(0);
    expect(measureAssetByteSizes('   ')).toEqual({
      rawBytes: 0,
      minifiedBytes: 0,
      gzipBytes: 0,
      brotliBytes: 0,
    });
  });

  it('includes detected features and dark mode in the metrics entry', () => {
    const { metrics } = analyzeFrameworkCss('@media (prefers-color-scheme: dark) { dialog { color: white; } }');
    expect(metrics.detectedDarkMode).toBe('media-query');
    expect(metrics.features.stylesDialog).toBe(true);
    expect(metrics.features.darkModeSupport).toBe(true);
  });
});
