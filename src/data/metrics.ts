import type { ByteMetrics, FrameworkMetricsEntry } from '../../scripts/lib/metrics-analyzer.ts';
import { FRAMEWORKS, type ComparisonPreset } from './frameworks.ts';
import generated from './generated-metrics.json' with { type: 'json' };

export type { ByteMetrics, FrameworkMetricsEntry };

// JSON imports infer tuples as number[]; build-frameworks.ts writes this file from FrameworkMetricsEntry.
const metricsById = generated.frameworks as unknown as Readonly<Record<string, FrameworkMetricsEntry>>;

export function frameworkMetrics(id: string): FrameworkMetricsEntry | undefined {
  return metricsById[id];
}

export function presetFrameworkIds(preset: ComparisonPreset): readonly string[] {
  const { frameworkIds, paradigm, maxGzipBytes } = preset;
  if (frameworkIds) {
    return frameworkIds;
  }
  const matches = FRAMEWORKS.filter((fw) => fw.packageName !== null && (!paradigm || fw.paradigm === paradigm));
  if (maxGzipBytes === undefined) {
    return matches.map((fw) => fw.id);
  }
  return matches
    .flatMap((fw) => {
      const gzip = frameworkMetrics(fw.id)?.sizes.gzipBytes;
      return gzip !== undefined && gzip < maxGzipBytes ? [{ id: fw.id, gzip }] : [];
    })
    .sort((a, b) => a.gzip - b.gzip)
    .map(({ id }) => id);
}

export function formatBytes(bytes: number): string {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
}
