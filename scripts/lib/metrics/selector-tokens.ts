import selectorParser, { type Node as SelectorNode } from 'postcss-selector-parser';

export function collectSelectorTokens(
  selectorText: string,
  classes: Set<string>,
  attributes: Set<string>,
  tags: Set<string>,
  pseudos: Set<string>,
): void {
  const sanitized = selectorText.replace(/&/g, ':scope');
  try {
    selectorParser((root) => {
      root.walk((node: SelectorNode) => {
        if (node.type === 'class') {
          classes.add(node.value);
        } else if (node.type === 'tag') {
          tags.add(node.value.toLowerCase());
        } else if (node.type === 'attribute') {
          const attrName = node.attribute.trim().toLowerCase();
          attributes.add(attrName);
          if (node.value !== undefined) {
            const val = node.value.trim().replace(/^["']|["']$/g, '');
            attributes.add(`${attrName}=${val}`);
          }
        } else if (node.type === 'pseudo') {
          pseudos.add(node.value.toLowerCase());
        }
      });
    }).processSync(sanitized);
  } catch {
    // Ignore unparseable vendor-specific selectors
  }
}
