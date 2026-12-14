import type { FrameworkDefinition } from './types.ts';

export const COMPONENT_KIT_FRAMEWORKS: readonly FrameworkDefinition[] = [
  {
    id: 'spectre',
    name: 'Spectre.css',
    packageName: 'spectre.css',
    stylesheetPath: 'dist/spectre.css',
    homepageUrl: 'https://picturepan2.github.io/spectre/',
    repoUrl: 'https://github.com/picturepan2/spectre',
    summary:
      'Lightweight Flexbox CSS framework with rich component classes (.btn, .card, .form-*, .table, .navbar, .toast).',
    paradigm: 'component-kit',
    selectorStrategy:
      'Normalized base typography + explicit component classes (.btn, .form-input, .table, .card, .navbar, .columns)',
    layoutSummary: '12-column responsive Flexbox grid (.container, .columns, .column, .col-1..12).',
    darkMode: 'none',
    darkModeSummary: 'Light-only hardcoded palette (#5755d9 primary, #3b4351 text).',
    optionalJsNote: '0 B',
    hostAdapter: {
      shellElementClasses: {
        button: ['btn'],
        table: ['table', 'table-striped'],
      },
    },
  },
  {
    id: 'mini',
    name: 'mini.css',
    packageName: 'mini.css',
    stylesheetPath: 'dist/mini-default.css',
    homepageUrl: 'https://minicss.org/',
    repoUrl: 'https://github.com/Chalarangelo/mini.css',
    summary:
      'Minimal, responsive, custom-property-driven CSS framework with Flexbox grid, cards, drawers, and flavors.',
    paradigm: 'component-kit',
    selectorStrategy:
      'Styled HTML tags + concise classes (.primary, .secondary, .card, .button-group, .striped, .row/.col-*)',
    layoutSummary: '12-column Flexbox grid (.container, .row, .col-sm/md/lg-1..12) with responsive spacing utilities.',
    darkMode: 'none',
    darkModeSummary: 'Ships separate flavor builds (mini-dark.css, mini-nord.css) rather than prefers-color-scheme.',
    optionalJsNote: '0 B',
    hostAdapter: {},
  },
  {
    id: 'picnic',
    name: 'Picnic CSS',
    packageName: 'picnic',
    stylesheetPath: 'picnic.css',
    homepageUrl: 'https://picnicss.com/',
    repoUrl: 'https://github.com/franciscop/picnic',
    summary:
      'Lightweight CSS library with semantic element defaults, CSS-only modals/tabs/tooltips, and a responsive flex grid.',
    paradigm: 'component-kit',
    selectorStrategy:
      'Styled HTML tags + concise classes (.button, .success, .warning, .error, .card, .label, .checkable, .flex)',
    layoutSummary:
      'Responsive Flexbox grid (.flex, .one..twelve, .half/.third/.fourth, breakpoint suffixes -500..-2000).',
    darkMode: 'none',
    darkModeSummary: 'Light-only hardcoded palette (#0074d9 primary, #111 text).',
    optionalJsNote: '0 B',
    hostAdapter: {},
  },
  {
    id: 'papercss',
    name: 'PaperCSS',
    packageName: 'papercss',
    stylesheetPath: 'dist/paper.css',
    homepageUrl: 'https://www.getpapercss.com/',
    repoUrl: 'https://github.com/papercss/papercss',
    summary:
      'Hand-drawn, informal CSS framework with sketchy borders, Flexbox grid, cards, alerts, and html.dark theme.',
    paradigm: 'component-kit',
    selectorStrategy:
      'Hand-drawn element defaults + component classes (.paper-btn, .btn-*, .card, .alert, .badge, .row/.col-*)',
    layoutSummary: '12-column Flexbox grid (.row, .col, .col-1..12, .col-fill) with responsive breakpoints.',
    darkMode: 'class',
    darkModeSummary: 'Opt-in dark palette via .dark class on <html> overriding CSS custom properties.',
    optionalJsNote: '0 B',
    hostAdapter: {
      themeHtmlClasses: {
        light: [],
        dark: ['dark'],
      },
    },
  },
];
