import postcss, { type AtRule, type Root, type Rule } from 'postcss';
import { propagateBodyBackground } from './normalizer/canvas-background.ts';
import { flattenRootNestedRules } from './normalizer/nesting-flattener.ts';
import {
  isHostOnlyRule,
  rewriteRemUnits,
  SANDBOX_DOCUMENT_CSS,
  SANDBOX_REM_DECLARATION,
} from './normalizer/rem-units.ts';
import {
  normalizeSelectorList,
  scopeSelectorWithHostAttr,
} from './normalizer/selector-normalizer.ts';

export { normalizeSelectorList, SANDBOX_DOCUMENT_CSS };

export interface NormalizeSandboxResult {
  readonly sandboxCss: string;
  readonly hoistedAtRules: readonly string[];
}

export function normalizeCssForSandbox(
  rawCss: string,
  _frameworkId = 'framework',
): NormalizeSandboxResult {
  if (!rawCss.trim()) {
    return {
      sandboxCss: ':host { display: block; }',
      hoistedAtRules: [],
    };
  }

  const root: Root = postcss.parse(rawCss);
  flattenRootNestedRules(root);
  const hoistedAtRules: string[] = [];

  // 1. Extract @charset (must not remain mid-file) and hoist @font-face / @property
  root.walkAtRules((atRule: AtRule) => {
    const name = atRule.name.toLowerCase();
    if (name === 'charset') {
      atRule.remove();
    } else if (name === 'property' || name === 'font-face') {
      hoistedAtRules.push(atRule.toString());
      if (name === 'property') {
        atRule.remove();
      }
    }
  });

  // 2. Normalize all rule selectors (:root, html -> :host; body -> :host > .sandbox-body)
  root.walkRules((rule: Rule) => {
    const parentAtRule =
      rule.parent?.type === 'atrule' ? (rule.parent as AtRule).name.toLowerCase() : '';
    if (parentAtRule === 'keyframes' || parentAtRule.endsWith('keyframes')) {
      return;
    }
    rule.selector = normalizeSelectorList(rule.selector);
  });
  rewriteRemUnits(root);

  // A root `color-scheme: light dark` follows the OS preference, which the sandbox theme stands in for.
  let followsPreferredScheme = false;
  root.walkDecls('color-scheme', (decl) => {
    if (
      decl.parent?.type === 'rule' &&
      isHostOnlyRule(decl.parent as Rule) &&
      /\blight\b/.test(decl.value) &&
      /\bdark\b/.test(decl.value)
    ) {
      followsPreferredScheme = true;
    }
  });

  // 3. Transform @media (prefers-color-scheme: dark) so per-card theme overrides work
  const darkMediaRules: AtRule[] = [];
  root.walkAtRules('media', (atRule: AtRule) => {
    if (/prefers-color-scheme\s*:\s*dark/i.test(atRule.params)) {
      darkMediaRules.push(atRule);
    }
  });

  for (const mediaRule of darkMediaRules) {
    const clonedNodes: Rule[] = [];

    mediaRule.walkRules((rule: Rule) => {
      const darkOverrideRule = rule.clone({
        selector: scopeSelectorWithHostAttr(
          rule.selector,
          '[data-sandbox-theme="dark"]',
          true,
        ),
      });
      clonedNodes.push(darkOverrideRule);

      // Guard the native media query rule so data-sandbox-theme="light" suppresses OS dark mode
      rule.selector = scopeSelectorWithHostAttr(
        rule.selector,
        ':not([data-sandbox-theme="light"])',
        true,
      );
    });

    let anchor: AtRule | Rule = mediaRule;
    for (const clone of clonedNodes) {
      mediaRule.parent?.insertAfter(anchor, clone);
      anchor = clone;
    }
  }

  // 4. Append base host rules (unlayered so they override @layer theme)
  propagateBodyBackground(root);
  const footerRules = postcss.parse(`
:host {
  display: block;
  ${SANDBOX_REM_DECLARATION}
}
:host > .sandbox-body {
  max-width: 100%;
  box-sizing: border-box;
}
`);
  root.append(footerRules.nodes);
  if (followsPreferredScheme) {
    root.append(
      postcss.parse(`
:host([data-sandbox-theme="light"]) {
  color-scheme: light;
}
:host([data-sandbox-theme="dark"]) {
  color-scheme: dark;
}
`).nodes,
    );
  }

  return {
    sandboxCss: root.toString(),
    hoistedAtRules,
  };
}
