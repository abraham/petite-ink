import type { SpecimenDefinition } from './types.ts';

export const miniPageSpecimen: SpecimenDefinition = {
  id: 'mini-page',
  title: 'Full Mini-Page Specimen',
  category: 'Mini-Page',
  description:
    'Complete miniature document combining <header>, <nav>, <main>, <article>, <aside>, <form>, and <footer> to evaluate overall cohesion.',
  semanticHtml: `<div>
  <header>
    <nav>
      <strong>Ink Journal</strong>
      <a href="#essays">Essays</a>
      <a href="#notes">Notes</a>
    </nav>
    <h1>On Minimalist Stylesheets</h1>
    <p>Evaluating how far semantic HTML5 goes before reaching for utility classes.</p>
  </header>
  <main>
    <article>
      <h2>The Classless Proposition</h2>
      <p>When markup is authored cleanly with <code>&lt;main&gt;</code>, <code>&lt;article&gt;</code>, and <code>&lt;aside&gt;</code>, a 3 KB stylesheet can deliver complete typographic hierarchy and dark mode.</p>
      <aside>
        <strong>Tip:</strong> Switch between Strict Semantic and Idiomatic modes to inspect markup differences.
      </aside>
    </article>
    <section>
      <h3>Subscribe to Release Notes</h3>
      <form onsubmit="return false">
        <label for="mini-email">Email Address</label>
        <input id="mini-email" type="email" placeholder="reader@example.com" />
        <button type="submit">Subscribe</button>
      </form>
    </section>
  </main>
  <footer>
    <small>Published under MIT License • Zero runtime dependencies</small>
  </footer>
</div>`,
  idiomaticOverrides: {},
};
