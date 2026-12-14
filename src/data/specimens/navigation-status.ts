import type { SpecimenDefinition } from './types.ts';

export const navigationStatusSpecimen: SpecimenDefinition = {
  id: 'navigation-status',
  title: 'Navigation & Status',
  category: 'Navigation',
  description:
    'Semantic <nav> bars with links and an action, determinate and indeterminate <progress> bars, and <meter> gauges.',
  semanticHtml: `<div>
  <nav aria-label="Specimen navigation">
    <ul>
      <li><strong>Petite Ink</strong></li>
    </ul>
    <ul>
      <li><a href="#overview" aria-current="page">Overview</a></li>
      <li><a href="#matrix">Matrix</a></li>
      <li><a href="#specimens">Specimens</a></li>
      <li><button type="button">Sign in</button></li>
    </ul>
  </nav>
  <p>
    <label>Build Progress <progress value="72" max="100">72%</progress></label>
  </p>
  <p>
    <label>Waiting for CI <progress>Pending</progress></label>
  </p>
  <p>
    <label>Compression Ratio <meter min="0" max="100" low="30" high="80" optimum="90" value="84">84%</meter></label>
  </p>
</div>`,
  idiomaticOverrides: {
    oat: {
      note: 'Adds Oat .badge variants alongside <nav> and <progress>.',
      requiredClasses: ['badge'],
      requiredAttributes: ['data-variant=success', 'data-variant=warning'],
      html: `<div>
  <p>
    <span class="badge">Default Badge</span>
    <span class="badge" data-variant="success">Verified</span>
    <span class="badge" data-variant="warning">Pending</span>
  </p>
  <p>
    <label>Build Progress <progress value="72" max="100">72%</progress></label>
  </p>
</div>`,
    },
    missing: {
      note: 'Uses Missing.css .navbar and .chip status badges.',
      requiredClasses: ['navbar', 'chip', 'ok', 'warn'],
      html: `<div>
  <nav class="navbar" aria-label="Specimen navigation">
    <strong>Petite Ink</strong>
    <a href="#overview" aria-current="page">Overview</a>
    <a href="#specimens">Specimens</a>
    <span class="chip ok">Stable</span>
    <span class="chip warn">3.1 KB</span>
  </nav>
  <p>
    <label>Build Progress <progress value="72" max="100">72%</progress></label>
  </p>
</div>`,
    },
    chota: {
      note: 'Uses Chota .nav, .nav-left, .nav-right, and .tag classes.',
      requiredClasses: ['nav', 'nav-left', 'nav-right', 'brand', 'tag'],
      html: `<div>
  <nav class="nav">
    <div class="nav-left">
      <a class="brand" href="#overview">Petite Ink</a>
    </div>
    <div class="nav-right">
      <a href="#matrix">Matrix</a>
      <span class="tag">3.2 KB</span>
    </div>
  </nav>
  <p>
    <label>Build Progress <progress value="72" max="100">72%</progress></label>
  </p>
</div>`,
    },
    pure: {
      note: 'Uses Pure.css .pure-menu and .pure-menu-horizontal navigation.',
      requiredClasses: [
        'pure-menu',
        'pure-menu-horizontal',
        'pure-menu-heading',
        'pure-menu-list',
        'pure-menu-item',
        'pure-menu-link',
      ],
      html: `<div>
  <div class="pure-menu pure-menu-horizontal">
    <a href="#overview" class="pure-menu-heading pure-menu-link">Petite Ink</a>
    <ul class="pure-menu-list">
      <li class="pure-menu-item"><a href="#matrix" class="pure-menu-link">Matrix</a></li>
      <li class="pure-menu-item"><a href="#specimens" class="pure-menu-link">Specimens</a></li>
    </ul>
  </div>
</div>`,
    },
    spectre: {
      note: 'Uses Spectre.css .navbar, .navbar-section, .navbar-brand, and .label badges.',
      requiredClasses: [
        'navbar',
        'navbar-section',
        'navbar-brand',
        'btn',
        'btn-link',
        'label',
        'label-primary',
        'label-success',
      ],
      html: `<div>
  <header class="navbar">
    <section class="navbar-section">
      <a href="#overview" class="navbar-brand">Petite Ink</a>
      <a href="#matrix" class="btn btn-link">Matrix</a>
      <a href="#specimens" class="btn btn-link">Specimens</a>
    </section>
    <section class="navbar-section">
      <span class="label label-primary">Flexbox</span>
      <span class="label label-success">Stable</span>
    </section>
  </header>
  <p>
    <label>Build Progress <progress value="72" max="100">72%</progress></label>
  </p>
</div>`,
    },
    mini: {
      note: 'Uses mini.css <header> bar with .logo, .button links, and .tag badges.',
      requiredClasses: ['logo', 'button', 'tag'],
      html: `<div>
  <header>
    <a href="#overview" class="logo">Petite Ink</a>
    <a href="#matrix" class="button">Matrix</a>
    <a href="#specimens" class="button">Specimens</a>
  </header>
  <p>
    <span class="tag">v3.0</span>
    <label>Build Progress <progress value="72" max="100">72%</progress></label>
  </p>
</div>`,
    },
    picnic: {
      note: 'Uses Picnic CSS .label status badges (.success, .warning) alongside <progress>.',
      requiredClasses: ['label', 'success', 'warning'],
      html: `<div>
  <p>
    <span class="label">Default</span>
    <span class="label success">Verified</span>
    <span class="label warning">7.2 KB</span>
  </p>
  <p>
    <label>Build Progress <progress value="72" max="100">72%</progress></label>
  </p>
</div>`,
    },
    papercss: {
      note: 'Uses PaperCSS .badge variants (.secondary, .success, .warning) alongside <progress>.',
      requiredClasses: ['badge', 'secondary', 'success', 'warning'],
      html: `<div>
  <p>
    <span class="badge">Default</span>
    <span class="badge secondary">Sketchy</span>
    <span class="badge success">Verified</span>
    <span class="badge warning">10.5 KB</span>
  </p>
  <p>
    <label>Build Progress <progress value="72" max="100">72%</progress></label>
  </p>
</div>`,
    },
  },
};
