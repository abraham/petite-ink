import type { FrameworkDefinition } from '../../../src/data/frameworks.ts';
import type { ExtractedSelectorCatalog } from '../feature-detector.ts';
import type { ValidationIssue } from './types.ts';

export function validateFrameworkCatalogAgainstContracts(
  fw: FrameworkDefinition,
  catalog: ExtractedSelectorCatalog,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const classSet = new Set(catalog.classNames);
  const attrSet = new Set(catalog.attributeTokens);

  if (fw.allowedClasses !== undefined) {
    const allowedSet = new Set(fw.allowedClasses);
    const unexpected = catalog.classNames.filter((c) => !allowedSet.has(c));
    if (unexpected.length > 0) {
      issues.push({
        frameworkId: fw.id,
        category: 'paradigm-classes',
        message: `Unexpected class selectors in ${fw.paradigm} framework "${fw.id}": ${unexpected.join(', ')}`,
      });
    }
    const missingAllowed = fw.allowedClasses.filter((c) => !classSet.has(c));
    if (missingAllowed.length > 0) {
      issues.push({
        frameworkId: fw.id,
        category: 'paradigm-classes',
        message: `Allowed classes listed for "${fw.id}" no longer exist in stylesheet AST: ${missingAllowed.join(', ')}`,
      });
    }
  }

  if (catalog.detectedDarkMode !== fw.darkMode) {
    issues.push({
      frameworkId: fw.id,
      category: 'dark-mode-contract',
      message: `Dark mode contract mismatch for "${fw.id}": declared "${fw.darkMode}", but AST detected "${catalog.detectedDarkMode}".`,
    });
  }

  const { hostAdapter } = fw;
  if (hostAdapter.htmlAttributes) {
    for (const [attr, val] of Object.entries(hostAdapter.htmlAttributes)) {
      const token = `${attr.toLowerCase()}=${val}`;
      if (!attrSet.has(token) && !attrSet.has(attr.toLowerCase())) {
        issues.push({
          frameworkId: fw.id,
          category: 'host-adapter',
          message: `Host adapter htmlAttribute "${token}" does not exist in "${fw.id}" stylesheet AST.`,
        });
      }
    }
  }
  if (hostAdapter.themeHtmlAttributes) {
    for (const modeAttrs of [
      hostAdapter.themeHtmlAttributes.light,
      hostAdapter.themeHtmlAttributes.dark,
    ]) {
      if (!modeAttrs) continue;
      for (const [attr, val] of Object.entries(modeAttrs)) {
        const token = `${attr.toLowerCase()}=${val}`;
        if (!attrSet.has(token) && !attrSet.has(attr.toLowerCase())) {
          issues.push({
            frameworkId: fw.id,
            category: 'host-adapter',
            message: `Host adapter themeHtmlAttribute "${token}" does not exist in "${fw.id}" stylesheet AST.`,
          });
        }
      }
    }
  }
  if (hostAdapter.themeHtmlClasses) {
    for (const modeClasses of [
      hostAdapter.themeHtmlClasses.light,
      hostAdapter.themeHtmlClasses.dark,
    ]) {
      if (!modeClasses) continue;
      for (const cls of modeClasses) {
        if (!classSet.has(cls)) {
          issues.push({
            frameworkId: fw.id,
            category: 'host-adapter',
            message: `Host adapter themeHtmlClass ".${cls}" does not exist in "${fw.id}" stylesheet AST.`,
          });
        }
      }
    }
  }
  if (hostAdapter.shellElementClasses) {
    for (const classes of Object.values(hostAdapter.shellElementClasses)) {
      for (const cls of classes) {
        if (!classSet.has(cls)) {
          issues.push({
            frameworkId: fw.id,
            category: 'host-adapter',
            message: `Host adapter shellElementClass ".${cls}" does not exist in "${fw.id}" stylesheet AST.`,
          });
        }
      }
    }
  }

  return issues;
}
