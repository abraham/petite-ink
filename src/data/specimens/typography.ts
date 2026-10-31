import type { SpecimenDefinition } from './types.ts';

export const typographySpecimen: SpecimenDefinition = {
  id: 'typography',
  title: 'Typography & Prose',
  category: 'Typography',
  description:
    'Headings, lead paragraphs, inline text semantics (<mark>, <kbd>, <code>, <abbr>), blockquotes, and preformatted code.',
  semanticHtml: `<article>
  <h1>Typographic Scale &amp; Rhythm</h1>
  <p>A well-crafted minimalist stylesheet establishes vertical rhythm, comfortable measure, and clear hierarchy from bare HTML tags alone.</p>
  <h2>Section Heading (H2)</h2>
  <p>Inline semantics include <strong>strong emphasis</strong>, <em>italic stress</em>, <mark>highlighted text</mark>, <abbr title="Cascading Style Sheets">CSS</abbr>, <code>inline.code()</code>, and keyboard shortcuts like <kbd>⌘</kbd> + <kbd>K</kbd>.</p>
  <blockquote>
    <p>“Perfection is achieved, not when there is nothing more to add, but when there is nothing left to take away.”</p>
    <footer>— Antoine de Saint-Exupéry</footer>
  </blockquote>
  <pre><code>:root {
  color-scheme: light dark;
  max-width: 70ch;
}</code></pre>
</article>`,
  idiomaticOverrides: {},
};
