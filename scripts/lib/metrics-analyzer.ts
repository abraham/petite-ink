import postcss, { type AtRule, type Declaration, type Root, type Rule } from 'postcss';
import selectorParser from 'postcss-selector-parser';
import type { DarkModeStrategy } from '../../src/data/frameworks.ts';
import {
  detectFrameworkFeatures,
  type ExtractedSelectorCatalog,
  type FrameworkFeatureMatrix,
} from './feature-detector.ts';
import { measureByteSizes, type ByteMetrics } from './metrics/byte-sizes.ts';
import {
  compareSpecificity,
  computeSelectorSpecificity,
  type SpecificityTuple,
} from './metrics/specificity.ts';

export { measureByteSizes, type ByteMetrics, type SpecificityTuple };

export interface AstMetrics {
  readonly ruleCount: number;
  readonly selectorCount: number;
  readonly declarationCount: number;
  readonly importantCount: number;
  readonly customPropertyCount: number;
  readonly uniqueClassCount: number;
  readonly mediaQueryCount: number;
  readonly maxSpecificity: SpecificityTuple;
}

export interface FrameworkMetricsEntry {
  readonly id: string;
  readonly version: string;
  readonly license: string;
  readonly sizes: ByteMetrics;
  readonly ast: AstMetrics;
  readonly detectedDarkMode: DarkModeStrategy;
  readonly features: FrameworkFeatureMatrix;
}

export interface AnalyzeFrameworkCssResult {
  readonly metrics: Omit<FrameworkMetricsEntry, 'id' | 'version' | 'license'>;
  readonly catalog: ExtractedSelectorCatalog;
  readonly minifiedCss: string;
}

export function analyzeFrameworkCss(
  rawCss: string,
  frameworkId = 'framework',
): AnalyzeFrameworkCssResult {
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
          customPropertyCount: 0,
          uniqueClassCount: 0,
          mediaQueryCount: 0,
          maxSpecificity: [0, 0, 0],
        },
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
  let declarationCount = 0;
  let importantCount = 0;
  let mediaQueryCount = 0;
  const customProperties = new Set<string>();
  let maxSpecificity: SpecificityTuple = [0, 0, 0];

  root.walkAtRules('media', (_atRule: AtRule) => {
    mediaQueryCount++;
  });

  root.walkRules((rule: Rule) => {
    const parentAtRule =
      rule.parent?.type === 'atrule' ? (rule.parent as AtRule).name.toLowerCase() : '';
    if (parentAtRule === 'keyframes' || parentAtRule.endsWith('keyframes')) {
      return;
    }

    ruleCount++;
    const sanitized = rule.selector.replace(/&/g, ':scope');
    try {
      selectorParser((selRoot) => {
        for (const sel of selRoot.nodes) {
          selectorCount++;
          const spec = computeSelectorSpecificity(sel);
          if (compareSpecificity(spec, maxSpecificity) > 0) {
            maxSpecificity = spec;
          }
        }
      }).processSync(sanitized);
    } catch {
      selectorCount += rule.selectors.length;
    }
  });

  root.walkDecls((decl: Declaration) => {
    declarationCount++;
    if (decl.important) {
      importantCount++;
    }
    if (decl.prop.startsWith('--')) {
      customProperties.add(decl.prop);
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
        customPropertyCount: customProperties.size,
        uniqueClassCount: catalog.classNames.length,
        mediaQueryCount,
        maxSpecificity,
      },
      detectedDarkMode: catalog.detectedDarkMode,
      features: catalog.features,
    },
    catalog,
    minifiedCss,
  };
}
