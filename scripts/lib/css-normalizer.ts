import postcss, { type AtRule, type Root, type Rule } from 'postcss';
import { propagateBodyBackground } from './normalizer/canvas-background.ts';
import { flattenRootNestedRules } from './normalizer/nesting-flattener.ts';
import { rewriteRemUnits, SANDBOX_DOCUMENT_CSS, SANDBOX_REM_DECLARATION } from './normalizer/rem-units.ts';
import { normalizeSelectorList, scopeSelectorWithHostAttr } from './normalizer/selector-normalizer.ts';

export { normalizeSelectorList, SANDBOX_DOCUMENT_CSS };

export interface NormalizeSandboxResult {
  readonly sandboxCss: string;
  readonly hoistedAtRules: readonly string[];
}

function isBareHtmlSelector(selector: string): boolean {
  const s = selector.trim().toLowerCase();
  return s === 'html' || s === ':where(html)' || s === ':is(html)';
}

function isBareHostSelector(selector: string): boolean {
  const s = selector.trim().toLowerCase();
  return s === ':host' || s === ':where(:host)' || s === ':is(:host)';
}

function hasHostSelector(rule: Rule): boolean {
  return rule.selectors.some((selector) => /^:host(\(.*\))?$/.test(selector.trim()));
}

export function normalizeCssForSandbox(rawCss: string, _frameworkId = 'framework'): NormalizeSandboxResult {
  if (!rawCss.trim()) {
    return {
      sandboxCss: ':host { display: block; }',
      hoistedAtRules: [],
    };
  }

  const root: Root = postcss.parse(rawCss);
  flattenRootNestedRules(root);
  const hoistedAtRules: string[] = [];

  // 1. Extract @charset and @import (invalid in constructable Shadow DOM sheets) and hoist @font-face / @property
  root.walkAtRules((atRule: AtRule) => {
    const name = atRule.name.toLowerCase();
    if (name === 'charset' || name === 'import') {
      atRule.remove();
    } else if (name === 'property' || name === 'font-face') {
      hoistedAtRules.push(atRule.toString());
      if (name === 'property') {
        atRule.remove();
      }
    }
  });

  // When a stylesheet defines standalone document `html` styles AND a separate embedded-component
  // `:host` fallback, drop the bare `:host` rule so the document's `html` surface wins in sandboxes.
  let hasDocumentHtmlRule = false;
  root.walkRules((rule: Rule) => {
    if (rule.selectors.some(isBareHtmlSelector)) {
      hasDocumentHtmlRule = true;
    }
  });
  if (hasDocumentHtmlRule) {
    root.walkRules((rule: Rule) => {
      if (rule.selectors.length > 0 && rule.selectors.every(isBareHostSelector)) {
        rule.remove();
      }
    });
  }

  // 2. Normalize all rule selectors (:root, html -> :host; body -> :host > .sandbox-body)
  root.walkRules((rule: Rule) => {
    const parentAtRule = rule.parent?.type === 'atrule' ? (rule.parent as AtRule).name.toLowerCase() : '';
    if (parentAtRule === 'keyframes' || parentAtRule.endsWith('keyframes')) {
      return;
    }
    rule.selector = normalizeSelectorList(rule.selector);
  });
  rewriteRemUnits(root);

  // Reset conditional theme custom properties (e.g. `--_m-scheme` defined only on `[data-theme=...]`)
  // so a matching framework active on the host page cannot leak its forced theme across the shadow boundary.
  const hostCustomProps = new Set<string>();
  const themeOnlyCustomProps = new Set<string>();
  root.walkRules((rule: Rule) => {
    const targetsPlainHost = rule.selectors.some((s) => s.trim() === ':host');
    const targetsThemeHost = rule.selectors.some((s) => /:host\(\[data-sandbox-theme=/.test(s));
    if (!targetsPlainHost && !targetsThemeHost) return;
    rule.each((node) => {
      if (node.type !== 'decl' || !node.prop.startsWith('--')) return;
      if (targetsPlainHost) hostCustomProps.add(node.prop);
      if (targetsThemeHost) themeOnlyCustomProps.add(node.prop);
    });
  });
  const leakedThemeProps = [...themeOnlyCustomProps].filter((prop) => !hostCustomProps.has(prop));
  if (leakedThemeProps.length > 0) {
    const decls = leakedThemeProps.map((prop) => `  ${prop}: initial;`).join('\n');
    root.prepend(postcss.parse(`@layer petite-isolation {\n  :host {\n${decls}\n  }\n}`).nodes);
  }

  // A root `color-scheme: light dark` follows the OS preference, which the sandbox theme stands in for.
  let followsPreferredScheme = false;
  root.walkDecls('color-scheme', (decl) => {
    if (
      decl.parent?.type === 'rule' &&
      hasHostSelector(decl.parent as Rule) &&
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
        selector: scopeSelectorWithHostAttr(rule.selector, '[data-sandbox-theme="dark"]', true),
      });
      clonedNodes.push(darkOverrideRule);

      // Guard the native media query rule so data-sandbox-theme="light" suppresses OS dark mode
      rule.selector = scopeSelectorWithHostAttr(rule.selector, ':not([data-sandbox-theme="light"])', true);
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
  min-height: 0;
  min-block-size: 0;
  box-sizing: border-box;
}
`);
  root.append(footerRules.nodes);
  let hasDarkSandboxRule = false;
  root.walkRules((rule: Rule) => {
    if (rule.selectors.some((s) => s.includes('[data-sandbox-theme="dark"]'))) {
      hasDarkSandboxRule = true;
    }
  });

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
  } else if (hasDarkSandboxRule) {
    // Low-layer fallback so dark themes that only set text/tokens (like PaperCSS `html.dark`)
    // still flip the host `Canvas` surface to dark.
    root.append(
      postcss.parse(`
@layer petite-canvas {
  :host([data-sandbox-theme="light"]) {
    color-scheme: light;
  }
  :host([data-sandbox-theme="dark"]) {
    color-scheme: dark;
  }
}
`).nodes,
    );
  }

  return {
    sandboxCss: root.toString(),
    hoistedAtRules,
  };
}
