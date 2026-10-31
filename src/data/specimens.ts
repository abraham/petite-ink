import { buttonsSpecimen } from './specimens/buttons.ts';
import { cardsSpecimen } from './specimens/cards.ts';
import { dialogSpecimen } from './specimens/dialog.ts';
import { disclosureSpecimen } from './specimens/disclosure.ts';
import { formsSpecimen } from './specimens/forms.ts';
import { miniPageSpecimen } from './specimens/mini-page.ts';
import { navigationStatusSpecimen } from './specimens/navigation-status.ts';
import { tablesSpecimen } from './specimens/tables.ts';
import type { IdiomaticOverride, SpecimenDefinition } from './specimens/types.ts';
import { typographySpecimen } from './specimens/typography.ts';

export type { IdiomaticOverride, SpecimenDefinition };

export const SPECIMENS: readonly SpecimenDefinition[] = [
  typographySpecimen,
  buttonsSpecimen,
  formsSpecimen,
  tablesSpecimen,
  cardsSpecimen,
  disclosureSpecimen,
  dialogSpecimen,
  navigationStatusSpecimen,
  miniPageSpecimen,
];
