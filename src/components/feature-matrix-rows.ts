import { PARADIGM_LABELS, type DarkModeStrategy, type FrameworkDefinition } from '../data/frameworks.ts';
import { formatBytes, type FrameworkMetricsEntry } from '../data/metrics.ts';

type FeatureKey = keyof FrameworkMetricsEntry['features'];

export interface MatrixRow {
  readonly label: string;
  readonly definition?: string;
  readonly value: (fw: FrameworkDefinition, metrics: FrameworkMetricsEntry | undefined) => string;
}

export interface MatrixGroup {
  readonly label: string;
  readonly definition?: string;
  readonly rows: readonly MatrixRow[];
}

const DARK_MODE_LABELS: Readonly<Record<DarkModeStrategy, string>> = {
  none: 'None',
  attribute: 'attribute',
  class: 'class',
  'color-scheme': 'color-scheme: light dark',
  'media-query': 'prefers-color-scheme',
  'media-and-attribute': 'prefers-color-scheme + attribute',
  'media-and-class': 'prefers-color-scheme + class',
  'light-dark-fn': 'light-dark()',
};

const count =
  (pick: (m: FrameworkMetricsEntry) => number) =>
  (_fw: FrameworkDefinition, m: FrameworkMetricsEntry | undefined): string =>
    m ? pick(m).toLocaleString() : '—';

const feature = (label: string, key: FeatureKey, definition?: string): MatrixRow => ({
  label,
  ...(definition ? { definition } : {}),
  value: (_fw, m) => (m ? (m.features[key] ? 'Yes' : 'No') : '—'),
});

function formatMediaBreakdown(m: FrameworkMetricsEntry | undefined): string {
  if (!m) return '—';
  const { mediaQueryCount, mediaQueryBreakdown: b } = m.ast;
  if (mediaQueryCount === 0) return '0';
  const parts = [
    b.breakpoints > 0 ? `${b.breakpoints} breakpoint` : '',
    b.colorScheme > 0 ? `${b.colorScheme} color` : '',
    b.reducedMotion > 0 ? `${b.reducedMotion} motion` : '',
    b.print > 0 ? `${b.print} print` : '',
    b.other > 0 ? `${b.other} other` : '',
  ].filter(Boolean);
  return `${mediaQueryCount.toLocaleString()} (${parts.join(', ')})`;
}

