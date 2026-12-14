import { describe, expect, it } from 'vitest';
import type { ExtractedSelectorCatalog } from '../../scripts/lib/feature-detector.ts';
import { validateFrameworkCatalogAgainstContracts } from '../../scripts/lib/validation/contract-checks.ts';
import {
  extractClassesFromHtmlSnippet,
  validateSpecimensAgainstCatalogs,
} from '../../scripts/lib/validation/specimen-checks.ts';
import { validateFrameworks } from '../../scripts/validate-frameworks.ts';
import type { FrameworkDefinition } from '../../src/data/frameworks.ts';
import type { SpecimenDefinition } from '../../src/data/specimens.ts';

function framework(overrides: Partial<FrameworkDefinition> = {}): FrameworkDefinition {
  return {
    id: 'demo',
    name: 'Demo.css',
    packageName: 'demo.css',
    stylesheetPath: 'demo.css',
    homepageUrl: 'https://example.com',
    repoUrl: 'https://example.com/repo',
    summary: 'Test framework.',
    paradigm: 'classless',
    paradigmLabel: 'Pure Classless',
    selectorStrategy: 'Bare tags',
    layoutApproach: 'none',
    layoutSummary: 'None.',
    darkMode: 'media-query',
    darkModeSummary: 'Automatic.',
    optionalJsNote: '0 B',
    hostAdapter: {},
    ...overrides,
  };
}

function catalog(overrides: Partial<ExtractedSelectorCatalog> = {}): ExtractedSelectorCatalog {
  return {
    detectedDarkMode: 'media-query',
    features: {} as ExtractedSelectorCatalog['features'],
    classNames: [],
    attributeTokens: [],
    styledTags: [],
    ...overrides,
  };
}

const categories = (issues: readonly { category: string }[]): string[] => issues.map((i) => i.category);

describe('validateFrameworkCatalogAgainstContracts', () => {
  it('passes when the stylesheet matches every curated claim', () => {
    expect(validateFrameworkCatalogAgainstContracts(framework({ allowedClasses: [] }), catalog())).toEqual([]);
  });

  it('flags classes a classless framework added upstream', () => {
    const issues = validateFrameworkCatalogAgainstContracts(
      framework({ allowedClasses: ['button'] }),
      catalog({ classNames: ['button', 'card'] }),
    );
    expect(issues).toHaveLength(1);
    expect(issues[0]?.message).toContain('card');
  });

  it('flags allowed classes the stylesheet no longer has', () => {
    const issues = validateFrameworkCatalogAgainstContracts(
      framework({ allowedClasses: ['button', 'notice'] }),
      catalog({ classNames: ['button'] }),
    );
    expect(categories(issues)).toEqual(['paradigm-classes']);
    expect(issues[0]?.message).toContain('notice');
  });

  it('flags a dark mode strategy that no longer matches the stylesheet', () => {
    const issues = validateFrameworkCatalogAgainstContracts(
      framework({ darkMode: 'media-query' }),
      catalog({ detectedDarkMode: 'light-dark-fn' }),
    );
    expect(categories(issues)).toEqual(['dark-mode-contract']);
  });

  it('flags host adapter attributes and classes missing from the stylesheet', () => {
    const issues = validateFrameworkCatalogAgainstContracts(
      framework({
        hostAdapter: {
          htmlAttributes: { 'color-mode': 'user' },
          themeHtmlAttributes: { dark: { 'data-theme': 'dark' } },
          themeHtmlClasses: { light: ['theme-light'] },
          shellElementClasses: { button: ['btn'] },
        },
      }),
      catalog({ attributeTokens: ['data-theme', 'data-theme=dark'] }),
    );
    expect(categories(issues)).toEqual(['host-adapter', 'host-adapter', 'host-adapter']);
    expect(issues.map((i) => i.message).join('\n')).toMatch(/color-mode=user[\s\S]*theme-light[\s\S]*btn/);
  });
});

describe('extractClassesFromHtmlSnippet', () => {
  it('returns unique classes from single- and double-quoted attributes', () => {
    expect(
      extractClassesFromHtmlSnippet(`<a class="button primary"></a><p class='button  notice'></p><div class=""></div>`),
    ).toEqual(['button', 'primary', 'notice']);
  });
});

describe('validateSpecimensAgainstCatalogs', () => {
  const specimen = (idiomaticOverrides: SpecimenDefinition['idiomaticOverrides']): SpecimenDefinition => ({
    id: 'buttons',
    title: 'Buttons',
    category: 'Buttons',
    description: '',
    semanticHtml: '<button>Go</button>',
    idiomaticOverrides,
  });
  const frameworks = new Map([['demo', framework()]]);
  const catalogs = new Map([['demo', catalog({ classNames: ['button'], attributeTokens: ['data-variant=danger'] })]]);

  it('passes when every referenced class and attribute exists', () => {
    const issues = validateSpecimensAgainstCatalogs(
      [
        specimen({
          demo: { note: '', html: '<button class="button">Go</button>', requiredAttributes: ['data-variant=danger'] },
        }),
      ],
      frameworks,
      catalogs,
    );
    expect(issues).toEqual([]);
  });

  it('flags classes in the markup and required attributes the stylesheet lacks', () => {
    const issues = validateSpecimensAgainstCatalogs(
      [
        specimen({
          demo: {
            note: '',
            html: '<button class="button outline">Go</button>',
            requiredAttributes: ['aria-busy=true'],
          },
        }),
      ],
      frameworks,
      catalogs,
    );
    expect(categories(issues)).toEqual(['specimen-selector', 'specimen-selector']);
    expect(issues.map((i) => i.message).join('\n')).toMatch(/\.outline[\s\S]*aria-busy=true/);
  });

  it('flags overrides for unknown frameworks', () => {
    const issues = validateSpecimensAgainstCatalogs(
      [specimen({ ghost: { note: '', html: '<button>Go</button>' } })],
      frameworks,
      catalogs,
    );
    expect(issues[0]?.message).toContain('unknown framework "ghost"');
  });
});

describe('installed framework contracts', () => {
  it('match the curated framework data, specimens, and generated metrics', async () => {
    const report = await validateFrameworks();
    expect(report.issues).toEqual([]);
  });
});
