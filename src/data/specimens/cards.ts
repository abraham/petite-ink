import type { SpecimenDefinition } from './types.ts';

export const cardsSpecimen: SpecimenDefinition = {
  id: 'cards',
  title: 'Cards & Containers',
  category: 'Cards',
  description:
    'Surface containers using semantic <article> (with <header>, nested <section>, and <footer>) and <aside> callout blocks.',
  semanticHtml: `<section>
  <article>
    <header>
      <strong>Semantic Article Card</strong>
    </header>
    <p>Classless and semantic frameworks style <code>&lt;article&gt;</code> or <code>&lt;section&gt; &gt; &lt;aside&gt;</code> as elevated surface containers with balanced padding.</p>
    <section>
      <h4>Nested Section</h4>
      <p>A section inside the card tests how frameworks handle nested containers.</p>
    </section>
    <footer>
      <small>Updated 2 hours ago</small>
    </footer>
  </article>
  <aside>
    <strong>Side Note:</strong> Bare <code>&lt;aside&gt;</code> elements act as callouts or secondary sidebars.
  </aside>
</section>`,
  idiomaticOverrides: {
    oat: {
      note: 'Uses Oat .card container and [role="alert"] callout.',
      requiredClasses: ['card'],
      requiredAttributes: ['role=alert', 'data-variant=warning'],
      html: `<div>
  <article class="card">
    <header>
      <strong>Oat .card Surface</strong>
    </header>
    <p>Styled with Oat's <code>.card</code> component class and semantic header/footer slots.</p>
    <footer>
      <small>Updated 2 hours ago</small>
    </footer>
  </article>
  <div role="alert" data-variant="warning">
    <strong>Alert:</strong> Attribute-driven callout via <code>role="alert"</code>.
  </div>
</div>`,
    },
    missing: {
      note: 'Uses Missing.css .box with .titlebar and .info/.ok callouts.',
      requiredClasses: ['box', 'titlebar', 'info'],
      html: `<div>
  <article class="box">
    <header class="titlebar">Missing.css .box Container</header>
    <p>Composable <code>.box</code> surface with a semantic <code>.titlebar</code> header.</p>
  </article>
  <aside class="box info">
    <strong>Info Box:</strong> Contextual callout using <code>.box.info</code>.
  </aside>
</div>`,
    },
    chota: {
      note: 'Uses Chota .card container and .tag badge.',
      requiredClasses: ['card', 'tag'],
      html: `<div class="card">
  <header>
    <h4>Chota .card <span class="tag">v0.9</span></h4>
  </header>
  <p>Lightweight card container using Chota's <code>.card</code> class.</p>
  <footer>
    <small>Updated 2 hours ago</small>
  </footer>
</div>`,
    },
    spectre: {
      note: 'Uses Spectre.css .card (.card-header, .card-body, .card-footer) and .toast callout.',
      requiredClasses: ['card', 'card-header', 'card-body', 'card-footer', 'toast', 'toast-primary'],
      html: `<div>
  <div class="card">
    <div class="card-header"><strong>Spectre.css .card</strong></div>
    <div class="card-body">Structured card surface using Spectre's <code>.card-*</code> slots.</div>
    <div class="card-footer"><small>Updated 2 hours ago</small></div>
  </div>
  <div class="toast toast-primary">
    <strong>Note:</strong> Contextual callout via <code>.toast.toast-primary</code>.
  </div>
</div>`,
    },
    mini: {
      note: 'Uses mini.css .card.fluid with .section and .section.dark slots.',
      requiredClasses: ['card', 'fluid', 'section', 'dark'],
      html: `<div class="card fluid">
  <div class="section dark">
    <h4>mini.css .card</h4>
  </div>
  <div class="section">
    <p>Flexible card surface composed with <code>.card.fluid</code> and <code>.section</code> blocks.</p>
  </div>
  <div class="section">
    <small>Updated 2 hours ago</small>
  </div>
</div>`,
    },
    picnic: {
      note: 'Uses Picnic CSS .card with semantic <header>, <section>, and <footer> slots.',
      requiredClasses: ['card'],
      html: `<article class="card">
  <header>
    <h3>Picnic CSS .card</h3>
  </header>
  <section>
    <p>Clean bordered card surface using Picnic's <code>.card</code> class.</p>
  </section>
  <footer>
    <small>Updated 2 hours ago</small>
  </footer>
</article>`,
    },
    papercss: {
      note: 'Uses PaperCSS .card (.card-header, .card-body, .card-title, .card-footer) and .alert-secondary.',
      requiredClasses: ['card', 'card-header', 'card-body', 'card-title', 'card-footer', 'alert', 'alert-secondary'],
      html: `<div>
  <div class="card">
    <div class="card-header">PaperCSS .card</div>
    <div class="card-body">
      <h4 class="card-title">Hand-Drawn Surface</h4>
      <p>Informal bordered card using PaperCSS's <code>.card</code> slots.</p>
    </div>
    <div class="card-footer"><small>Updated 2 hours ago</small></div>
  </div>
  <div class="alert alert-secondary">
    <strong>Note:</strong> Contextual callout via <code>.alert.alert-secondary</code>.
  </div>
</div>`,
    },
    simple: {
      note: 'Uses Simple.css .notice callout alongside <article>.',
      requiredClasses: ['notice'],
      html: `<div>
  <article>
    <h3>Semantic Article</h3>
    <p>Simple.css borders and pads every <code>&lt;article&gt;</code> and <code>&lt;aside&gt;</code> out of the box.</p>
  </article>
  <p class="notice"><strong>Notice:</strong> Styled with Simple.css's <code>.notice</code> helper class.</p>
</div>`,
    },
  },
};
