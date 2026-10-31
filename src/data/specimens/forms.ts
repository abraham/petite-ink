import type { SpecimenDefinition } from './types.ts';

export const formsSpecimen: SpecimenDefinition = {
  id: 'forms',
  title: 'Forms & Controls',
  category: 'Forms',
  description:
    'Text inputs, selects, textareas, fieldsets, checkboxes, radios, range sliders, switches, and validation states.',
  semanticHtml: `<form onsubmit="return false">
  <fieldset>
    <legend>Account Preferences</legend>
    <p>
      <label for="spec-name">Full Name</label>
      <input id="spec-name" type="text" placeholder="Ada Lovelace" />
    </p>
    <p>
      <label for="spec-role">Role</label>
      <select id="spec-role">
        <option>Systems Architect</option>
        <option>Design Engineer</option>
        <option>Compiler Writer</option>
      </select>
    </p>
    <p>
      <label for="spec-bio">Notes</label>
      <textarea id="spec-bio" rows="2" placeholder="Optional notes..."></textarea>
    </p>
    <p>
      <label><input type="checkbox" checked /> Enable telemetry</label>
      <label><input type="checkbox" role="switch" checked /> Dark appearance</label>
    </p>
    <p>
      <label><input type="radio" name="tier" checked /> Standard</label>
      <label><input type="radio" name="tier" /> Priority</label>
    </p>
    <p>
      <label for="spec-range">Threshold</label>
      <input id="spec-range" type="range" min="0" max="100" value="65" />
    </p>
  </fieldset>
</form>`,
  idiomaticOverrides: {
    pico: {
      note: 'Uses Pico .grid for side-by-side fields, [role="switch"], and [aria-invalid].',
      requiredClasses: ['grid'],
      requiredAttributes: ['role=switch', 'aria-invalid=true', 'aria-invalid=false'],
      html: `<form onsubmit="return false">
  <fieldset>
    <legend>Account Preferences</legend>
    <div class="grid">
      <label>
        Full Name
        <input type="text" value="Ada Lovelace" aria-invalid="false" />
      </label>
      <label>
        Role
        <select>
          <option>Systems Architect</option>
          <option>Design Engineer</option>
        </select>
      </label>
    </div>
    <label>
      Invalid Handle
      <input type="text" value="@ada!" aria-invalid="true" />
    </label>
    <fieldset>
      <label><input type="checkbox" checked /> Enable telemetry</label>
      <label><input type="checkbox" role="switch" checked /> Dark appearance</label>
    </fieldset>
  </fieldset>
</form>`,
    },
    oat: {
      note: 'Uses Oat [data-field], [data-hint], [role="switch"], and [aria-invalid="true"].',
      requiredAttributes: ['data-field', 'data-hint', 'role=switch', 'aria-invalid=true'],
      html: `<form onsubmit="return false">
  <fieldset>
    <legend>Account Preferences</legend>
    <div data-field>
      <label for="oat-name">Full Name</label>
      <input id="oat-name" type="text" placeholder="Ada Lovelace" />
      <small data-hint>Displayed on public artifacts.</small>
    </div>
    <div data-field>
      <label for="oat-err">Handle</label>
      <input id="oat-err" type="text" value="invalid handle" aria-invalid="true" />
    </div>
    <p>
      <label><input type="checkbox" role="switch" checked /> Enable notifications</label>
    </p>
  </fieldset>
</form>`,
    },
    pure: {
      note: 'Uses Pure.css .pure-form, .pure-form-stacked, .pure-checkbox, and .pure-button-primary.',
      requiredClasses: ['pure-form', 'pure-form-stacked', 'pure-checkbox', 'pure-button', 'pure-button-primary'],
      html: `<form class="pure-form pure-form-stacked" onsubmit="return false">
  <fieldset>
    <legend>Account Preferences</legend>
    <label for="pure-name">Full Name</label>
    <input id="pure-name" type="text" placeholder="Ada Lovelace" />
    <label for="pure-role">Role</label>
    <select id="pure-role">
      <option>Systems Architect</option>
      <option>Design Engineer</option>
    </select>
    <label class="pure-checkbox">
      <input type="checkbox" checked /> Enable telemetry
    </label>
    <button type="submit" class="pure-button pure-button-primary">Save</button>
  </fieldset>
</form>`,
    },
  },
};
