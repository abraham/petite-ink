import type { Root, Rule } from 'postcss';

/**
 * Registered at document level because @property is ignored inside shadow trees. It must be a
 * typed <length> so `1em` on :host computes to pixels before descendants inherit it.
 */
export const SANDBOX_DOCUMENT_CSS = `@property --petite-rem {
  syntax: '<length>';
  inherits: true;
  initial-value: 16px;
}`;

/** The sandbox's stand-in for the framework's root font size. */
export const SANDBOX_REM_DECLARATION = '--petite-rem: 1em;';

// A number directly followed by `rem`, not part of an identifier like `--space-2rem`.
const REM_LENGTH = /(?<![\w.-])(-?(?:\d+\.?\d*|\.\d+))rem\b/g;

export function isHostOnlyRule(rule: Rule): boolean {
  return rule.selectors.every((selector) => /^:host(\(.*\))?$/.test(selector.trim()));
}

/**
 * Shadow trees resolve `rem` against the comparison page's root, so frameworks that set
 * `html { font-size: 62.5% }` would render with the page's root size instead of their own.
 */
export function rewriteRemUnits(root: Root): void {
  root.walkDecls((decl) => {
    if (!decl.value.includes('rem')) return;
    const parent = decl.parent;
    const prop = decl.prop.toLowerCase();
    const isRootFontSize =
      parent?.type === 'rule' && isHostOnlyRule(parent as Rule) && (prop === 'font-size' || prop === 'font');
    // `rem` in the root's own font-size means the initial size, which `em` gives against the medium-sized parent.
    decl.value = isRootFontSize
      ? decl.value.replace(REM_LENGTH, '$1em')
      : decl.value.replace(REM_LENGTH, 'calc($1 * var(--petite-rem))');
  });
}
