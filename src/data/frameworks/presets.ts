import type { ComparisonPreset } from './types.ts';

export const DEFAULT_COMPARISON_IDS: readonly string[] = [
  'water',
  'pico',
  'oat',
  'chota',
];

export const DEFAULT_HOST_FRAMEWORK_ID = 'pico';

export const COMPARISON_PRESETS: readonly ComparisonPreset[] = [
  {
    id: 'classless-showdown',
    label: 'Pure Classless Showdown',
    description: 'Zero-class frameworks that style bare HTML5 tags directly.',
    frameworkIds: ['water', 'simple', 'sakura', 'mvp', 'newcss', 'holiday', 'pico-classless'],
  },
  {
    id: 'semantic-weights',
    label: 'Semantic + Light Component',
    description: 'Semantic-first frameworks with light attribute/class enhancements.',
    frameworkIds: ['pico', 'oat', 'missing', 'chota'],
  },
  {
    id: 'featherweights',
    label: 'Featherweights (< 4 KB Gzip)',
    description: 'Ultra-compact stylesheets with the smallest transfer footprints.',
    frameworkIds: ['modern-normalize', 'newcss', 'sakura', 'milligram', 'water', 'chota'],
  },
  {
    id: 'paradigm-contrast',
    label: 'Paradigm Contrast',
    description: 'Compare Baseline vs. Pure Classless vs. Semantic+ vs. Micro-Component.',
    frameworkIds: ['browser-default', 'water', 'pico', 'oat', 'pure'],
  },
];
