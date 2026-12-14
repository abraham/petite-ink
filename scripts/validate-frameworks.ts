import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { FRAMEWORKS, FRAMEWORK_MAP } from '../src/data/frameworks.ts';
import { SPECIMENS } from '../src/data/specimens.ts';
import type { ExtractedSelectorCatalog } from './lib/feature-detector.ts';
import {
  analyzeFrameworkCss,
  measureAssetByteSizes,
  type ByteMetrics,
  type FrameworkMetricsEntry,
} from './lib/metrics-analyzer.ts';
import { validateFrameworkCatalogAgainstContracts } from './lib/validation/contract-checks.ts';
import { validateSpecimensAgainstCatalogs } from './lib/validation/specimen-checks.ts';
import type { ValidationIssue, ValidationReport } from './lib/validation/types.ts';

export { validateFrameworkCatalogAgainstContracts, type ValidationIssue, type ValidationReport };

export async function validateFrameworks(
  rootDir: string = resolve(import.meta.dirname, '..'),
): Promise<ValidationReport> {
  const issues: ValidationIssue[] = [];
  const catalogsByFramework = new Map<string, ExtractedSelectorCatalog>();
  const computedMetrics: Record<string, FrameworkMetricsEntry> = {};

  for (const fw of FRAMEWORKS) {
    let rawCss = '';
    let jsSizes: ByteMetrics | undefined;
    let version = 'living';
    let license = 'WHATWG';

    if (fw.packageName !== null && fw.stylesheetPath !== null) {
      const pkgJsonPath = resolve(rootDir, 'node_modules', fw.packageName, 'package.json');
      const cssPath = resolve(rootDir, 'node_modules', fw.packageName, fw.stylesheetPath);

      try {
        const pkgJsonRaw = await readFile(pkgJsonPath, 'utf8');
        const pkgJson = JSON.parse(pkgJsonRaw) as {
          version?: unknown;
          license?: unknown;
        };
        if (typeof pkgJson.version !== 'string' || !pkgJson.version) {
          issues.push({
            frameworkId: fw.id,
            category: 'package-resolution',
            message: `Missing "version" in ${pkgJsonPath}`,
          });
        } else {
          version = pkgJson.version;
        }
        if (typeof pkgJson.license === 'string' && pkgJson.license) {
          license = pkgJson.license;
        }
      } catch (err) {
        issues.push({
          frameworkId: fw.id,
          category: 'package-resolution',
          message: `Cannot read package.json for "${fw.packageName}": ${String(err)}`,
        });
        continue;
      }

      try {
        rawCss = await readFile(cssPath, 'utf8');
      } catch (err) {
        issues.push({
          frameworkId: fw.id,
          category: 'package-resolution',
          message: `Cannot read stylesheet "${fw.stylesheetPath}" in "${fw.packageName}": ${String(err)}`,
        });
        continue;
      }

      if (fw.optionalJsPath) {
        const jsPath = resolve(rootDir, 'node_modules', fw.packageName, fw.optionalJsPath);
        try {
          jsSizes = measureAssetByteSizes(await readFile(jsPath, 'utf8'));
        } catch (err) {
          issues.push({
            frameworkId: fw.id,
            category: 'package-resolution',
            message: `Cannot read optional JS "${fw.optionalJsPath}" in "${fw.packageName}": ${String(err)}`,
          });
        }
      }
    }

    const analysis = analyzeFrameworkCss(rawCss, fw.id);
    catalogsByFramework.set(fw.id, analysis.catalog);
    computedMetrics[fw.id] = {
      id: fw.id,
      version,
      license,
      ...analysis.metrics,
      ...(jsSizes ? { jsSizes } : {}),
    };

    issues.push(...validateFrameworkCatalogAgainstContracts(fw, analysis.catalog));
  }

  issues.push(...validateSpecimensAgainstCatalogs(SPECIMENS, FRAMEWORK_MAP, catalogsByFramework));

  const metricsPath = resolve(rootDir, 'src/data/generated-metrics.json');
  try {
    const existingRaw = await readFile(metricsPath, 'utf8');
    const existingParsed = JSON.parse(existingRaw) as {
      frameworks?: Record<string, FrameworkMetricsEntry>;
    };
    const expectedJson = JSON.stringify({ frameworks: computedMetrics }, null, 2);
    const actualJson = JSON.stringify({ frameworks: existingParsed.frameworks ?? {} }, null, 2);
    if (expectedJson !== actualJson) {
      issues.push({
        frameworkId: 'all',
        category: 'metrics-drift',
        message:
          'src/data/generated-metrics.json is out of sync with installed packages. Run `node scripts/build-frameworks.ts` to update.',
      });
    }
  } catch {
    issues.push({
      frameworkId: 'all',
      category: 'metrics-drift',
      message:
        'src/data/generated-metrics.json does not exist or is invalid JSON. Run `node scripts/build-frameworks.ts`.',
    });
  }

  return {
    ok: issues.length === 0,
    issues,
  };
}

if (import.meta.main) {
  const report = await validateFrameworks();
  if (!report.ok) {
    for (const issue of report.issues) {
      console.error(`[${issue.category}] (${issue.frameworkId}): ${issue.message}`);
    }
    process.exitCode = 1;
  } else {
    console.log(`Validated ${FRAMEWORKS.length} frameworks and ${SPECIMENS.length} specimens with 0 issues.`);
  }
}
