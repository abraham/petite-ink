import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

export interface BuildFrameworksOptions {
  readonly check?: boolean;
}

export async function buildFrameworks(_options: BuildFrameworksOptions = {}): Promise<void> {
  const outputDir = resolve(import.meta.dirname, '../public/frameworks');
  await mkdir(outputDir, { recursive: true });
}

if (import.meta.main) {
  const check = process.argv.includes('--check');
  await buildFrameworks({ check });
}
