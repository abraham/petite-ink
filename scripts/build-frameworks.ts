import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { FRAMEWORKS, type FrameworkDefinition } from '../src/data/frameworks.ts';
import { normalizeCssForSandbox, SANDBOX_DOCUMENT_CSS } from './lib/css-normalizer.ts';
import {
  analyzeFrameworkCss,
  measureAssetByteSizes,
  type ByteMetrics,
  type FrameworkMetricsEntry,
} from './lib/metrics-analyzer.ts';
import { fetchReleaseDate } from './lib/release-date.ts';
import { validateFrameworks } from './validate-frameworks.ts';

export interface BuildFrameworksOptions {
  readonly check?: boolean;
  readonly rootDir?: string;
}

export interface GeneratedMetricsFile {
  readonly frameworks: Readonly<Record<string, FrameworkMetricsEntry>>;
}

async function readJson<T>(filePath: string): Promise<T | undefined> {
  try {
    return JSON.parse(await readFile(filePath, 'utf8')) as T;
  } catch {
    return undefined;
  }
}

async function writeOrVerifyFile(
  filePath: string,
  expectedContent: string,
  check: boolean,
  driftedFiles: string[],
): Promise<void> {
  if (check) {
    try {
      const actual = await readFile(filePath, 'utf8');
      if (actual !== expectedContent) {
        driftedFiles.push(filePath);
      }
    } catch {
      driftedFiles.push(filePath);
    }
    return;
  }
  await writeFile(filePath, expectedContent, 'utf8');
}

export async function buildFrameworks(options: BuildFrameworksOptions = {}): Promise<GeneratedMetricsFile> {
  const check = options.check ?? false;
  const rootDir = options.rootDir ?? resolve(import.meta.dirname, '..');
  const outputDir = resolve(rootDir, 'public/frameworks');
  const dataDir = resolve(rootDir, 'src/data');

  if (!check) {
    await mkdir(outputDir, { recursive: true });
    await mkdir(dataDir, { recursive: true });
  }

  const metricsJsonPath = resolve(dataDir, 'generated-metrics.json');
  const previous = await readJson<GeneratedMetricsFile>(metricsJsonPath);
  const lockfile = await readJson<{ packages?: Record<string, { resolved?: string }> }>(
    resolve(rootDir, 'package-lock.json'),
  );
  const releaseDates = new Map<string, Promise<string | undefined>>();

  // Release dates need the network, so reuse the committed date until the installed version changes.
  const releaseDate = (fw: FrameworkDefinition, packageName: string, version: string): Promise<string | undefined> => {
    const prior = previous?.frameworks[fw.id];
    if (prior?.version === version && prior.released) {
      return Promise.resolve(prior.released);
    }
    const key = `${packageName}@${version}`;
    let date = releaseDates.get(key);
    if (!date) {
      const resolved = lockfile?.packages?.[`node_modules/${packageName}`]?.resolved;
      date = fetchReleaseDate(packageName, version, resolved).catch((error: unknown) => {
        console.warn(`Skipping release date for ${key}: ${error instanceof Error ? error.message : String(error)}`);
        return undefined;
      });
      releaseDates.set(key, date);
    }
    return date;
  };

  const frameworksMetrics: Record<string, FrameworkMetricsEntry> = {};
  const allHoistedAtRules: string[] = [];
  const driftedFiles: string[] = [];

  for (const fw of FRAMEWORKS) {
    let rawCss = '';
    let jsSizes: ByteMetrics | undefined;
    let version = 'living';
    let released: string | undefined;
    let license = 'WHATWG';

    if (fw.packageName !== null && fw.stylesheetPath !== null) {
      const pkgJsonPath = resolve(rootDir, 'node_modules', fw.packageName, 'package.json');
      const cssPath = resolve(rootDir, 'node_modules', fw.packageName, fw.stylesheetPath);

      const pkgJson = JSON.parse(await readFile(pkgJsonPath, 'utf8')) as {
        version: string;
        license?: string;
      };
      version = pkgJson.version;
      released = await releaseDate(fw, fw.packageName, version);
      license = pkgJson.license ?? 'MIT';
      rawCss = await readFile(cssPath, 'utf8');
      if (fw.optionalJsPath) {
        const jsPath = resolve(rootDir, 'node_modules', fw.packageName, fw.optionalJsPath);
        jsSizes = measureAssetByteSizes(await readFile(jsPath, 'utf8'));
      }
    }

    const { metrics } = analyzeFrameworkCss(rawCss, fw.id);
    const { sandboxCss, hoistedAtRules } = normalizeCssForSandbox(rawCss, fw.id);

    for (const rule of hoistedAtRules) {
      if (!allHoistedAtRules.includes(rule)) {
        allHoistedAtRules.push(rule);
      }
    }

    frameworksMetrics[fw.id] = {
      id: fw.id,
      version,
      ...(released ? { released } : {}),
      license,
      ...metrics,
      ...(jsSizes ? { jsSizes } : {}),
    };

    // Stylesheets are gitignored build output, so --check has nothing committed to compare them to.
    if (!check) {
      await writeFile(resolve(outputDir, `${fw.id}.raw.css`), rawCss, 'utf8');
      await writeFile(resolve(outputDir, `${fw.id}.sandbox.css`), sandboxCss, 'utf8');
    }
  }

  if (!check) {
    const hoistedContent = `${[SANDBOX_DOCUMENT_CSS, ...allHoistedAtRules].join('\n\n')}\n`;
    await writeFile(resolve(outputDir, 'hoisted.css'), hoistedContent, 'utf8');
  }

  const generatedPayload: GeneratedMetricsFile = {
    frameworks: frameworksMetrics,
  };
  const metricsJsonContent = `${JSON.stringify(generatedPayload, null, 2)}\n`;
  await writeOrVerifyFile(metricsJsonPath, metricsJsonContent, check, driftedFiles);

  if (check && driftedFiles.length > 0) {
    throw new Error(
      `Generated metrics are out of date:\n  - ${driftedFiles.join('\n  - ')}\nRun \`node scripts/build-frameworks.ts\` to regenerate.`,
    );
  }

  const validation = await validateFrameworks(rootDir);
  if (!validation.ok) {
    const formatted = validation.issues.map((i) => `[${i.category}] (${i.frameworkId}): ${i.message}`).join('\n  - ');
    throw new Error(`Framework contract validation failed:\n  - ${formatted}`);
  }

  return generatedPayload;
}

if (import.meta.main) {
  const check = process.argv.includes('--check');
  const result = await buildFrameworks({ check });
  const count = Object.keys(result.frameworks).length;
  console.log(
    check
      ? `Verified ${count} frameworks (--check) with 0 drift or contract issues.`
      : `Built ${count} frameworks (.raw.css, .sandbox.css, generated-metrics.json).`,
  );
}
