import type { ComparisonPreset } from './types.ts';

export const DEFAULT_COMPARISON_IDS: readonly string[] = ['modern', 'pico', 'oat', 'chota'];

export const DEFAULT_HOST_FRAMEWORK_ID = 'modern';

export const COMPARISON_PRESETS: readonly ComparisonPreset[] = [
  {
    id: 'classless-showdown',
    label: 'Pure Classless Showdown',
    description: 'Zero-class frameworks that style bare HTML5 tags directly.',
    paradigm: 'classless',
  },
  {
    id: 'semantic-weights',
    label: 'Semantic + Light Component',
    description: 'Semantic-first frameworks with light attribute/class enhancements.',
    paradigm: 'semantic-light',
  },
  {
    id: 'micro-grids',
    label: 'Micro Grids',
    description: 'Small frameworks pairing a class-based grid with styled base elements.',
    paradigm: 'micro-grid',
  },
  {
    id: 'component-kits',
    label: 'Component Kits',
    description: 'Class-based frameworks with full component libraries (cards, navbars, tooltips, modals).',
    paradigm: 'component-kit',
  },
  {
    id: 'featherweights',
    label: 'Featherweights (< 4 KB Gzip)',
    description: 'Every packaged stylesheet under 4 KB gzip, smallest first.',
    maxGzipBytes: 4096,
  },
  {
    id: 'paradigm-contrast',
    label: 'Paradigm Contrast',
    description: 'Compare Baseline vs. Pure Classless vs. Semantic+ vs. Micro Grid vs. Component Kit.',
    frameworkIds: ['browser-default', 'water', 'pico', 'pure', 'spectre'],
  },
];
