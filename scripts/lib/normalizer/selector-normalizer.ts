import selectorParser, { type Selector } from 'postcss-selector-parser';
import { transformSingleSelector } from './segment-transform.ts';

const NEEDS_SELECTOR_NORMALIZATION =
  /(^|[\s>+~(,:])(html|body|:root|:host|\.(holiday-css-dark|holiday-css-light|-dark-theme|-no-dark-theme))($|[\s>+~),:.[#])|\[data-theme\b/i;

const ROOT_TOKENS = new Set([':root', ':host', 'html']);

/**
 * Splits top-level `:where(:root, :host, [data-theme])` / `:is(...)` wrappers so `:host`
 * sits at top level (valid in Shadow DOM) while keeping `:where(...)` on remaining branches.
 */
function expandRootWrapperSelector(sel: Selector): Selector[] {
  if (sel.nodes.length !== 1) return [sel];
  const node = sel.nodes[0];
  if (node?.type !== 'pseudo' || (node.value !== ':where' && node.value !== ':is') || node.nodes.length <= 1) {
    return [sel];
  }

  let hasRootBranch = false;
  const remaining: string[] = [];
  for (const branch of node.nodes) {
    const trimmed = branch.toString().trim();
    if (ROOT_TOKENS.has(trimmed.toLowerCase())) {
      hasRootBranch = true;
    } else if (trimmed) {
      remaining.push(trimmed);
    }
  }
  if (!hasRootBranch) return [sel];

  const expanded: Selector[] = [selectorParser().astSync(':host').nodes[0]!];
  if (remaining.length > 0) {
    const wrappedSel = selectorParser().astSync(`${node.value}(${remaining.join(', ')})`).nodes[0];
    if (wrappedSel) {
      expanded.push(wrappedSel);
    }
  }
  return expanded;
}

const THEME_PREFIX_RE =
  /^(\[data-theme=["']?(dark|light)["']?\]|\.(holiday-css-dark|holiday-css-light|dark|-dark-theme|-no-dark-theme))(?=$|[\s>+~:])/;

function extractThemeMatch(text: string): { prefix: string; rest: string } | null {
  const direct = THEME_PREFIX_RE.exec(text);
  if (direct?.[1]) {
    return { prefix: direct[1], rest: text.slice(direct[1].length) };
  }
  const wrapped = /^:(?:where|is|host)\(([^,)]+)\)(.*)$/.exec(text);
  if (wrapped?.[1]) {
    const inner = wrapped[1].trim();
    const innerMatch = THEME_PREFIX_RE.exec(inner);
    if (innerMatch?.[1] && innerMatch[1].length === inner.length) {
      return { prefix: innerMatch[1], rest: wrapped[2] ?? '' };
    }
  }
  return null;
}

export function normalizeSelectorList(selectorText: string): string {
  if (!NEEDS_SELECTOR_NORMALIZATION.test(selectorText)) {
    return selectorText;
  }
  const processor = selectorParser((root) => {
    const seen = new Set<string>();
    const nextSelectors: Selector[] = [];

    for (const originalSel of root.nodes) {
      for (const sel of expandRootWrapperSelector(originalSel)) {
        const transformed = transformSingleSelector(sel);
        const rawText = transformed.toString().trim();
        const text = rawText.replace(
          /:host\(:not\(\[data-theme=["']?dark["']?\]\)\)/g,
          ':host(:not([data-theme=dark]):not([data-sandbox-theme="dark"]))',
        );
        if (text && !seen.has(text)) {
          seen.add(text);
          const parsedNode = text === rawText ? transformed : selectorParser().astSync(text).nodes[0];
          if (parsedNode) {
            nextSelectors.push(parsedNode);
          }
        }

        const themeMatch = extractThemeMatch(text);
        if (themeMatch) {
          const { prefix, rest } = themeMatch;
          const isDark = prefix.includes('dark') && !prefix.includes('no-dark');
          const sandboxAttr = isDark ? '[data-sandbox-theme="dark"]' : '[data-sandbox-theme="light"]';

          for (const variantPrefix of [`:host(${prefix})`, `:host(${sandboxAttr})`]) {
            const hostVariantText = `${variantPrefix}${rest}`;
            if (!seen.has(hostVariantText)) {
              seen.add(hostVariantText);
              const parsedHostVariant = selectorParser().astSync(hostVariantText);
              if (parsedHostVariant.nodes[0]) {
                nextSelectors.push(parsedHostVariant.nodes[0]);
              }
            }
          }
        }
      }
    }

    root.empty();
    for (const s of nextSelectors) {
      root.append(s);
    }
  });

  return processor.processSync(selectorText);
}

/**
 * Adds a :host(...) condition to every selector in a selector list.
 * Used when scoping @media (prefers-color-scheme: dark) and its explicit [data-sandbox-theme="dark"] clone.
 */
export function scopeSelectorWithHostAttr(
  selectorText: string,
  hostAttrSelector: string,
  stripColorModeUser = false,
): string {
  const cleanedSource = stripColorModeUser ? selectorText.replace(/\[color-mode=["']?user["']?\]/g, '') : selectorText;

  const processor = selectorParser((root) => {
    const nextSelectors: Selector[] = [];
    const seen = new Set<string>();

    for (const sel of root.nodes) {
      const text = sel.toString().trim();
      if (!text) continue;

      let scopedText: string;
      if (text === ':host') {
        scopedText = `:host(${hostAttrSelector})`;
      } else if (text.startsWith(':host(')) {
        let depth = 0;
        let closeIdx = -1;
        for (let i = 5; i < text.length; i++) {
          if (text[i] === '(') depth++;
          else if (text[i] === ')') {
            depth--;
            if (depth === 0) {
              closeIdx = i;
              break;
            }
          }
        }
        if (closeIdx !== -1) {
          const inner = text.slice(6, closeIdx).trim();
          const after = text.slice(closeIdx + 1);
          scopedText = `:host(${inner}${hostAttrSelector})${after}`;
        } else {
          scopedText = `:host(${hostAttrSelector}) ${text}`;
        }
      } else if (text.startsWith(':host')) {
        scopedText = `:host(${hostAttrSelector})${text.slice(5)}`;
      } else {
        scopedText = `:host(${hostAttrSelector}) ${text}`;
      }

      if (!seen.has(scopedText)) {
        seen.add(scopedText);
        const parsed = selectorParser().astSync(scopedText);
        if (parsed.nodes[0]) {
          nextSelectors.push(parsed.nodes[0]);
        }
      }
    }

    root.empty();
    for (const s of nextSelectors) {
      root.append(s);
    }
  });

  return processor.processSync(cleanedSource);
}
