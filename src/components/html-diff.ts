export type DiffLine =
  | { readonly kind: 'same'; readonly text: string }
  | { readonly kind: 'added'; readonly text: string }
  | { readonly kind: 'removed'; readonly text: string };

/** Line-level diff via longest common subsequence; specimen snippets are a few dozen lines. */
export function diffLines(before: string, after: string): DiffLine[] {
  const a = before.split('\n');
  const b = after.split('\n');
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      const row = lcs[i] as number[];
      row[j] =
        a[i] === b[j]
          ? (lcs[i + 1]?.[j + 1] ?? 0) + 1
          : Math.max(lcs[i + 1]?.[j] ?? 0, row[j + 1] ?? 0);
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      lines.push({ kind: 'same', text: a[i] ?? '' });
      i++;
      j++;
    } else if ((lcs[i + 1]?.[j] ?? 0) >= (lcs[i]?.[j + 1] ?? 0)) {
      lines.push({ kind: 'removed', text: a[i++] ?? '' });
    } else {
      lines.push({ kind: 'added', text: b[j++] ?? '' });
    }
  }
  while (i < a.length) lines.push({ kind: 'removed', text: a[i++] ?? '' });
  while (j < b.length) lines.push({ kind: 'added', text: b[j++] ?? '' });
  return lines;
}

export function renderDiff(lines: readonly DiffLine[]): HTMLPreElement {
  const pre = document.createElement('pre');
  pre.dataset.shell = 'html-diff';
  const code = document.createElement('code');
  for (const line of lines) {
    const tag = line.kind === 'added' ? 'ins' : line.kind === 'removed' ? 'del' : 'span';
    const prefix = line.kind === 'added' ? '+ ' : line.kind === 'removed' ? '- ' : '  ';
    const el = document.createElement(tag);
    el.textContent = `${prefix}${line.text}`;
    code.append(el);
  }
  pre.append(code);
  return pre;
}
