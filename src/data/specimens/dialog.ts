import type { SpecimenDefinition } from './types.ts';

export const dialogSpecimen: SpecimenDefinition = {
  id: 'dialog',
  title: 'Dialog',
  category: 'Interactive',
  description:
    'An open <dialog> with a header, body, and actions. Some frameworks render it as a full-screen modal overlay.',
  sandboxMinHeight: '22rem',
  semanticHtml: `<div>
  <p>Page content behind the dialog.</p>
  <dialog open>
    <article>
      <header>
        <h3>Delete this comparison?</h3>
      </header>
      <p>The selected frameworks and presets will be cleared. This can't be undone.</p>
      <footer>
        <form method="dialog">
          <button value="cancel">Cancel</button>
          <button value="confirm">Delete</button>
        </form>
      </footer>
    </article>
  </dialog>
</div>`,
  idiomaticOverrides: {
    pico: {
      note: 'Uses Pico rel="prev" close button and .secondary for the cancel action.',
      requiredClasses: ['secondary'],
      requiredAttributes: ['rel=prev'],
      html: `<div>
  <p>Page content behind the dialog.</p>
  <dialog open>
    <article>
      <header>
        <button aria-label="Close" rel="prev"></button>
        <h3>Delete this comparison?</h3>
      </header>
      <p>The selected frameworks and presets will be cleared. This can't be undone.</p>
      <footer>
        <form method="dialog">
          <button class="secondary" value="cancel">Cancel</button>
          <button value="confirm">Delete</button>
        </form>
      </footer>
    </article>
  </dialog>
</div>`,
    },
    blades: {
      note: 'Uses Blades rel="prev" close button and .secondary for the cancel action.',
      requiredClasses: ['secondary'],
      requiredAttributes: ['rel=prev'],
      html: `<div>
  <p>Page content behind the dialog.</p>
  <dialog open>
    <article>
      <header>
        <button aria-label="Close" rel="prev"></button>
        <h3>Delete this comparison?</h3>
      </header>
      <p>The selected frameworks and presets will be cleared. This can't be undone.</p>
      <footer>
        <form method="dialog">
          <button class="secondary" value="cancel">Cancel</button>
          <button value="confirm">Delete</button>
        </form>
      </footer>
    </article>
  </dialog>
</div>`,
    },
  },
};
