import { BASELINE_FRAMEWORKS } from './frameworks/baseline.ts';
import { CLASSLESS_FRAMEWORKS } from './frameworks/classless.ts';
import { MICRO_UTILITY_FRAMEWORKS } from './frameworks/micro-utility.ts';
import {
  COMPARISON_PRESETS,
  DEFAULT_COMPARISON_IDS,
  DEFAULT_HOST_FRAMEWORK_ID,
} from './frameworks/presets.ts';
import { SEMANTIC_LIGHT_FRAMEWORKS } from './frameworks/semantic-light.ts';
import type {
  ComparisonPreset,
  DarkModeStrategy,
  FrameworkDefinition,
  FrameworkParadigm,
  HostThemeAdapter,
  LayoutApproach,
} from './frameworks/types.ts';

export {
  BASELINE_FRAMEWORKS,
  CLASSLESS_FRAMEWORKS,
  COMPARISON_PRESETS,
  DEFAULT_COMPARISON_IDS,
  DEFAULT_HOST_FRAMEWORK_ID,
  MICRO_UTILITY_FRAMEWORKS,
  SEMANTIC_LIGHT_FRAMEWORKS,
  type ComparisonPreset,
  type DarkModeStrategy,
  type FrameworkDefinition,
  type FrameworkParadigm,
  type HostThemeAdapter,
  type LayoutApproach,
};

export const FRAMEWORKS: readonly FrameworkDefinition[] = [
  ...BASELINE_FRAMEWORKS,
  ...CLASSLESS_FRAMEWORKS,
  ...SEMANTIC_LIGHT_FRAMEWORKS,
  ...MICRO_UTILITY_FRAMEWORKS,
];

export const FRAMEWORK_MAP: ReadonlyMap<string, FrameworkDefinition> = new Map(
  FRAMEWORKS.map((fw) => [fw.id, fw]),
);
