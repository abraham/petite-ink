import postcss, { type AtRule, type Declaration, type Root, type Rule } from 'postcss';
import selectorParser from 'postcss-selector-parser';
import type { DarkModeStrategy } from '../../src/data/frameworks.ts';
import {
  detectFrameworkFeatures,
  type ExtractedSelectorCatalog,
  type FrameworkFeatureMatrix,
} from './feature-detector.ts';
import { measureAssetByteSizes, measureByteSizes, type ByteMetrics } from './metrics/byte-sizes.ts';
import { compareSpecificity, computeSelectorSpecificity, type SpecificityTuple } from './metrics/specificity.ts';

export { measureAssetByteSizes, measureByteSizes, type ByteMetrics, type SpecificityTuple };

export interface MediaQueryBreakdown {
  readonly breakpoints: number;
  readonly colorScheme: number;
  readonly reducedMotion: number;
  readonly print: number;
  readonly other: number;
}

export interface AstMetrics {
  readonly ruleCount: number;
  readonly selectorCount: number;
  readonly declarationCount: number;
  readonly importantCount: number;
  readonly vendorPrefixCount: number;
  readonly customPropertyCount: number;
  readonly uniqueClassCount: number;
  readonly mediaQueryCount: number;
  readonly mediaQueryBreakdown: MediaQueryBreakdown;
  readonly maxSpecificity: SpecificityTuple;
  readonly averageSpecificity: SpecificityTuple;
}

export interface ExternalResources {
  /** Absolute `@import` URLs, which constructable Shadow DOM stylesheets ignore. */
  readonly imports: readonly string[];
  /** Other absolute `url()` references, such as fonts and images. */
  readonly urls: readonly string[];
}

export interface FrameworkMetricsEntry {
  readonly id: string;
  readonly version: string;
  /** Publish date (YYYY-MM-DD) of the installed version. */
  readonly released?: string;
  readonly license: string;
  readonly sizes: ByteMetrics;
  readonly jsSizes?: ByteMetrics;
  readonly ast: AstMetrics;
  readonly external: ExternalResources;
  readonly detectedDarkMode: DarkModeStrategy;
  readonly features: FrameworkFeatureMatrix;
}

