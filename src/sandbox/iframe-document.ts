import { frameworkStylesheetHref } from '../data/framework-assets.ts';
import type { FrameworkDefinition } from '../data/frameworks.ts';
import { canForceScheme } from '../host/color-scheme.ts';
import type { ForcedScheme } from '../host/host-adapter.ts';
import { SANDBOX_GUTTER } from './stylesheets.ts';

function escapeAttribute(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function rootAttributes(fw: FrameworkDefinition, theme: ForcedScheme | null): string {
  const { htmlAttributes, themeHtmlAttributes, themeHtmlClasses } = fw.hostAdapter;
  const forced = theme !== null && canForceScheme(fw, theme) ? theme : null;
  const attributes: Record<string, string> = {
    lang: 'en',
    ...htmlAttributes,
    ...(forced ? themeHtmlAttributes?.[forced] : undefined),
  };
  const classes = forced ? (themeHtmlClasses?.[forced] ?? []) : [];
  if (classes.length > 0) {
    attributes['class'] = classes.join(' ');
  }
  return Object.entries(attributes)
    .map(([name, value]) => ` ${name}="${escapeAttribute(value)}"`)
    .join('');
}

/** A standalone document that loads the framework's unmodified stylesheet. */
export function buildSandboxSrcdoc(
  fw: FrameworkDefinition,
  bodyHtml: string,
  theme: ForcedScheme | null,
): string {
  const href = new URL(frameworkStylesheetHref(fw.id, 'raw'), location.href).href;
  return [
    '<!doctype html>',
    `<html${rootAttributes(fw, theme)}>`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    // Layered, so any root padding the framework sets still wins.
    `<style>@layer petite-frame { html { padding: ${SANDBOX_GUTTER}; } }</style>`,
    `<link rel="stylesheet" href="${escapeAttribute(href)}">`,
    '</head>',
    `<body>${bodyHtml}</body>`,
    '</html>',
  ].join('');
}
