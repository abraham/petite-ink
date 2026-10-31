import selectorParser, { type Selector } from 'postcss-selector-parser';
import { transformSingleSelector } from './segment-transform.ts';

const NEEDS_SELECTOR_NORMALIZATION =
  /(^|[\s>+~(,:])(html|body|:root|:host|\.(holiday-css-dark|holiday-css-light|-dark-theme|-no-dark-theme))($|[\s>+~),:.[#])|\[data-theme\b/i;

export function normalizeSelectorList(selectorText: string): string {
  if (!NEEDS_SELECTOR_NORMALIZATION.test(selectorText)) {
    return selectorText;
  }
  const processor = selectorParser((root) => {
    const seen = new Set<string>();
    const nextSelectors: Selector[] = [];

    for (const sel of root.nodes) {
      const transformed = transformSingleSelector(sel);
      const rawText = transformed.toString().trim();
      const text = rawText.replace(
        /:host\(:not\(\[data-theme=["']?dark["']?\]\)\)/g,
        ':host(:not([data-theme=dark]):not([data-sandbox-theme="dark"]))',
      );
      if (text && !seen.has(text)) {
        seen.add(text);
        const parsedNode =
          text === rawText ? transformed : selectorParser().astSync(text).nodes[0];
        if (parsedNode) {
          nextSelectors.push(parsedNode);
        }
      }

      const themeMatch =
        /^(\[data-theme=["']?(dark|light)["']?\]|\.(holiday-css-dark|holiday-css-light|dark|-dark-theme|-no-dark-theme))(?=$|[\s>+~:])/.exec(
          text,
        );
      if (themeMatch?.[1]) {
        const prefix = themeMatch[1];
        const rest = text.slice(prefix.length);
        const isDark = prefix.includes('dark') && !prefix.includes('no-dark');
        const sandboxAttr = isDark
          ? '[data-sandbox-theme="dark"]'
          : '[data-sandbox-theme="light"]';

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
  const cleanedSource = stripColorModeUser
    ? selectorText.replace(/\[color-mode=["']?user["']?\]/g, '')
    : selectorText;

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
