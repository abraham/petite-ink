import type { FrameworkDefinition } from '../data/frameworks.ts';
import type { ForcedScheme } from './host-adapter.ts';

export type ColorSchemePreference = 'system' | ForcedScheme;

export const COLOR_SCHEME_PREFERENCES: readonly ColorSchemePreference[] = ['system', 'light', 'dark'];

/** Whether the framework's unmodified stylesheet can be forced into `scheme` regardless of the OS setting. */
export function canForceScheme(fw: FrameworkDefinition, scheme: ForcedScheme): boolean {
  // Baselines set no colors, so the color-scheme property alone switches UA colors.
  if (fw.paradigm === 'baseline' || fw.darkMode === 'light-dark-fn' || fw.darkMode === 'color-scheme') {
    return true;
  }
  if (fw.darkMode === 'none') {
    return scheme === 'light';
  }
  const { themeHtmlAttributes, themeHtmlClasses } = fw.hostAdapter;
  return Boolean(themeHtmlAttributes?.[scheme] ?? themeHtmlClasses?.[scheme]);
}

export function unsupportedSchemeMessage(fw: FrameworkDefinition, scheme: ForcedScheme): string {
  return fw.darkMode === 'none'
    ? `${fw.name} has no ${scheme} theme.`
    : `${fw.name} can't force a ${scheme} theme; it follows your OS setting.`;
}
