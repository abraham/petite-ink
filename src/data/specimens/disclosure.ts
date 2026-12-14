import type { SpecimenDefinition } from './types.ts';

export const disclosureSpecimen: SpecimenDefinition = {
  id: 'disclosure',
  title: 'Disclosure & Tooltips',
  category: 'Interactive',
  description:
    'Native <details>/<summary> accordions and tooltips, which work without JavaScript.',
  semanticHtml: `<div>
  <details open>
    <summary>How does Shadow DOM isolation work?</summary>
    <p>Each framework stylesheet is normalized so <code>:root</code> and <code>html</code> target <code>:host</code>, keeping rules strictly encapsulated.</p>
  </details>
  <details>
    <summary>Why compare Gzip and Brotli sizes?</summary>
    <p>Repetitive selector prefixes compress heavily under Brotli, making compressed transfer size the truest network metric.</p>
  </details>
  <p>Hover <abbr title="Shadow DOM isolates styles per framework">this abbreviation</abbr> for a native tooltip.</p>
</div>`,
  idiomaticOverrides: {
    pico: {
      note: 'Uses Pico [data-tooltip] with [data-placement] for CSS-only tooltips.',
      requiredAttributes: ['data-tooltip', 'data-placement=bottom'],
      html: `<div>
  <details open>
    <summary>How does Shadow DOM isolation work?</summary>
    <p>Each framework stylesheet is normalized so <code>:root</code> and <code>html</code> target <code>:host</code>, keeping rules strictly encapsulated.</p>
  </details>
  <details>
    <summary>Why compare Gzip and Brotli sizes?</summary>
    <p>Repetitive selector prefixes compress heavily under Brotli, making compressed transfer size the truest network metric.</p>
  </details>
  <p>Hover <span data-tooltip="Shadow DOM isolates styles per framework" data-placement="bottom">this phrase</span> for a styled tooltip.</p>
</div>`,
    },
    blades: {
      note: 'Uses Blades [data-tooltip] with [data-placement] for CSS-only tooltips.',
      requiredAttributes: ['data-tooltip', 'data-placement=bottom'],
      html: `<div>
  <details open>
    <summary>How does Shadow DOM isolation work?</summary>
    <p>Each framework stylesheet is normalized so <code>:root</code> and <code>html</code> target <code>:host</code>, keeping rules strictly encapsulated.</p>
  </details>
  <details>
    <summary>Why compare Gzip and Brotli sizes?</summary>
    <p>Repetitive selector prefixes compress heavily under Brotli, making compressed transfer size the truest network metric.</p>
  </details>
  <p>Hover <span data-tooltip="Shadow DOM isolates styles per framework" data-placement="bottom">this phrase</span> for a styled tooltip.</p>
</div>`,
    },
  },
};
