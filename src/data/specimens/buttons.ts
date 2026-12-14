import type { SpecimenDefinition } from './types.ts';

export const buttonsSpecimen: SpecimenDefinition = {
  id: 'buttons',
  title: 'Buttons & Actions',
  category: 'Buttons',
  description:
    'Primary, secondary, outline, danger, disabled, and loading action states across <button>, <input type="submit">, <a role="button">, and button groups.',
  semanticHtml: `<div>
  <p>
    <button type="button">Primary Button</button>
    <input type="submit" value="Submit Input" />
    <input type="reset" value="Reset Input" />
    <button type="button" disabled>Disabled</button>
  </p>
  <p>
    <a href="#action" role="button">Anchor Role Button</a>
    <button type="button" aria-busy="true">Loading</button>
  </p>
  <div role="group" aria-label="Text alignment">
    <button type="button" aria-pressed="true">Left</button>
    <button type="button" aria-pressed="false">Center</button>
    <button type="button" aria-pressed="false">Right</button>
  </div>
</div>`,
  idiomaticOverrides: {
    pico: {
      note: 'Uses Pico .secondary, .contrast, .outline classes and [aria-busy="true"].',
      requiredClasses: ['secondary', 'contrast', 'outline'],
      requiredAttributes: ['role=button', 'aria-busy=true'],
      html: `<div>
  <p>
    <button type="button">Primary</button>
    <button type="button" class="secondary">Secondary</button>
    <button type="button" class="contrast">Contrast</button>
    <button type="button" class="outline">Outline</button>
    <button type="button" disabled>Disabled</button>
  </p>
  <p>
    <a href="#action" role="button" class="secondary outline">Anchor Button</a>
    <button type="button" aria-busy="true">Processing</button>
  </p>
</div>`,
    },
    blades: {
      note: 'Uses Blades .secondary, .contrast, .outline classes and [aria-busy="true"].',
      requiredClasses: ['secondary', 'contrast', 'outline'],
      requiredAttributes: ['role=button', 'aria-busy=true'],
      html: `<div>
  <p>
    <button type="button">Primary</button>
    <button type="button" class="secondary">Secondary</button>
    <button type="button" class="contrast">Contrast</button>
    <button type="button" class="outline">Outline</button>
    <button type="button" disabled>Disabled</button>
  </p>
  <p>
    <a href="#action" role="button" class="secondary outline">Anchor Button</a>
    <button type="button" aria-busy="true">Processing</button>
  </p>
</div>`,
    },
    oat: {
      note: 'Uses Oat data-variant="secondary|danger" and .outline / .ghost / .small modifiers.',
      requiredClasses: ['outline', 'ghost', 'small'],
      requiredAttributes: ['data-variant=secondary', 'data-variant=danger', 'aria-busy=true'],
      html: `<div>
  <p>
    <button type="button">Primary</button>
    <button type="button" data-variant="secondary">Secondary</button>
    <button type="button" data-variant="danger">Danger</button>
    <button type="button" class="outline">Outline</button>
    <button type="button" class="ghost small">Ghost Small</button>
    <button type="button" disabled>Disabled</button>
  </p>
  <p>
    <button type="button" aria-busy="true">Loading</button>
  </p>
</div>`,
    },
    missing: {
      note: 'Uses Missing.css .<button> and semantic color tokens (.ok, .warn, .bad, .info).',
      requiredClasses: ['<button>', 'ok', 'warn', 'bad', 'info'],
      html: `<div>
  <p>
    <button type="button" class="info">Primary Info</button>
    <button type="button" class="ok">Success</button>
    <button type="button" class="warn">Warning</button>
    <button type="button" class="bad">Danger</button>
    <button type="button" disabled>Disabled</button>
  </p>
  <p>
    <a href="#action" class="<button>">Anchor .&lt;button&gt;</a>
  </p>
</div>`,
    },
    nimble: {
      note: 'Uses Nimble .secondary, .outline, .nc-button, .nc-join, and [aria-busy="true"].',
      requiredClasses: ['secondary', 'outline', 'nc-button', 'nc-join'],
      requiredAttributes: ['aria-busy=true'],
      html: `<div>
  <p>
    <button type="button">Primary</button>
    <button type="button" class="secondary">Secondary</button>
    <button type="button" class="outline">Outline</button>
    <button type="button" class="secondary outline">Secondary Outline</button>
    <button type="button" disabled>Disabled</button>
  </p>
  <p>
    <a href="#action" class="nc-button outline">Anchor .nc-button</a>
    <button type="button" aria-busy="true">Processing</button>
  </p>
  <div class="nc-join" role="group" aria-label="Text alignment">
    <button type="button">Left</button>
    <button type="button" class="outline">Center</button>
    <button type="button" class="outline">Right</button>
  </div>
</div>`,
    },
    chota: {
      note: 'Uses Chota .button with .primary, .secondary, .dark, .error, .success, and .outline.',
      requiredClasses: ['button', 'primary', 'secondary', 'error', 'outline', 'clear'],
      html: `<div>
  <p>
    <button type="button" class="button primary">Primary</button>
    <button type="button" class="button secondary">Secondary</button>
    <button type="button" class="button error">Error</button>
    <button type="button" class="button outline">Outline</button>
    <button type="button" class="button clear">Clear</button>
    <button type="button" class="button" disabled>Disabled</button>
  </p>
</div>`,
    },
    milligram: {
      note: 'Uses Milligram .button, .button-outline, and .button-clear classes.',
      requiredClasses: ['button', 'button-outline', 'button-clear'],
      html: `<div>
  <p>
    <button type="button" class="button">Default</button>
    <button type="button" class="button button-outline">Outline</button>
    <button type="button" class="button button-clear">Clear</button>
    <button type="button" class="button" disabled>Disabled</button>
  </p>
</div>`,
    },
    pure: {
      note: 'Uses Pure.css .pure-button, .pure-button-primary, and .pure-button-disabled.',
      requiredClasses: ['pure-button', 'pure-button-primary', 'pure-button-disabled'],
      html: `<div>
  <p>
    <button type="button" class="pure-button pure-button-primary">Primary</button>
    <button type="button" class="pure-button">Default</button>
    <button type="button" class="pure-button pure-button-disabled" disabled>Disabled</button>
  </p>
</div>`,
    },
    skeleton: {
      note: 'Uses Skeleton .button-primary and .button classes on buttons and links.',
      requiredClasses: ['button', 'button-primary'],
      html: `<div>
  <p>
    <button type="button" class="button-primary">Primary</button>
    <button type="button">Default</button>
    <a href="#action" class="button">Anchor .button</a>
    <button type="button" disabled>Disabled</button>
  </p>
</div>`,
    },
    spectre: {
      note: 'Uses Spectre.css .btn variants (.btn-primary, .btn-success, .btn-error, .btn-link), .loading, and .btn-group.',
      requiredClasses: ['btn', 'btn-primary', 'btn-success', 'btn-error', 'btn-link', 'loading', 'btn-group'],
      html: `<div>
  <p>
    <button type="button" class="btn btn-primary">Primary</button>
    <button type="button" class="btn">Default</button>
    <button type="button" class="btn btn-success">Success</button>
    <button type="button" class="btn btn-error">Error</button>
    <button type="button" class="btn btn-link">Link</button>
    <button type="button" class="btn" disabled>Disabled</button>
    <button type="button" class="btn btn-primary loading">Loading</button>
  </p>
  <div class="btn-group">
    <button type="button" class="btn btn-primary">Left</button>
    <button type="button" class="btn">Center</button>
    <button type="button" class="btn">Right</button>
  </div>
</div>`,
    },
    mini: {
      note: 'Uses mini.css .primary, .secondary, .tertiary, .inverse, .button, and .button-group classes.',
      requiredClasses: ['primary', 'secondary', 'tertiary', 'inverse', 'button', 'button-group'],
      html: `<div>
  <p>
    <button type="button" class="primary">Primary</button>
    <button type="button" class="secondary">Secondary</button>
    <button type="button" class="tertiary">Tertiary</button>
    <button type="button" class="inverse">Inverse</button>
    <button type="button" disabled>Disabled</button>
    <a href="#action" class="button">Anchor .button</a>
  </p>
  <div class="button-group">
    <button type="button" class="primary">Left</button>
    <button type="button">Center</button>
    <button type="button">Right</button>
  </div>
</div>`,
    },
    picnic: {
      note: 'Uses Picnic CSS .success, .warning, .error, .pseudo, and .button classes.',
      requiredClasses: ['success', 'warning', 'error', 'pseudo', 'button'],
      html: `<div>
  <p>
    <button type="button">Primary</button>
    <button type="button" class="success">Success</button>
    <button type="button" class="warning">Warning</button>
    <button type="button" class="error">Error</button>
    <button type="button" class="pseudo">Pseudo</button>
    <button type="button" disabled>Disabled</button>
    <a href="#action" class="button">Anchor .button</a>
  </p>
</div>`,
    },
    papercss: {
      note: 'Uses PaperCSS .btn-primary, .btn-secondary, .btn-success, .btn-warning, .btn-danger, and .paper-btn.',
      requiredClasses: ['btn-primary', 'btn-secondary', 'btn-success', 'btn-warning', 'btn-danger', 'paper-btn'],
      html: `<div>
  <p>
    <button type="button" class="btn-primary">Primary</button>
    <button type="button" class="btn-secondary">Secondary</button>
    <button type="button" class="btn-success">Success</button>
    <button type="button" class="btn-warning">Warning</button>
    <button type="button" class="btn-danger">Danger</button>
    <button type="button" disabled>Disabled</button>
    <a href="#action" class="paper-btn">Anchor .paper-btn</a>
  </p>
</div>`,
    },
    simple: {
      note: 'Uses Simple.css .button class on anchor link alongside native <button>.',
      requiredClasses: ['button'],
      html: `<div>
  <p>
    <button type="button">Primary Button</button>
    <input type="submit" value="Submit Input" />
    <button type="button" disabled>Disabled</button>
    <a href="#action" class="button">Anchor .button</a>
  </p>
</div>`,
    },
  },
};
