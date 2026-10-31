/** Unique class tokens used in an HTML snippet's `class` attributes. */
export function extractClassesFromHtmlSnippet(html: string): string[] {
  const found = new Set<string>();
  const classAttrRegex = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let match: RegExpExecArray | null;
  while ((match = classAttrRegex.exec(html)) !== null) {
    const rawValue = (match[1] ?? match[2] ?? '').trim();
    for (const token of rawValue.split(/\s+/)) {
      if (token) {
        found.add(token);
      }
    }
  }
  return [...found];
}
