import type { SpecimenDefinition } from './types.ts';

export const formsSpecimen: SpecimenDefinition = {
  id: 'forms',
  title: 'Forms & Controls',
  category: 'Forms',
  description:
    'Text, email, password, search, file, and date inputs; selects, textareas, checkboxes, radios, switches, range sliders, and disabled, read-only, and invalid states.',
  semanticHtml: `<form onsubmit="return false">
  <fieldset>
    <legend>Account Preferences</legend>
    <p>
      <label for="spec-name">Full Name</label>
      <input id="spec-name" type="text" placeholder="Ada Lovelace" />
    </p>
    <p>
      <label for="spec-email">Email (invalid)</label>
      <input id="spec-email" type="email" value="ada@" required aria-describedby="spec-email-error" />
      <small id="spec-email-error">Enter a complete email address.</small>
    </p>
    <p>
      <label for="spec-password">Password</label>
      <input id="spec-password" type="password" value="hunter2" autocomplete="off" />
    </p>
    <p>
      <label for="spec-search">Search</label>
      <input id="spec-search" type="search" placeholder="Search frameworks" />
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
      <label for="spec-date">Start date</label>
      <input id="spec-date" type="date" value="2026-01-15" />
    </p>
    <p>
      <label for="spec-file">Avatar</label>
      <input id="spec-file" type="file" />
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
    <p>
      <label for="spec-readonly">Account ID (read-only)</label>
      <input id="spec-readonly" type="text" value="PI-2048" readonly />
    </p>
    <p>
      <label for="spec-disabled">Plan (disabled)</label>
      <input id="spec-disabled" type="text" value="Free" disabled />
    </p>
    <button type="submit">Save preferences</button>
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
    blades: {
      note: 'Uses Blades .grid, .has-float-label fields, [role="switch"], and [aria-invalid].',
      requiredClasses: ['grid', 'has-float-label'],
      requiredAttributes: ['role=switch', 'aria-invalid=true', 'aria-invalid=false'],
      html: `<form onsubmit="return false">
  <fieldset>
    <legend>Account Preferences</legend>
    <div class="grid">
      <label class="has-float-label">
        <span>Full Name</span>
        <input type="text" value="Ada Lovelace" placeholder="Ada Lovelace" aria-invalid="false" />
      </label>
      <label class="has-float-label">
        <span>Role</span>
        <select>
          <option>Systems Architect</option>
          <option>Design Engineer</option>
        </select>
      </label>
    </div>
    <label class="has-float-label">
      <span>Invalid Handle</span>
      <input type="text" value="@ada!" placeholder="@handle" aria-invalid="true" />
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
    nimble: {
      note: 'Uses Nimble .grid for side-by-side fields, [role="switch"], and [aria-invalid].',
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
    <p>
      <label><input type="checkbox" checked /> Enable telemetry</label>
      <label><input type="checkbox" role="switch" checked /> Dark appearance</label>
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
    skeleton: {
      note: 'Uses Skeleton .row / .six.columns grid, .u-full-width inputs, .label-body, and .button-primary.',
      requiredClasses: ['row', 'six', 'columns', 'u-full-width', 'label-body', 'button-primary'],
      html: `<form onsubmit="return false">
  <div class="row">
    <div class="six columns">
      <label for="skel-name">Full Name</label>
      <input class="u-full-width" id="skel-name" type="text" placeholder="Ada Lovelace" />
    </div>
    <div class="six columns">
      <label for="skel-role">Role</label>
      <select class="u-full-width" id="skel-role">
        <option>Systems Architect</option>
        <option>Design Engineer</option>
      </select>
    </div>
  </div>
  <label>
    <input type="checkbox" checked />
    <span class="label-body">Enable telemetry</span>
  </label>
  <button type="submit" class="button-primary">Save</button>
</form>`,
    },
    spectre: {
      note: 'Uses Spectre.css .form-group, .form-label, .form-input, .form-select, .form-switch, and .btn-primary.',
      requiredClasses: [
        'form-group',
        'form-label',
        'form-input',
        'form-select',
        'form-switch',
        'form-icon',
        'btn',
        'btn-primary',
      ],
      html: `<form onsubmit="return false">
  <div class="form-group">
    <label class="form-label" for="spec-spectre-name">Full Name</label>
    <input class="form-input" id="spec-spectre-name" type="text" placeholder="Ada Lovelace" />
  </div>
  <div class="form-group">
    <label class="form-label" for="spec-spectre-role">Role</label>
    <select class="form-select" id="spec-spectre-role">
      <option>Systems Architect</option>
      <option>Design Engineer</option>
    </select>
  </div>
  <div class="form-group">
    <label class="form-switch">
      <input type="checkbox" checked />
      <i class="form-icon"></i> Enable telemetry
    </label>
  </div>
  <button type="submit" class="btn btn-primary">Save</button>
</form>`,
    },
    picnic: {
      note: 'Uses Picnic CSS .flex.two grid and .checkable spans for custom checkboxes and radios.',
      requiredClasses: ['flex', 'two', 'checkable'],
      html: `<form onsubmit="return false">
  <div class="flex two">
    <label>Full Name <input type="text" placeholder="Ada Lovelace" /></label>
    <label>Role
      <select>
        <option>Systems Architect</option>
        <option>Design Engineer</option>
      </select>
    </label>
  </div>
  <p>
    <label><input type="checkbox" checked /><span class="checkable">Enable telemetry</span></label>
    <label><input type="radio" name="picnic-tier" checked /><span class="checkable">Standard</span></label>
  </p>
  <button type="submit">Save</button>
</form>`,
    },
    papercss: {
      note: 'Uses PaperCSS .form-group, .paper-check, and .btn-secondary.',
      requiredClasses: ['form-group', 'paper-check', 'btn-secondary'],
      html: `<form onsubmit="return false">
  <div class="form-group">
    <label for="paper-name">Full Name</label>
    <input id="paper-name" type="text" placeholder="Ada Lovelace" />
  </div>
  <div class="form-group">
    <label for="paper-role">Role</label>
    <select id="paper-role">
      <option>Systems Architect</option>
      <option>Design Engineer</option>
    </select>
  </div>
  <fieldset class="form-group">
    <label class="paper-check">
      <input type="checkbox" checked /> <span>Enable telemetry</span>
    </label>
  </fieldset>
  <button type="submit" class="btn-secondary">Save</button>
</form>`,
    },
  },
};