export interface AnalyzeFrameworkCssResult {
  readonly metrics: Omit<FrameworkMetricsEntry, 'id' | 'version' | 'released' | 'license'>;
  readonly catalog: ExtractedSelectorCatalog;
  readonly minifiedCss: string;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

const VENDOR_PREFIX = /^-(?:webkit|moz|ms|o)-/i;
const VENDOR_PREFIXED_VALUE = /(?:^|[\s,(])-(?:webkit|moz|ms|o)-/i;
const ABSOLUTE_URL = /^(?:https?:)?\/\//i;

function isVendorPrefixed(decl: Declaration): boolean {
  return !decl.prop.startsWith('--') && (VENDOR_PREFIX.test(decl.prop) || VENDOR_PREFIXED_VALUE.test(decl.value));
}

function urlsIn(value: string): string[] {
  return [...value.matchAll(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi)].map((m) => m[2]!.trim());
}

function importUrl(params: string): string | undefined {
  return /^\s*(?:url\(\s*)?(["']?)([^"')\s]+)\1/i.exec(params)?.[2];
}

function classifyMediaQuery(params: string): keyof MediaQueryBreakdown {
  if (/prefers-color-scheme/i.test(params)) return 'colorScheme';
  if (/prefers-reduced-motion/i.test(params)) return 'reducedMotion';
  if (/\bprint\b/i.test(params)) return 'print';
  if (/(?:min-|max-)?(?:width|height|inline-size|block-size)/i.test(params)) return 'breakpoints';
  return 'other';
}

export function analyzeFrameworkCss(rawCss: string, frameworkId = 'framework'): AnalyzeFrameworkCssResult {
  const { sizes, minifiedCss } = measureByteSizes(rawCss, `${frameworkId}.css`);
  const catalog = detectFrameworkFeatures(rawCss);

  if (!rawCss.trim()) {
    return {
      metrics: {
        sizes,
        ast: {
          ruleCount: 0,
          selectorCount: 0,
          declarationCount: 0,
          importantCount: 0,
          vendorPrefixCount: 0,
          customPropertyCount: 0,
          uniqueClassCount: 0,
          mediaQueryCount: 0,
          mediaQueryBreakdown: {
            breakpoints: 0,
            colorScheme: 0,
            reducedMotion: 0,
            print: 0,
            other: 0,
          },
          maxSpecificity: [0, 0, 0],
          averageSpecificity: [0, 0, 0],
        },
        external: { imports: [], urls: [] },
        detectedDarkMode: catalog.detectedDarkMode,
        features: catalog.features,
      },
      catalog,
      minifiedCss,
    };
  }

  const root: Root = postcss.parse(rawCss);
  let ruleCount = 0;
  let selectorCount = 0;
  let parsedSelectorCount = 0;
  let declarationCount = 0;
  let importantCount = 0;
  let vendorPrefixCount = 0;
  const externalImports = new Set<string>();
  const externalUrls = new Set<string>();
  let mediaQueryCount = 0;
  const mediaQueryBreakdown = {
    breakpoints: 0,
    colorScheme: 0,
    reducedMotion: 0,
    print: 0,
    other: 0,
  };
  const customProperties = new Set<string>();
  let maxSpecificity: SpecificityTuple = [0, 0, 0];
  let totalIds = 0;
  let totalClasses = 0;
  let totalTags = 0;

  root.walkAtRules('media', (atRule: AtRule) => {
    mediaQueryCount++;
    mediaQueryBreakdown[classifyMediaQuery(atRule.params)]++;
  });

  root.walkAtRules('import', (atRule: AtRule) => {
    const url = importUrl(atRule.params);
    if (url && ABSOLUTE_URL.test(url)) externalImports.add(url);
  });

  root.walkRules((rule: Rule) => {
    const parentAtRule = rule.parent?.type === 'atrule' ? (rule.parent as AtRule).name.toLowerCase() : '';
    if (parentAtRule === 'keyframes' || parentAtRule.endsWith('keyframes')) {
      return;
    }

    ruleCount++;
    const sanitized = rule.selector.replace(/&/g, ':scope');
    try {
      selectorParser((selRoot) => {
        for (const sel of selRoot.nodes) {
          selectorCount++;
          parsedSelectorCount++;
          const spec = computeSelectorSpecificity(sel);
          totalIds += spec[0];
          totalClasses += spec[1];
          totalTags += spec[2];
          if (compareSpecificity(spec, maxSpecificity) > 0) {
            maxSpecificity = spec;
          }
        }
      }).processSync(sanitized);
    } catch {
      selectorCount += rule.selectors.length;
    }
  });

  const averageSpecificity: SpecificityTuple =
    parsedSelectorCount > 0
      ? [
          round2(totalIds / parsedSelectorCount),
          round2(totalClasses / parsedSelectorCount),
          round2(totalTags / parsedSelectorCount),
        ]
      : [0, 0, 0];

  root.walkDecls((decl: Declaration) => {
    declarationCount++;
    if (decl.important) {
      importantCount++;
    }
    if (isVendorPrefixed(decl)) {
      vendorPrefixCount++;
    }
    if (decl.prop.startsWith('--')) {
      customProperties.add(decl.prop);
    }
    for (const url of urlsIn(decl.value)) {
      if (ABSOLUTE_URL.test(url)) externalUrls.add(url);
    }
  });

  return {
    metrics: {
      sizes,
      ast: {
        ruleCount,
        selectorCount,
        declarationCount,
        importantCount,
        vendorPrefixCount,
        customPropertyCount: customProperties.size,
        uniqueClassCount: catalog.classNames.length,
        mediaQueryCount,
        mediaQueryBreakdown,
        maxSpecificity,
        averageSpecificity,
      },
      external: { imports: [...externalImports], urls: [...externalUrls] },
      detectedDarkMode: catalog.detectedDarkMode,
      features: catalog.features,
    },
    catalog,
    minifiedCss,
  };
}
