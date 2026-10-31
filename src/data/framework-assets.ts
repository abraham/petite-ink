export type StylesheetVariant = 'raw' | 'sandbox';

export function frameworkStylesheetHref(frameworkId: string, variant: StylesheetVariant): string {
  return `${import.meta.env.BASE_URL}frameworks/${encodeURIComponent(frameworkId)}.${variant}.css`;
}
