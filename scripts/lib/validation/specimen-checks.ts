import type { FrameworkDefinition } from '../../../src/data/frameworks.ts';
import { extractClassesFromHtmlSnippet } from '../../../src/data/specimens/html-classes.ts';
import type { SpecimenDefinition } from '../../../src/data/specimens.ts';
import type { ExtractedSelectorCatalog } from '../feature-detector.ts';
import type { ValidationIssue } from './types.ts';

export { extractClassesFromHtmlSnippet };

export function validateSpecimensAgainstCatalogs(
  specimens: readonly SpecimenDefinition[],
  frameworkMap: ReadonlyMap<string, FrameworkDefinition>,
  catalogsByFramework: ReadonlyMap<string, ExtractedSelectorCatalog>,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  for (const specimen of specimens) {
    for (const [frameworkId, override] of Object.entries(specimen.idiomaticOverrides)) {
      if (!frameworkMap.has(frameworkId)) {
        issues.push({
          frameworkId,
          category: 'specimen-selector',
          message: `Specimen "${specimen.id}" defines idiomatic override for unknown framework "${frameworkId}".`,
        });
        continue;
      }

      const catalog = catalogsByFramework.get(frameworkId);
      if (!catalog) continue;

      const classSet = new Set(catalog.classNames);
      const attrSet = new Set(catalog.attributeTokens);

      const htmlClasses = extractClassesFromHtmlSnippet(override.html);
      const allRequiredClasses = new Set([
        ...htmlClasses,
        ...(override.requiredClasses ?? []),
      ]);

      for (const cls of allRequiredClasses) {
        if (!classSet.has(cls)) {
          issues.push({
            frameworkId,
            category: 'specimen-selector',
            message: `Specimen "${specimen.id}" (${frameworkId}) references class ".${cls}" which is missing from ${frameworkId}'s stylesheet AST.`,
          });
        }
      }

      for (const attr of override.requiredAttributes ?? []) {
        const normalizedAttr = attr.toLowerCase();
        if (!attrSet.has(normalizedAttr)) {
          issues.push({
            frameworkId,
            category: 'specimen-selector',
            message: `Specimen "${specimen.id}" (${frameworkId}) requires attribute "[${attr}]" which is missing from ${frameworkId}'s stylesheet AST.`,
          });
        }
      }
    }
  }

  return issues;
}