function formatReleased(m: FrameworkMetricsEntry | undefined): string {
  if (!m?.released) return '—';
  return new Date(`${m.released}T00:00:00Z`).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

function formatExternal(m: FrameworkMetricsEntry | undefined): string {
  if (!m) return '—';
  const hosts = new Set([...m.external.imports, ...m.external.urls].map((url) => new URL(url, 'https://_').host));
  return hosts.size > 0 ? [...hosts].join(', ') : 'None';
}

export const MATRIX_GROUPS: readonly MatrixGroup[] = [
  {
    label: 'Approach',
    rows: [
      {
        label: 'Paradigm',
        definition: 'How much the framework expects you to add classes to plain HTML.',
        value: (fw) => PARADIGM_LABELS[fw.paradigm],
      },
      {
        label: 'Selector strategy',
        definition: 'What the stylesheet hooks onto: element names, classes, or ARIA and data attributes.',
        value: (fw) => fw.selectorStrategy,
      },
      { label: 'Layout', value: (fw) => fw.layoutSummary },
      { label: 'Dark mode', value: (fw) => fw.darkModeSummary },
      {
        label: 'Optional JavaScript',
        value: (fw, m) =>
          m?.jsSizes ? `${fw.optionalJsNote} (${formatBytes(m.jsSizes.gzipBytes)} gzip)` : fw.optionalJsNote,
      },
    ],
  },
  {
    label: 'Package',
    rows: [
      { label: 'Version', value: (_fw, m) => m?.version ?? '—' },
      {
        label: 'Released',
        definition: 'When this version was published. Years without a release can mean the project is unmaintained.',
        value: (_fw, m) => formatReleased(m),
      },
      { label: 'License', value: (_fw, m) => m?.license ?? '—' },
    ],
  },
  {
    label: 'Stylesheet anatomy',
    definition: 'Counted from the published stylesheet.',
    rows: [
      {
        label: 'Rules',
        definition: 'Selector blocks, like `h1, h2 { … }`. Keyframe steps are not counted.',
        value: count((m) => m.ast.ruleCount),
      },
      {
        label: 'Selectors',
        definition: 'Comma-separated selectors across all rules; `h1, h2` counts as two.',
        value: count((m) => m.ast.selectorCount),
      },
      {
        label: 'Declarations',
        definition: 'Property and value pairs, like `color: red`.',
        value: count((m) => m.ast.declarationCount),
      },
      {
        label: 'Custom properties',
        definition: 'Distinct `--variables` defined, which you can override to theme the framework.',
        value: count((m) => m.ast.customPropertyCount),
      },
      {
        label: 'Unique classes',
        definition: 'Distinct class names the stylesheet targets. Zero means fully classless.',
        value: count((m) => m.ast.uniqueClassCount),
      },
      {
        label: '@media queries',
        definition: '`@media` blocks, broken down by breakpoints, color scheme, reduced motion, print, and other.',
        value: (_fw, m) => formatMediaBreakdown(m),
      },
      {
        label: '!important',
        definition: 'Declarations marked `!important`, which your own CSS can only beat with another `!important`.',
        value: count((m) => m.ast.importantCount),
      },
      {
        label: 'Vendor prefixes',
        definition:
          'Declarations using `-webkit-`, `-moz-`, `-ms-`, or `-o-` properties or values, mostly fallbacks for older browsers.',
        value: count((m) => m.ast.vendorPrefixCount),
      },
      {
        label: 'Max specificity',
        definition:
          'The strongest single selector, as (IDs, classes/attributes/pseudo-classes, elements). Your selectors need at least this much weight to override every rule.',
        value: (_fw, m) => (m ? `(${m.ast.maxSpecificity.join(', ')})` : '—'),
      },
      {
        label: 'Average specificity',
        definition:
          'Mean selector weight across the stylesheet, as (IDs, classes/attributes/pseudo-classes, elements).',
        value: (_fw, m) => (m ? `(${m.ast.averageSpecificity.join(', ')})` : '—'),
      },
      {
        label: 'External requests',
        definition:
          'Hosts the stylesheet loads more files from through `@import` or `url()`. Their bytes aren’t counted in its size.',
        value: (_fw, m) => formatExternal(m),
      },
    ],
  },
  {
    label: 'Theming & typography',
    rows: [
      {
        label: 'Detected dark mode',
        definition: 'How the stylesheet switches to dark colors, detected from its CSS.',
        value: (_fw, m) => (m ? DARK_MODE_LABELS[m.detectedDarkMode] : '—'),
      },
      feature('CSS custom properties', 'cssCustomProperties', 'Defines at least one `--variable`.'),
      feature(
        'Fluid type (clamp / vw)',
        'fluidTypography',
        'Font sizes scale with the viewport using `clamp()` or `vw` units.',
      ),
      feature(
        'System font stack',
        'systemFontStack',
        'Uses the operating system’s UI font (`system-ui`) instead of downloading one.',
      ),
      feature(
        'Cascade layers',
        'cssLayers',
        'Wraps rules in `@layer`, so any unlayered CSS you write wins without fighting specificity.',
      ),
      feature(
        'Native CSS nesting',
        'cssNesting',
        'Ships rules nested inside other rules, which needs a 2023+ browser.',
      ),
    ],
  },
  {
    label: 'Native elements styled',
    definition: 'Yes when the stylesheet has a non-empty rule selecting the element.',
    rows: [
      feature('<dialog>', 'stylesDialog'),
      feature('[popover]', 'stylesPopover'),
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
    label: 'Components',
    rows: [
      feature(
        'Tooltips',
        'stylesTooltip',
        'Styles tooltip hooks such as `[data-tooltip]` or a `.tooltip` class. Some need the framework’s JavaScript.',
      ),
    ],
  },
  {
    label: 'Accessibility & states',
    rows: [
      feature(
        '[role="button"]',
        'stylesRoleButton',
        'Styles non-button elements given `role="button"`, such as links, to look like buttons.',
      ),
      feature(
        '[role="switch"]',
        'stylesRoleSwitch',
        'Styles checkboxes marked `role="switch"` or `switch` as toggle switches.',
      ),
      feature('[aria-busy="true"]', 'stylesAriaBusy', 'Shows a loading state on elements marked `aria-busy="true"`.'),
      feature(
        ':focus-visible',
        'stylesFocusVisible',
        'Draws focus rings for keyboard users without showing them on mouse clicks.',
      ),
      feature(
        'Validation states',
        'stylesFormValidation',
        'Styles invalid form fields via `:invalid`, `:user-invalid`, or `aria-invalid`.',
      ),
      feature(
        'prefers-reduced-motion',
        'prefersReducedMotion',
        'Tones down animation when the visitor’s OS asks for less motion.',
      ),
      feature(
        'RTL / logical properties',
        'rtlSupport',
        'Uses `[dir="rtl"]` rules or inline logical properties (like `margin-inline`) that flip for right-to-left text.',
      ),
    ],
  },
];
