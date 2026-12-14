import type { FrameworkParadigm } from './types.ts';

export const PARADIGM_LABELS: Readonly<Record<FrameworkParadigm, string>> = {
  baseline: 'Baseline Reference',
  classless: 'Pure Classless',
  'semantic-light': 'Semantic + Light Classes',
  'micro-grid': 'Micro Grid + Base',
  'component-kit': 'Component Kit',
};
