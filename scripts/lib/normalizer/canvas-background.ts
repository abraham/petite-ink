import postcss, { type AtRule, type Container, type Declaration, type Root, type Rule } from 'postcss';

/** Declared before every framework layer so a framework's own root background always wins. */
export const CANVAS_LAYER = 'petite-canvas';

const BODY_SELECTOR = /^(?:(:host(?:\(.*\))?)\s*>\s*\.sandbox-body|:(?:where|is)\(\.sandbox-body\))$/;
const BACKGROUND_PROPERTY = /^background(-|$)/i;

function wrapInAncestors(rule: Rule, node: Rule): Container {
  let wrapped: Container = node;
  for (let parent = rule.parent; parent && parent.type === 'atrule'; parent = parent.parent) {
    const shell = (parent as AtRule).clone({ nodes: [] });
    shell.append(wrapped);
    wrapped = shell;
  }
  return wrapped;
}

/**
 * Pages paint the body's background across the whole canvas when the root has none.
 * Copies body backgrounds onto the host in a low layer so the sandbox fills the same way.
 */
export function propagateBodyBackground(root: Root): void {
  const layer = postcss.atRule({ name: 'layer', params: CANVAS_LAYER });
  root.walkRules((rule) => {
    if (rule.parent?.type === 'atrule' && /keyframes$/i.test((rule.parent as AtRule).name)) return;
    const hosts = rule.selectors.flatMap((selector) => {
      const match = BODY_SELECTOR.exec(selector.trim());
      return match ? [match[1] ?? ':host'] : [];
    });
    if (hosts.length === 0) return;
    const backgrounds = rule.nodes.filter(
      (node): node is Declaration => node.type === 'decl' && BACKGROUND_PROPERTY.test(node.prop),
    );
    if (backgrounds.length === 0) return;
    const copy = postcss.rule({ selectors: hosts });
    for (const decl of backgrounds) {
      copy.append(decl.clone({ important: false }));
    }
    layer.append(wrapInAncestors(rule, copy));
  });
  if (layer.nodes?.length) {
    root.append(layer);
  }
}
