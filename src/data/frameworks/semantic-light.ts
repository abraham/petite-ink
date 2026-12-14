import type { FrameworkDefinition } from './types.ts';

export const SEMANTIC_LIGHT_FRAMEWORKS: readonly FrameworkDefinition[] = [
  {
    id: 'pico',
    name: 'Pico CSS',
    packageName: '@picocss/pico',
    stylesheetPath: 'css/pico.css',
    homepageUrl: 'https://picocss.com/',
    repoUrl: 'https://github.com/picocss/pico',
    summary:
      'Minimal CSS framework for semantic HTML with optional layout and variant classes (.grid, .secondary, .outline).',
    paradigm: 'semantic-light',
    paradigmLabel: 'Semantic + Light Classes',
    selectorStrategy:
      'Semantic HTML + ARIA hooks + modifier classes (.container, .grid, .secondary, .contrast, .outline)',
    layoutApproach: 'semantic-grid',
    layoutSummary: 'Auto-column CSS Grid via .grid plus responsive .container / .container-fluid.',
    darkMode: 'media-and-attribute',
    darkModeSummary: 'Auto prefers-color-scheme plus [data-theme="dark" | "light"] on root or subtree.',
    optionalJsNote: '0 B (pure CSS)',
    hostAdapter: {
      themeHtmlAttributes: {
        light: { 'data-theme': 'light' },
        dark: { 'data-theme': 'dark' },
      },
    },
  },
  {
    id: 'blades',
    name: 'Blades CSS',
    packageName: '@sveti/blades',
    stylesheetPath: 'css/blades.css',
    homepageUrl: 'https://blades.dev/',
    repoUrl: 'https://github.com/open-sveti/blades',
    summary:
      'Modern drop-in fork of Pico CSS with light-dark() tokens, Popover dropdowns, float labels, timelines, and opt-in compact mode.',
    paradigm: 'semantic-light',
    paradigmLabel: 'Semantic + Light Classes',
    selectorStrategy:
      'Semantic HTML + ARIA/data hooks ([data-compact], [popover]) + Pico-compatible classes (.grid, .secondary, .outline, .columns)',
    layoutApproach: 'semantic-grid',
    layoutSummary:
      'Auto-column CSS Grid (.grid), multi-column text (.columns), and responsive .container / .container-fluid.',
    darkMode: 'light-dark-fn',
    darkModeSummary:
      'Native CSS light-dark() tokens following prefers-color-scheme, with [data-theme="dark" | "light"] overrides.',
    optionalJsNote: '0 B (pure CSS)',
    hostAdapter: {
      themeHtmlAttributes: {
        light: { 'data-theme': 'light' },
        dark: { 'data-theme': 'dark' },
      },
    },
  },
  {
    id: 'oat',
    name: 'Oat',
    packageName: '@knadh/oat',
    stylesheetPath: 'oat.min.css',
    optionalJsPath: 'oat.min.js',
    homepageUrl: 'https://oat.ink/',
    repoUrl: 'https://github.com/knadh/oat',
    summary: 'Modern semantic + attribute-driven micro UI kit using CSS @layer, light-dark(), and data-variant hooks.',
    paradigm: 'semantic-light',
    paradigmLabel: 'Semantic + Light Classes',
    selectorStrategy: 'Semantic HTML + data-variant/role attributes + lightweight .card, .row, .col-*, .badge classes',
    layoutApproach: 'flex-12-col',
    layoutSummary: '12-column CSS Grid (.row / .col-N) and .container with CSS custom properties.',
    darkMode: 'light-dark-fn',
    darkModeSummary: 'Native CSS color-scheme: light dark with light-dark() tokens in @layer theme.',
    optionalJsNote: 'Optional oat.min.js for tabs/dropdowns',
    hostAdapter: {},
  },
  {
    id: 'missing',
    name: 'Missing.css',
    packageName: 'missing.css',
    stylesheetPath: 'dist/missing.css',
    optionalJsPath: 'dist/js/overflow-nav.js',
    homepageUrl: 'https://missing.style/',
    repoUrl: 'https://github.com/bigskysoftware/missing',
    summary: 'Hypermedia-friendly CSS library combining classless HTML styling with composable layout & chip classes.',
    paradigm: 'semantic-light',
    paradigmLabel: 'Semantic + Light Classes',
    selectorStrategy: 'Semantic HTML + structural classes (.box, .row, .grid, .chip, .<button>) & ARIA attributes',
    layoutApproach: 'semantic-grid',
    layoutSummary: 'CSS Grid & Flexbox primitives (.grid, .row, .sidebar-layout, main rhythm column).',
    darkMode: 'light-dark-fn',
    darkModeSummary: 'Native CSS light-dark() tokens with .-dark-theme and .-no-dark-theme root overrides.',
    optionalJsNote: '0 B core (optional JS overflow-nav)',
    hostAdapter: {
      themeHtmlClasses: {
        light: ['-no-dark-theme'],
        dark: ['-dark-theme'],
      },
    },
  },
  {
    id: 'nimble',
    name: 'Nimble.css',
    packageName: '@leftium/nimble.css',
    stylesheetPath: 'dist/nimble.css',
    homepageUrl: 'https://leftium.github.io/nimble.css/',
    repoUrl: 'https://github.com/Leftium/nimble.css',
    summary:
      'Minimal cascade-layered CSS library combining Open Props surface tokens with Pico-inspired semantic defaults and opt-in layout/button helpers.',
    paradigm: 'semantic-light',
    paradigmLabel: 'Semantic + Light Classes',
    selectorStrategy:
      'Semantic HTML in @layer nimble.* + opt-in helpers (.nc-button, .nc-join, .secondary, .outline, .grid, .bleed-*, .no-nimble)',
    layoutApproach: 'css-grid-column',
    layoutSummary:
      '3-column CSS Grid on body (60ch centered column) with .fluid, .container, .bleed-full/.bleed-wide/.bleed-edge, and auto-fit .grid.',
    darkMode: 'light-dark-fn',
    darkModeSummary:
      'Native CSS light-dark() oklch surface tokens following prefers-color-scheme, with [data-theme="dark" | "light"] overrides.',
    optionalJsNote: '0 B (pure CSS)',
    hostAdapter: {
      themeHtmlAttributes: {
        light: { 'data-theme': 'light' },
        dark: { 'data-theme': 'dark' },
      },
    },
  },
];
