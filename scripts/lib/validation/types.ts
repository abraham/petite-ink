export interface ValidationIssue {
  readonly frameworkId: string;
  readonly category:
    | 'package-resolution'
    | 'paradigm-classes'
    | 'dark-mode-contract'
    | 'host-adapter'
    | 'specimen-selector'
    | 'metrics-drift';
  readonly message: string;
}

export interface ValidationReport {
  readonly ok: boolean;
  readonly issues: readonly ValidationIssue[];
}
