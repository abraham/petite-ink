import type { SpecimenDefinition } from './types.ts';

export const typographySpecimen: SpecimenDefinition = {
  id: 'typography',
  title: 'Typography & Prose',
  category: 'Typography',
  description:
    'Headings h1–h6, lead paragraphs, inline text semantics, lists, blockquotes, preformatted code, and thematic breaks.',
  semanticHtml: `<article>
  <h1>Typographic Scale &amp; Rhythm</h1>
  <p>A well-crafted minimalist stylesheet establishes vertical rhythm, comfortable measure, and clear hierarchy from bare HTML tags alone.</p>
  <h2>Section Heading (H2)</h2>
  <p>Inline semantics include <strong>strong emphasis</strong>, <em>italic stress</em>, <mark>highlighted text</mark>, <abbr title="Cascading Style Sheets">CSS</abbr>, <code>inline.code()</code>, <small>fine print</small>, H<sub>2</sub>O, E = mc<sup>2</sup>, and keyboard shortcuts like <kbd>⌘</kbd> + <kbd>K</kbd>.</p>
  <h3>Subsection Heading (H3)</h3>
  <ul>
    <li>Unordered list item</li>
    <li>Item with a <a href="#nested">link</a>
      <ul>
        <li>Nested item</li>
      </ul>
    </li>
  </ul>
  <ol>
    <li>First ordered step</li>
    <li>Second ordered step</li>
  </ol>
  <h4>Minor Heading (H4)</h4>
  <blockquote>
    <p>“Perfection is achieved, not when there is nothing more to add, but when there is nothing left to take away.”</p>
    <footer>— Antoine de Saint-Exupéry</footer>
  </blockquote>
  <h5>Small Heading (H5)</h5>
  <pre><code>:root {
  color-scheme: light dark;
  max-width: 70ch;
}</code></pre>
  <hr />
  <h6>Smallest Heading (H6)</h6>
  <dl>
    <dt>Measure</dt>
    <dd>The length of a line of text.</dd>
  </dl>
</article>`,
  idiomaticOverrides: {},
};
