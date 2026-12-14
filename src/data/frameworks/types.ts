export type FrameworkParadigm = 'baseline' | 'classless' | 'semantic-light' | 'micro-utility';

export type DarkModeStrategy =
  | 'none'
  | 'attribute'
  | 'class'
  | 'color-scheme'
  | 'media-query'
  | 'media-and-attribute'
  | 'media-and-class'
  | 'light-dark-fn';

export type LayoutApproach = 'none' | 'centered-column' | 'css-grid-column' | 'semantic-grid' | 'flex-12-col';

export interface HostThemeAdapter {
  /** Root attributes to set on <html> when this framework styles the host site */
  readonly htmlAttributes?: Readonly<Record<string, string>>;
  /** Root attributes to set on <html> specifically in dark or light mode */
  readonly themeHtmlAttributes?: {
    readonly light?: Readonly<Record<string, string>>;
    readonly dark?: Readonly<Record<string, string>>;
  };
  /** Classes to add to <html> when this framework styles the host site */
  readonly themeHtmlClasses?: {
    readonly light?: readonly string[];
    readonly dark?: readonly string[];
  };
  /** Element selector -> classes to add on the host shell (e.g. button -> pure-button) */
  readonly shellElementClasses?: Readonly<Record<string, readonly string[]>>;
}

export interface FrameworkDefinition {
  readonly id: string;
  readonly name: string;
  readonly packageName: string | null;
  readonly stylesheetPath: string | null;
  readonly optionalJsPath?: string;
  readonly homepageUrl: string;
  readonly repoUrl: string;
  readonly summary: string;
  readonly paradigm: FrameworkParadigm;
  readonly paradigmLabel: string;
  readonly selectorStrategy: string;
  readonly layoutApproach: LayoutApproach;
  readonly layoutSummary: string;
  readonly darkMode: DarkModeStrategy;
  readonly darkModeSummary: string;
  readonly optionalJsNote: string;
  /**
   * For `classless` or `baseline` frameworks, the exact set of class selectors
   * permitted in the upstream stylesheet. Any unexpected class fails validation.
   */
  readonly allowedClasses?: readonly string[];
  /** Declarative adapter for when this framework styles the comparison site itself */
  readonly hostAdapter: HostThemeAdapter;
}

export interface ComparisonPreset {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly frameworkIds?: readonly string[];
  /** Selects every packaged framework under this measured gzip size instead of a fixed list. */
  readonly maxGzipBytes?: number;
}
