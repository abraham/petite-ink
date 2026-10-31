import type { Root, Rule } from 'postcss';

export function flattenRootNestedRules(root: Root): void {
  root.walkRules((parentRule: Rule) => {
    if (!/(^|[\s>+~(,:])(html|body|:root|:host)($|[\s>+~),:.\[#])/i.test(parentRule.selector)) {
      return;
    }
    if (!parentRule.nodes || parentRule.nodes.length === 0) return;

    const childRules = parentRule.nodes.filter((n): n is Rule => n.type === 'rule');
    if (childRules.length === 0) return;

    const parentSelectors = parentRule.selectors;
    let insertAnchor: Rule = parentRule;

    for (const childRule of childRules) {
      const expandedSelectors: string[] = [];
      for (const pSel of parentSelectors) {
        for (const cSel of childRule.selectors) {
          if (cSel.includes('&')) {
            expandedSelectors.push(cSel.replace(/&/g, pSel));
          } else {
            expandedSelectors.push(`${pSel} ${cSel}`);
          }
        }
      }
      const hoistedRule = childRule.clone({
        selector: expandedSelectors.join(', '),
      });
      parentRule.parent?.insertAfter(insertAnchor, hoistedRule);
      insertAnchor = hoistedRule;
      childRule.remove();
    }
  });
}
