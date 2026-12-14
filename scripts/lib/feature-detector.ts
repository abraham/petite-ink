import postcss, { type AtRule, type Declaration, type Root, type Rule } from 'postcss';
import type { DarkModeStrategy } from '../../src/data/frameworks.ts';
import { collectSelectorTokens } from './metrics/selector-tokens.ts';

export interface FrameworkFeatureMatrix {
  readonly darkModeSupport: boolean;
  readonly fluidTypography: boolean;
  readonly systemFontStack: boolean;
  readonly cssCustomProperties: boolean;
  readonly cssLayers: boolean;
  readonly cssNesting: boolean;
  readonly stylesDialog: boolean;
  readonly stylesPopover: boolean;
  readonly stylesDetailsSummary: boolean;
  readonly stylesProgress: boolean;
  readonly stylesMeter: boolean;
  readonly stylesTable: boolean;
  readonly stylesFieldset: boolean;
  readonly stylesKbdMark: boolean;
  readonly stylesBlockquote: boolean;
  readonly stylesTooltip: boolean;
  readonly stylesRoleButton: boolean;
  readonly stylesRoleSwitch: boolean;
  readonly stylesAriaBusy: boolean;
  readonly stylesFocusVisible: boolean;
  readonly stylesFormValidation: boolean;
  readonly prefersReducedMotion: boolean;
  readonly rtlSupport: boolean;
}

export interface ExtractedSelectorCatalog {
  readonly detectedDarkMode: DarkModeStrategy;
  readonly features: FrameworkFeatureMatrix;
  readonly classNames: readonly string[];
  readonly attributeTokens: readonly string[];
  readonly styledTags: readonly string[];
}

export function detectFrameworkFeatures(rawCss: string): ExtractedSelectorCatalog {
  const classes = new Set<string>();
  const attributes = new Set<string>();
  const tags = new Set<string>();
  const pseudos = new Set<string>();

  let hasPrefersColorSchemeDark = false;
  let hasPrefersReducedMotion = false;
  let hasLightDarkFn = false;
  let hasColorSchemeLightDark = false;
  let hasRootDarkClass = false;
  let hasFluidTypography = false;
  let hasSystemFontStack = false;
  let hasCustomProperties = false;
  let hasCssLayers = false;
  let hasCssNesting = false;
  let hasLogicalRtlProps = false;

  if (rawCss.trim()) {
    const root: Root = postcss.parse(rawCss);

    root.walkAtRules((atRule: AtRule) => {
      const name = atRule.name.toLowerCase();
      if (name === 'layer') {
        hasCssLayers = true;
      } else if (name === 'media') {
        if (/prefers-color-scheme\s*:\s*dark/i.test(atRule.params)) {
          hasPrefersColorSchemeDark = true;
        }
        if (/prefers-reduced-motion/i.test(atRule.params)) {
          hasPrefersReducedMotion = true;
        }
      }
    });

    root.walkRules((rule: Rule) => {
      const parentAtRule = rule.parent?.type === 'atrule' ? (rule.parent as AtRule).name.toLowerCase() : '';
      if (parentAtRule === 'keyframes' || parentAtRule.endsWith('keyframes')) {
        return;
      }

      if (rule.parent?.type === 'rule' || (rule.parent?.type === 'atrule' && rule.parent.parent?.type === 'rule')) {
        hasCssNesting = true;
      }

      if (rule.nodes && rule.nodes.length > 0) {
        if (/(?:^|,)\s*(?:html|:root)\.dark(?=$|[\s>+~,:])/i.test(rule.selector)) {
          hasRootDarkClass = true;
        }
        collectSelectorTokens(rule.selector, classes, attributes, tags, pseudos);
      }
    });

    root.walkDecls((decl: Declaration) => {
      const prop = decl.prop.toLowerCase();
      const val = decl.value;

      if (prop.startsWith('--')) {
        hasCustomProperties = true;
      }
      if (val.includes('light-dark(')) {
        hasLightDarkFn = true;
      }
      if (prop === 'color-scheme' && /\blight\b/.test(val) && /\bdark\b/.test(val)) {
        hasColorSchemeLightDark = true;
      }
      if (
        (prop === 'font-size' || prop.startsWith('--')) &&
        (val.includes('clamp(') || /\b\d+(\.\d+)?vw\b/i.test(val))
      ) {
        hasFluidTypography = true;
      }
      if (
        (prop === 'font-family' || prop.startsWith('--')) &&
        (val.includes('system-ui') || val.includes('-apple-system'))
      ) {
        hasSystemFontStack = true;
      }
      if (
        prop.includes('-inline') ||
        prop.startsWith('inset-inline') ||
        prop === ' margin-inline' ||
        prop === 'padding-inline'
      ) {
        hasLogicalRtlProps = true;
      }
    });
  }

  let detectedDarkMode: DarkModeStrategy = 'none';
  if (hasLightDarkFn) {
    detectedDarkMode = 'light-dark-fn';
  } else if (hasPrefersColorSchemeDark) {
    if (attributes.has('data-theme=dark') || attributes.has('color-mode=user')) {
      detectedDarkMode = 'media-and-attribute';
    } else if (classes.has('holiday-css-dark') || classes.has('holiday-css-light')) {
      detectedDarkMode = 'media-and-class';
    } else {
      detectedDarkMode = 'media-query';
    }
  } else if (attributes.has('data-theme=dark') || attributes.has('data-theme=light')) {
    detectedDarkMode = 'attribute';
  } else if (hasRootDarkClass) {
    detectedDarkMode = 'class';
  } else if (hasColorSchemeLightDark) {
    detectedDarkMode = 'color-scheme';
  }

  const features: FrameworkFeatureMatrix = {
    darkModeSupport: detectedDarkMode !== 'none',
    fluidTypography: hasFluidTypography,
    systemFontStack: hasSystemFontStack,
    cssCustomProperties: hasCustomProperties,
    cssLayers: hasCssLayers,
    cssNesting: hasCssNesting,
    stylesDialog: tags.has('dialog'),
    stylesPopover: attributes.has('popover') || pseudos.has(':popover-open'),
    stylesDetailsSummary: tags.has('details') || tags.has('summary'),
    stylesProgress: tags.has('progress'),
    stylesMeter: tags.has('meter'),
    stylesTable: tags.has('table') || tags.has('th') || tags.has('td'),
    stylesFieldset: tags.has('fieldset') || tags.has('legend'),
    stylesKbdMark: tags.has('kbd') || tags.has('mark'),
    stylesBlockquote: tags.has('blockquote'),
    stylesTooltip:
      [...attributes].some((a) => a.startsWith('data-tooltip')) ||
      [...classes].some((c) => /(?:^|-)tooltip(?:-|$)/.test(c)),
    stylesRoleButton: attributes.has('role=button'),
    // `switch` is the native <input type="checkbox" switch> attribute.
    stylesRoleSwitch: attributes.has('role=switch') || attributes.has('switch'),
    stylesAriaBusy: attributes.has('aria-busy=true'),
    stylesFocusVisible: pseudos.has(':focus-visible'),
    stylesFormValidation:
      pseudos.has(':invalid') ||
      pseudos.has(':user-invalid') ||
      attributes.has('aria-invalid=true') ||
      attributes.has('aria-invalid'),
    prefersReducedMotion: hasPrefersReducedMotion,
    rtlSupport: attributes.has('dir=rtl') || hasLogicalRtlProps,
  };

  return {
    detectedDarkMode,
    features,
    classNames: [...classes].sort(),
    attributeTokens: [...attributes].sort(),
    styledTags: [...tags].sort(),
  };
}
