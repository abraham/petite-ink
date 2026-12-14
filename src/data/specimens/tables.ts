import type { SpecimenDefinition } from './types.ts';

export const tablesSpecimen: SpecimenDefinition = {
  id: 'tables',
  title: 'Data Tables',
  category: 'Tables',
  description: 'Structured tabular data with <caption>, <thead>, <tbody>, <tfoot>, and numeric alignment.',
  semanticHtml: `<table>
  <caption>Quarterly Bundle Budget</caption>
  <thead>
    <tr>
      <th scope="col">Layer</th>
      <th scope="col">Strategy</th>
      <th scope="col">Gzip</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Base Reset</td>
      <td>Bare Tag Normalization</td>
      <td>0.8 KB</td>
    </tr>
    <tr>
      <td>Typography</td>
      <td>Fluid Clamp Scale</td>
      <td>1.2 KB</td>
    </tr>
    <tr>
      <td>Forms &amp; Dialogs</td>
      <td>Native HTML5 States</td>
      <td>1.9 KB</td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <th scope="row" colspan="2">Total Budget</th>
      <td>3.9 KB</td>
    </tr>
  </tfoot>
</table>`,
  idiomaticOverrides: {
    pico: {
      note: 'Uses Pico .striped table class inside .overflow-auto.',
      requiredClasses: ['striped', 'overflow-auto'],
      html: `<div class="overflow-auto">
  <table class="striped">
    <caption>Quarterly Bundle Budget</caption>
    <thead>
      <tr>
        <th scope="col">Layer</th>
        <th scope="col">Strategy</th>
        <th scope="col">Gzip</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Base Reset</td>
        <td>Bare Tag Normalization</td>
        <td>0.8 KB</td>
      </tr>
      <tr>
        <td>Typography</td>
        <td>Fluid Clamp Scale</td>
        <td>1.2 KB</td>
      </tr>
      <tr>
        <td>Forms &amp; Dialogs</td>
        <td>Native HTML5 States</td>
        <td>1.9 KB</td>
      </tr>
    </tbody>
  </table>
</div>`,
    },
    blades: {
      note: 'Uses Blades .striped table class inside .overflow-auto.',
      requiredClasses: ['striped', 'overflow-auto'],
      html: `<div class="overflow-auto">
  <table class="striped">
    <caption>Quarterly Bundle Budget</caption>
    <thead>
      <tr>
        <th scope="col">Layer</th>
        <th scope="col">Strategy</th>
        <th scope="col">Gzip</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Base Reset</td>
        <td>Bare Tag Normalization</td>
        <td>0.8 KB</td>
      </tr>
      <tr>
        <td>Typography</td>
        <td>Fluid Clamp Scale</td>
        <td>1.2 KB</td>
      </tr>
      <tr>
        <td>Forms &amp; Dialogs</td>
        <td>Native HTML5 States</td>
        <td>1.9 KB</td>
      </tr>
    </tbody>
  </table>
</div>`,
    },
    chota: {
      note: 'Uses Chota .striped table modifier.',
      requiredClasses: ['striped'],
      html: `<table class="striped">
  <caption>Quarterly Bundle Budget</caption>
  <thead>
    <tr>
      <th scope="col">Layer</th>
      <th scope="col">Strategy</th>
      <th scope="col">Gzip</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Base Reset</td>
      <td>Bare Tag Normalization</td>
      <td>0.8 KB</td>
    </tr>
    <tr>
      <td>Typography</td>
      <td>Fluid Clamp Scale</td>
      <td>1.2 KB</td>
    </tr>
  </tbody>
</table>`,
    },
    nimble: {
      note: 'Uses Nimble .striped and .overflow-auto on the table wrapper.',
      requiredClasses: ['striped', 'overflow-auto'],
      html: `<div class="overflow-auto striped">
  <table>
    <caption>Quarterly Bundle Budget</caption>
    <thead>
      <tr>
        <th scope="col">Layer</th>
        <th scope="col">Strategy</th>
        <th scope="col">Gzip</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Base Reset</td>
        <td>Bare Tag Normalization</td>
        <td>0.8 KB</td>
      </tr>
      <tr>
        <td>Typography</td>
        <td>Fluid Clamp Scale</td>
        <td>1.2 KB</td>
      </tr>
      <tr>
        <td>Forms &amp; Dialogs</td>
        <td>Native HTML5 States</td>
        <td>1.9 KB</td>
      </tr>
    </tbody>
  </table>
</div>`,
    },
    pure: {
      note: 'Uses Pure.css .pure-table and .pure-table-striped classes.',
      requiredClasses: ['pure-table', 'pure-table-striped'],
      html: `<table class="pure-table pure-table-striped">
  <caption>Quarterly Bundle Budget</caption>
  <thead>
    <tr>
      <th scope="col">Layer</th>
      <th scope="col">Strategy</th>
      <th scope="col">Gzip</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Base Reset</td>
      <td>Bare Tag Normalization</td>
      <td>0.8 KB</td>
    </tr>
    <tr>
      <td>Typography</td>
      <td>Fluid Clamp Scale</td>
      <td>1.2 KB</td>
    </tr>
  </tbody>
</table>`,
    },
    skeleton: {
      note: 'Uses Skeleton .u-full-width on <table>.',
      requiredClasses: ['u-full-width'],
      html: `<table class="u-full-width">
  <caption>Quarterly Bundle Budget</caption>
  <thead>
    <tr>
      <th scope="col">Layer</th>
      <th scope="col">Strategy</th>
      <th scope="col">Gzip</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Base Reset</td>
      <td>Bare Tag Normalization</td>
      <td>0.8 KB</td>
    </tr>
    <tr>
      <td>Typography</td>
      <td>Fluid Clamp Scale</td>
      <td>1.2 KB</td>
    </tr>
  </tbody>
</table>`,
    },
    spectre: {
      note: 'Uses Spectre.css .table, .table-striped, and .table-hover classes.',
      requiredClasses: ['table', 'table-striped', 'table-hover'],
      html: `<table class="table table-striped table-hover">
  <caption>Quarterly Bundle Budget</caption>
  <thead>
    <tr>
      <th scope="col">Layer</th>
      <th scope="col">Strategy</th>
      <th scope="col">Gzip</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Base Reset</td>
      <td>Bare Tag Normalization</td>
      <td>0.8 KB</td>
    </tr>
    <tr>
      <td>Typography</td>
      <td>Fluid Clamp Scale</td>
      <td>1.2 KB</td>
    </tr>
  </tbody>
</table>`,
    },
    mini: {
      note: 'Uses mini.css .striped and .hoverable table modifiers.',
      requiredClasses: ['striped', 'hoverable'],
      html: `<table class="striped hoverable">
  <caption>Quarterly Bundle Budget</caption>
  <thead>
    <tr>
      <th scope="col">Layer</th>
      <th scope="col">Strategy</th>
      <th scope="col">Gzip</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Base Reset</td>
      <td>Bare Tag Normalization</td>
      <td>0.8 KB</td>
    </tr>
    <tr>
      <td>Typography</td>
      <td>Fluid Clamp Scale</td>
      <td>1.2 KB</td>
    </tr>
  </tbody>
</table>`,
    },
    papercss: {
      note: 'Uses PaperCSS .table-hover and .table-alternating modifiers.',
      requiredClasses: ['table-hover', 'table-alternating'],
      html: `<table class="table-hover table-alternating">
  <caption>Quarterly Bundle Budget</caption>
  <thead>
    <tr>
      <th scope="col">Layer</th>
      <th scope="col">Strategy</th>
      <th scope="col">Gzip</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Base Reset</td>
      <td>Bare Tag Normalization</td>
      <td>0.8 KB</td>
    </tr>
    <tr>
      <td>Typography</td>
      <td>Fluid Clamp Scale</td>
      <td>1.2 KB</td>
    </tr>
  </tbody>
</table>`,
    },
  },
};
