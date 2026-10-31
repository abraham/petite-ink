export interface IdiomaticOverride {
  readonly html: string;
  readonly note: string;
  /** Classes referenced in the idiomatic override that must exist in the framework AST */
  readonly requiredClasses?: readonly string[];
  /** Attribute selectors referenced in the idiomatic override that must exist in the framework AST */
  readonly requiredAttributes?: readonly string[];
}

export interface SpecimenDefinition {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly description: string;
  /** Pure zero-class semantic HTML5 markup fed into every framework in Strict Semantic Mode */
  readonly semanticHtml: string;
  /** Room for out-of-flow content, such as a fixed-position modal overlay, that adds no height. */
  readonly sandboxMinHeight?: string;
  /** Optional per-framework idiomatic markup overrides used in Idiomatic Mode */
  readonly idiomaticOverrides: Readonly<Record<string, IdiomaticOverride>>;
}
