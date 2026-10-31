import type { DarkModeStrategy, FrameworkDefinition } from '../data/frameworks.ts';
import type { FrameworkMetricsEntry } from '../data/metrics.ts';

type FeatureKey = keyof FrameworkMetricsEntry['features'];

export interface MatrixRow {
  readonly label: string;
  readonly value: (fw: FrameworkDefinition, metrics: FrameworkMetricsEntry | undefined) => string;
}

export interface MatrixGroup {
  readonly label: string;
  readonly rows: readonly MatrixRow[];
}

const DARK_MODE_LABELS: Readonly<Record<DarkModeStrategy, string>> = {
  none: 'None',
  'media-query': 'prefers-color-scheme',
  'media-and-attribute': 'prefers-color-scheme + attribute',
  'media-and-class': 'prefers-color-scheme + class',
  'light-dark-fn': 'light-dark()',
};

const count = (pick: (m: FrameworkMetricsEntry) => number) => (
  _fw: FrameworkDefinition,
  m: FrameworkMetricsEntry | undefined,
): string => (m ? pick(m).toLocaleString() : '—');

const feature = (label: string, key: FeatureKey): MatrixRow => ({
  label,
  value: (_fw, m) => (m ? (m.features[key] ? 'Yes' : 'No') : '—'),
});

export const MATRIX_GROUPS: readonly MatrixGroup[] = [
  {
    label: 'Approach',
    rows: [
      { label: 'Paradigm', value: (fw) => fw.paradigmLabel },
      { label: 'Selector strategy', value: (fw) => fw.selectorStrategy },
      { label: 'Layout', value: (fw) => fw.layoutSummary },
      { label: 'Dark mode', value: (fw) => fw.darkModeSummary },
      { label: 'Optional JavaScript', value: (fw) => fw.optionalJsNote },
    ],
  },
  {
    label: 'Package',
    rows: [
      { label: 'Version', value: (_fw, m) => m?.version ?? '—' },
      { label: 'License', value: (_fw, m) => m?.license ?? '—' },
    ],
  },
  {
    label: 'Stylesheet anatomy',
    rows: [
      { label: 'Rules', value: count((m) => m.ast.ruleCount) },
      { label: 'Selectors', value: count((m) => m.ast.selectorCount) },
      { label: 'Declarations', value: count((m) => m.ast.declarationCount) },
      { label: 'Custom properties', value: count((m) => m.ast.customPropertyCount) },
      { label: 'Unique classes', value: count((m) => m.ast.uniqueClassCount) },
      { label: '@media queries', value: count((m) => m.ast.mediaQueryCount) },
      { label: '!important', value: count((m) => m.ast.importantCount) },
      {
        label: 'Max specificity',
        value: (_fw, m) => (m ? `(${m.ast.maxSpecificity.join(', ')})` : '—'),
      },
    ],
  },
  {
    label: 'Theming & typography',
    rows: [
      {
        label: 'Detected dark mode',
        value: (_fw, m) => (m ? DARK_MODE_LABELS[m.detectedDarkMode] : '—'),
      },
      feature('CSS custom properties', 'cssCustomProperties'),
      feature('Fluid type (clamp / vw)', 'fluidTypography'),
      feature('System font stack', 'systemFontStack'),
      feature('Cascade layers', 'cssLayers'),
      feature('Native CSS nesting', 'cssNesting'),
    ],
  },
  {
    label: 'Native elements styled',
    rows: [
      feature('<dialog>', 'stylesDialog'),
      feature('<details> / <summary>', 'stylesDetailsSummary'),
      feature('<progress>', 'stylesProgress'),
      feature('<meter>', 'stylesMeter'),
      feature('<table>', 'stylesTable'),
      feature('<fieldset> / <legend>', 'stylesFieldset'),
      feature('<kbd> / <mark>', 'stylesKbdMark'),
      feature('<blockquote>', 'stylesBlockquote'),
    ],
  },
  {
    label: 'Accessibility & states',
    rows: [
      feature('[role="button"]', 'stylesRoleButton'),
      feature('[aria-busy="true"]', 'stylesAriaBusy'),
      feature(':focus-visible', 'stylesFocusVisible'),
      feature('Validation states', 'stylesFormValidation'),
      feature('prefers-reduced-motion', 'prefersReducedMotion'),
      feature('RTL / logical properties', 'rtlSupport'),
    ],
  },
];
