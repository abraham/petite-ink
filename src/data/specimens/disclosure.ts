import type { SpecimenDefinition } from './types.ts';

export const disclosureSpecimen: SpecimenDefinition = {
  id: 'disclosure',
  title: 'Disclosure & Overlays',
  category: 'Interactive',
  description:
    'Native interactive HTML5 <details>/<summary> accordions and inline <dialog open> boxes without JavaScript.',
  semanticHtml: `<div>
  <details open>
    <summary>How does Shadow DOM isolation work?</summary>
    <p>Each framework stylesheet is normalized so <code>:root</code> and <code>html</code> target <code>:host</code>, keeping rules strictly encapsulated.</p>
  </details>
  <details>
    <summary>Why compare Gzip and Brotli sizes?</summary>
    <p>Repetitive selector prefixes compress heavily under Brotli, making compressed transfer size the truest network metric.</p>
  </details>
</div>`,
  idiomaticOverrides: {},
};
