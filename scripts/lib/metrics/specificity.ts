import type { Container, Node as SelectorNode } from 'postcss-selector-parser';

export type SpecificityTuple = readonly [number, number, number];

export function compareSpecificity(a: SpecificityTuple, b: SpecificityTuple): number {
  if (a[0] !== b[0]) return a[0] - b[0];
  if (a[1] !== b[1]) return a[1] - b[1];
  return a[2] - b[2];
}

function nodeContainer(node: SelectorNode): Partial<Container> {
  return node as Partial<Container>;
}

function computeNodeSpecificity(node: SelectorNode): SpecificityTuple {
  if (node.type === 'id') {
    return [1, 0, 0];
  }
  if (node.type === 'class' || node.type === 'attribute') {
    return [0, 1, 0];
  }
  if (node.type === 'tag') {
    return [0, 0, 1];
  }
  if (node.type === 'pseudo') {
    const val = node.value.toLowerCase();
    if (val === ':where') {
      return [0, 0, 0];
    }
    if (val === ':is' || val === ':not' || val === ':has' || val === ':matches') {
      let maxInner: SpecificityTuple = [0, 0, 0];
      if ('nodes' in node && Array.isArray((node as Container).nodes)) {
        for (const childSel of (node as Container).nodes) {
          const s = computeSelectorSpecificity(childSel);
          if (compareSpecificity(s, maxInner) > 0) {
            maxInner = s;
          }
        }
      }
      return maxInner;
    }
    if (
      val.startsWith('::') ||
      val === ':before' ||
      val === ':after' ||
      val === ':first-line' ||
      val === ':first-letter'
    ) {
      return [0, 0, 1];
    }
    return [0, 1, 0];
  }
  return [0, 0, 0];
}

export function computeSelectorSpecificity(sel: SelectorNode): SpecificityTuple {
  let ids = 0;
  let classes = 0;
  let tags = 0;

  if ('nodes' in nodeContainer(sel)) {
    for (const child of (sel as Container).nodes) {
      const [i, c, t] = computeNodeSpecificity(child);
      ids += i;
      classes += c;
      tags += t;
    }
  }
  return [ids, classes, tags];
}
