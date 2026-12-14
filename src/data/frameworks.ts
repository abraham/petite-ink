import { BASELINE_FRAMEWORKS } from './frameworks/baseline.ts';
import { CLASSLESS_FRAMEWORKS } from './frameworks/classless.ts';
import { COMPONENT_KIT_FRAMEWORKS } from './frameworks/component-kit.ts';
import { MICRO_GRID_FRAMEWORKS } from './frameworks/micro-grid.ts';
import { PARADIGM_LABELS } from './frameworks/paradigms.ts';
import { COMPARISON_PRESETS, DEFAULT_COMPARISON_IDS, DEFAULT_HOST_FRAMEWORK_ID } from './frameworks/presets.ts';
import { SEMANTIC_LIGHT_FRAMEWORKS } from './frameworks/semantic-light.ts';
import type {
  ComparisonPreset,
  DarkModeStrategy,
  FrameworkDefinition,
  FrameworkParadigm,
  HostThemeAdapter,
} from './frameworks/types.ts';

export {
  BASELINE_FRAMEWORKS,
  CLASSLESS_FRAMEWORKS,
  COMPARISON_PRESETS,
  COMPONENT_KIT_FRAMEWORKS,
  DEFAULT_COMPARISON_IDS,
  DEFAULT_HOST_FRAMEWORK_ID,
  MICRO_GRID_FRAMEWORKS,
  PARADIGM_LABELS,
  SEMANTIC_LIGHT_FRAMEWORKS,
  type ComparisonPreset,
  type DarkModeStrategy,
  type FrameworkDefinition,
  type FrameworkParadigm,
  type HostThemeAdapter,
};

export const FRAMEWORKS: readonly FrameworkDefinition[] = [
  ...BASELINE_FRAMEWORKS,
  ...CLASSLESS_FRAMEWORKS,
  ...SEMANTIC_LIGHT_FRAMEWORKS,
  ...MICRO_GRID_FRAMEWORKS,
  ...COMPONENT_KIT_FRAMEWORKS,
];

export const FRAMEWORK_MAP: ReadonlyMap<string, FrameworkDefinition> = new Map(FRAMEWORKS.map((fw) => [fw.id, fw]));
