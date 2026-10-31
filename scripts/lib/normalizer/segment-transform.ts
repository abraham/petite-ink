import selectorParser, {
  type Container,
  type Node as SelectorNode,
  type Pseudo,
  type Selector,
} from 'postcss-selector-parser';

function isPseudoElement(node: SelectorNode): node is Pseudo {
  if (node.type !== 'pseudo') return false;
  const val = node.value.toLowerCase();
  return (
    val.startsWith('::') ||
    val === ':before' ||
    val === ':after' ||
    val === ':first-line' ||
    val === ':first-letter'
  );
}

export function transformInsideNestedContainers(node: SelectorNode): void {
  if ('nodes' in node && Array.isArray((node as Container).nodes)) {
    const container = node as Container;
    const isNegation = node.type === 'pseudo' && node.value.toLowerCase() === ':not';

    container.walk((child) => {
      if (child.type === 'tag' && child.value.toLowerCase() === 'body') {
        child.replaceWith(selectorParser.className({ value: 'sandbox-body' }));
      } else if (
        !isNegation &&
        ((child.type === 'tag' && child.value.toLowerCase() === 'html') ||
          (child.type === 'pseudo' && child.value.toLowerCase() === ':root'))
      ) {
        child.replaceWith(selectorParser.pseudo({ value: ':host' }));
      }
    });
  }
}

/**
 * Transforms a single compound segment (nodes between combinators) at the top level of a selector.
 */
export function transformCompoundSegment(
  segment: SelectorNode[],
  isFirstSegment: boolean,
): SelectorNode[] {
  if (
    segment.length === 1 &&
    segment[0]?.type === 'pseudo' &&
    (segment[0].value === ':where' || segment[0].value === ':is') &&
    segment[0].nodes.length === 1
  ) {
    const innerText = segment[0].nodes[0]?.toString().trim();
    if (innerText === ':root' || innerText === ':host' || innerText === 'html') {
      return [selectorParser.pseudo({ value: ':host' })];
    }
  }

  let hasRootOrHtml = false;
  let existingHostNode: Pseudo | null = null;
  let hasBody = false;

  const qualifiers: SelectorNode[] = [];
  const pseudoElements: SelectorNode[] = [];

  for (const node of segment) {
    if (node.type === 'tag' && node.value.toLowerCase() === 'html') {
      hasRootOrHtml = true;
    } else if (node.type === 'pseudo' && node.value.toLowerCase() === ':root') {
      hasRootOrHtml = true;
    } else if (node.type === 'pseudo' && node.value.toLowerCase() === ':host') {
      hasRootOrHtml = true;
      existingHostNode = node;
    } else if (node.type === 'tag' && node.value.toLowerCase() === 'body') {
      hasBody = true;
    } else if (isPseudoElement(node)) {
      pseudoElements.push(node.clone());
    } else {
      const cloned = node.clone();
      transformInsideNestedContainers(cloned);
      qualifiers.push(cloned);
    }
  }

  if (hasRootOrHtml) {
    // :has() is invalid inside :host() and would drop the whole rule; the document-level
    // elements it tests (like <meta name=color-scheme>) can't exist in a shadow tree anyway.
    const hostQualifiers = qualifiers.filter((q) => !q.toString().includes(':has('));
    const hostInnerNodes: SelectorNode[] = [];
    if (existingHostNode && existingHostNode.nodes.length > 0) {
      for (const innerSelector of existingHostNode.nodes) {
        for (const n of innerSelector.nodes) {
          hostInnerNodes.push(n.clone());
        }
      }
    }
    for (const q of hostQualifiers) {
      hostInnerNodes.push(q);
    }

    if (hostInnerNodes.length === 0) {
      return [selectorParser.pseudo({ value: ':host' }), ...pseudoElements];
    }

    const innerSelector = selectorParser.selector({ value: '' });
    for (const n of hostInnerNodes) {
      if (n.type !== 'selector') {
        innerSelector.append(n);
      }
    }
    const hostPseudo = selectorParser.pseudo({ value: ':host' });
    hostPseudo.append(innerSelector);
    return [hostPseudo, ...pseudoElements];
  }

  if (hasBody) {
    const sandboxClass = selectorParser.className({ value: 'sandbox-body' });
    const bodyNodes: SelectorNode[] = [sandboxClass, ...qualifiers, ...pseudoElements];
    if (isFirstSegment) {
      return [
        selectorParser.pseudo({ value: ':host' }),
        selectorParser.combinator({ value: ' > ' }),
        ...bodyNodes,
      ];
    }
    return bodyNodes;
  }

  return segment.map((node) => {
    const cloned = node.clone();
    transformInsideNestedContainers(cloned);
    return cloned;
  });
}

export function transformSingleSelector(sel: Selector): Selector {
  const segments: SelectorNode[][] = [];
  const combinators: SelectorNode[] = [];
  let current: SelectorNode[] = [];

  for (const node of sel.nodes) {
    if (node.type === 'combinator') {
      segments.push(current);
      combinators.push(node.clone());
      current = [];
    } else {
      current.push(node);
    }
  }
  segments.push(current);

  const nextSelector = selectorParser.selector({ value: '' });
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i] ?? [];
    const transformed = transformCompoundSegment(seg, i === 0);
    for (const n of transformed) {
      if (n.type !== 'selector') {
        nextSelector.append(n);
      }
    }
    const comb = combinators[i];
    if (comb && comb.type !== 'selector') {
      nextSelector.append(comb);
    }
  }

  return nextSelector;
}
