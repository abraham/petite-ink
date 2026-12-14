# Petite Ink — Micro, Minimalist & Semantic CSS Framework Comparator

## 1. Vision & Core Concepts

**Petite Ink** is a static, zero-backend interactive workbench for comparing **micro, minimalist, classless, and semantic CSS frameworks** side by side.

It has three defining mechanics:

1. **Live Multi-Framework Comparison Tray**: Users add, remove, reorder, and filter frameworks in an active comparison set (synced to URL query parameters like `?compare=pico,water,oat,sakura&host=pico`).
2. **Isolated Component & Template Sandboxes**: Every component specimen (buttons, forms, tables, dialogs, accordions, cards, typography) renders simultaneously across all selected frameworks inside strict style-isolated containers so frameworks never bleed into one another.
3. **Global "Meta-Theme" Host Switcher**: A global selector in the header dynamically swaps the CSS framework styling **the Petite Ink comparison site itself**, letting users experience each framework as a real application shell while browsing the comparison.

---

## 2. Candidate Framework Roster

Frameworks are grouped by architectural philosophy so users can compare like-for-like or contrast paradigms:

| Tier / Philosophy                         | Candidate Frameworks                                                                                                                           | Key Characteristics                                                                                                              |
| :---------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------- |
| **Pure Classless**                        | `Water.css`, `New.css`, `Sakura`, `MVP.css`, `Simple.css`, `Holiday.css`, `awsm.css`, `Marx`, `Bahunya`, `Tacit`, `Almond.CSS`, `Concrete.css` | Zero classes required; styles bare HTML5 tags (`<main>`, `<article>`, `<nav>`, `<form>`, `<table>`) directly.                    |
| **Semantic + Light Attributes / Classes** | `Pico CSS`, `Oat`, `Missing.css`, `Bedrocss`                                                                                                   | Semantic HTML first, augmented with optional `role="button"`, `[data-theme]`, or minimal layout helpers (`.grid`, `.container`). |
| **Micro Utility / Minimal Component**     | `Chota`, `Milligram`, `Pure.css`, `Skeleton`, `Spectre.css`, `Mini.css`, `Miligram`, `Picnic CSS`, `Papercss`                                  | Sub-10 KB footprint; lightweight `.button`, `.card`, `.row`/`.col` classes alongside clean base element defaults.                |
| **Baseline Reference**                    | `Browser Default (UA)`, `modern-normalize`                                                                                                     | Control group showing unstyled user-agent rendering and normalized bare HTML.                                                    |

---

## 3. Architecture & Technical Stack

- **Target Runtime — Node 26 (Native TypeScript Execution)**:
  - Targets **Node.js 26** (`"engines": { "node": ">=26.0.0" }`, `.nvmrc` set to `26`).
  - All build and analysis scripts (`node scripts/build-frameworks.ts`) run **directly under Node 26's built-in type stripping** with zero runtime transpiler dependencies (`tsx`, `ts-node`, or `jiti` are not needed).
  - `tsconfig.json` enforces `"erasableSyntaxOnly": true`, `"verbatimModuleSyntax": true`, `"allowImportingTsExtensions": true`, `"noEmit": true`, and `"types": ["node"]` so every `.ts` script is guaranteed compatible with Node 26 native type stripping.
- **Static Site Generator / Bundler**: **Astro** or **Vite** with **TypeScript**.
  - Generates a 100% static build (`dist/`) served by **Firebase Hosting**.
  - Build-time Node 26 pipeline extracts exact byte sizes, AST metrics, and pre-processes framework stylesheets from pinned npm packages.
- **Deployment & Supply-Chain Security — Firebase Hosting + `abraham/firebase-wif` + `github/gh-actions-lock`**:
  - Deployed to **Firebase Hosting** (`firebase.json` pointing `"public": "dist"`) from GitHub Actions using keyless Workload Identity Federation (OIDC) via [`abraham/firebase-wif`](https://github.com/abraham/firebase-wif) (no `FIREBASE_TOKEN` or service account keys).
  - All GitHub Actions workflows are pinned and verified with [`github/gh-actions-lock`](https://github.com/github/gh-actions-lock) (`gh actions-lock` writing `.github/workflows/actions.lock` and verified in CI via `gh actions-lock --verify`).
- **Zero-Interference Host Layout (`petite-shell.css`)**:
  - Written exclusively with `:where([data-shell="..."])` at `(0,0,0)` specificity so whichever framework is chosen as the **Global Host Theme** wins every typographic, color, border, table, and form declaration without `!important` wars.
- **URL-Driven State**:
  - Active frameworks (`?compare=pico,water,chota`), global host framework (`?host=simple`), active color scheme (`?theme=dark`), and active component category (`#forms`) are reflected in the URL for shareable comparisons.

```mermaid
graph TD
    subgraph BuildTime["Build-Time Pipeline (Node 26 Native TS + Vite)"]
        NPM["Pinned npm CSS Packages"] --> Analyzer["node scripts/build-frameworks.ts\n(PostCSS AST & Byte Analyzer)"]
        Analyzer --> MetricsJSON["framework-metrics.json\n(Raw / Min / Gzip / Brotli, Rules, Selectors, Vars)"]
        NPM --> Normalizer["Sandbox CSS Normalizer\n(:root/html/body -> :host/.sandbox-body)"]
        Normalizer --> Bundles["Static CSS Assets\n(/frameworks/*.raw.css & *.sandbox.css)"]
    end

    subgraph Runtime["Static Client Runtime"]
        State["Comparison Store (URL-Synced)\ncompare[] | hostId | colorScheme | viewportWidth"]
        State --> HostLoader["Global Host Switcher\n<link id='host-framework-css'> + Host Adapter"]
        State --> MatrixView["Approach, Size & Feature Matrix"]
        State --> ComponentGrid["Side-by-Side Component Workbench"]
        ComponentGrid --> Sandbox["<FrameworkSandbox>\nShadow DOM (fast grid) / iframe srcdoc (responsive)"]
    end

    subgraph Deploy["CI / CD (GitHub Actions -> Firebase Hosting)"]
        Bundles & MatrixView & ComponentGrid --> Dist["Static Output (dist/)"]
        Dist --> WIF["abraham/firebase-wif (OIDC)"]
        WIF --> FH["Firebase Hosting\n(Live Production + PR Preview Channels)"]
    end

    MetricsJSON --> MatrixView
    Bundles --> HostLoader
    Bundles --> Sandbox
```

---

## 4. Core Feature Breakdown

### 4.1 Live Comparison Builder (Add / Remove / Presets)

- **Framework Picker Bar**:
  - Searchable popover/drawer with quick-add chips and badges showing Gzip size and paradigm tag (`Classless`, `Semantic+`, `Micro-Class`).
  - **Curated Presets**:
    - _"Pure Classless Showdown"_ (`Water.css`, `Simple.css`, `MVP.css`, `Sakura`, `New.css`)
    - _"Semantic Component Weights"_ (`Pico CSS`, `Oat`, `Missing.css`, `Chota`)
    - _"Featherweights (< 3 KB Gzip)"_ (`Chota`, `Water.css`, `Milligram`, `Concrete.css`)
- **Column Controls**:
  - Pin a baseline framework to column 1, drag/reorder columns, solo a framework, or toggle "Diff Markup Mode" (highlights when a framework needs extra classes/attributes compared to pure semantic HTML).

### 4.2 Comparison Dimensions

#### A. Philosophy & Approach Matrix

- **Selector Strategy**: Bare tags only vs. ARIA/attribute hooks (`[role="button"]`, `[aria-busy="true"]`) vs. BEM/utility classes.
- **Layout Model**: Centered `body`/`main` column (`max-width: 70ch`), CSS Grid auto-columns, Flexbox 12-column grid, or none.
- **Theming Mechanism**: CSS Custom Properties (`--primary`, `--pico-*`), `prefers-color-scheme` media queries only, `[data-theme="dark"]` attribute toggle, or separate `*-dark.css` builds.
- **JavaScript Footprint**: `0 B` pure CSS vs. optional progressive enhancement JS (e.g., dropdowns/tabs/modals).

#### B. Automated Build-Time Size & Complexity Telemetry

All metrics are computed automatically during the build from actual package CSS files (never hardcoded marketing claims):

- **Transfer Sizes**: Raw bytes, Minified bytes (`lightningcss`), **Gzip** (`zlib.gzipSync` level 9), and **Brotli** (`zlib.brotliCompressSync` quality 11).
- **Stylesheet Anatomy**:
  - Total CSS rules & declarations
  - Selector specificity distribution (max/average specificity, `!important` count)
  - Custom properties defined (`--*`)
  - `@media` query breakdown (breakpoints, `prefers-color-scheme`, `prefers-reduced-motion`, `print`)
  - Interactive budget chart (stacked bar comparing CSS Gzip + optional JS Gzip).

#### C. Feature & Capability Matrix

Structured comparison across standardized criteria:

- **Dark Mode**: Auto (`prefers-color-scheme`), manual toggle support, palette contrast compliance.
- **Typography**: Fluid scale (`clamp()`), system font stack vs. external webfont, vertical rhythm, `<kbd>`/`<code>`/`<blockquote>` styling.
- **Forms**: Native validation styling (`:invalid`, `:user-invalid`), custom `<select>`/`checkbox`/`radio`/switch appearance, disabled & readonly states.
- **Native HTML5 Interactive Elements**: Styled `<details>`/`<summary>`, `<dialog>`, `<progress>`, `<meter>`, `[popover]`.
- **Accessibility & Ergonomics**: `:focus-visible` rings, `prefers-reduced-motion` guards, RTL (`dir="rtl"` / logical properties) support.

#### D. Live Component & Specimen Catalog

Each specimen provides a **canonical semantic HTML snippet** plus optional **framework-idiomatic markup** when a framework offers enhanced classes:

1. **Typography & Prose**: Headings (`h1`–`h6`), lead paragraph, inline text semantics (`<mark>`, `<kbd>`, `<code>`, `<abbr>`, `<sub>`/`<sup>`), `<blockquote>`, lists, `<pre><code>` blocks, `<hr>`.
2. **Buttons & Actions**: `<button>`, `<input type="submit">`, `<a role="button">`, variants (primary, secondary, outline, danger), disabled, loading state, button groups.
3. **Forms & Controls**: Text/email/password/search inputs, `<select>`, `<textarea>`, checkboxes, radios, toggle switches, `<input type="range">`, `<input type="file">`, `<input type="date">`, `<fieldset>` + `<legend>`, validation error states.
4. **Data Tables**: `<table>` with `<thead>`, `<tbody>`, `<tfoot>`, `<caption>`, numeric alignment, striped rows, horizontal overflow wrapper.
5. **Cards & Containers**: `<article>` with `<header>` and `<footer>`, `<aside>` callouts, nested sections.
6. **Disclosure & Overlays**: `<details>`/`<summary>` accordions, `<dialog open>` modal box, tooltips.
7. **Navigation & Status**: `<nav>` top bar with links & button, `<progress>` (determinate & indeterminate), `<meter>`, inline badges.
8. **Full Mini-Page Specimen**: A complete miniature article + sidebar + signup form layout to evaluate overall whitespace, rhythm, and cohesion.

---

## 5. Component Isolation Architecture (Shadow DOM vs. `<iframe>`)

Rendering 5–8 CSS frameworks simultaneously on one page requires strict style encapsulation. However, micro/classless frameworks pose unique challenges because they style `html`, `body`, and `:root` directly.

### 5.1 Why Both Modes Exist

| Dimension                           | Shadow DOM Mode (Default for Component Grid)                                                                                    | `<iframe>` (`srcdoc`) Mode (Full-Page & Responsive Inspector)                     |
| :---------------------------------- | :------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------- |
| **Performance**                     | Instant synchronous mount for 40+ cells; minimal memory overhead.                                                               | Separate document context per cell; lazy-mounted via `IntersectionObserver`.      |
| **Row Height Sync**                 | Native CSS Grid/Subgrid alignment across framework columns.                                                                     | Requires `ResizeObserver` inside iframe posting height to host wrapper.           |
| **`:root` / `html` / `body` Rules** | Requires build-time PostCSS selector normalization (`:root, html` $\rightarrow$ `:host`, `body` $\rightarrow$ `.sandbox-body`). | Works 100% unmodified with raw upstream CSS.                                      |
| **Viewport `@media` Queries**       | Bound to outer browser window unless rewritten to `@container`.                                                                 | True independent viewport width—supports per-card mobile/tablet/desktop resizing. |
| **Per-Cell Dark Mode**              | Uses build-time dual selector rewrite (`@media (prefers-color-scheme: dark)` duplicated to `:host([data-theme="dark"])`).       | Uses `color-scheme` + emulated theme attribute or iframe document class.          |

### 5.2 Build-Time Sandbox Stylesheet Pipeline

For every framework in `frameworks/*/manifest.json`, the Vite build generates two CSS artifacts:

1. **`<id>.raw.css`**: The exact upstream stylesheet, used by the **Global Host Switcher** and **`<iframe>` mode**.
2. **`<id>.sandbox.css`**: A PostCSS-transformed stylesheet for **Shadow DOM mode**:
   - Rewrites `:root` and `html` selectors to `:host`.
   - Rewrites `body` selectors to `:host > .sandbox-body`.
   - Extracts `@font-face` and `@property` declarations into a shared document-level registry (since browsers ignore `@property` inside Shadow DOM).
   - Clones `@media (prefers-color-scheme: dark)` blocks into `:host([data-sandbox-theme="dark"])` and wraps native dark media queries with `:host(:not([data-sandbox-theme="light"]))` so users can toggle light/dark mode inside individual comparison cards independent of their OS setting.
   - Adopts the stylesheet once per framework via a singleton `CSSStyleSheet` (`shadowRoot.adoptedStyleSheets = [sheet]`) so 15 components × 6 frameworks share just 6 parsed `CSSStyleSheet` instances in memory.

### 5.3 Markup Mode Toggle (`Strict Semantic` vs. `Idiomatic`)

- **Strict Semantic Mode**: Feeds the exact same zero-class HTML5 snippet into every framework's container. This immediately reveals what each framework styles out of the box vs. what falls back to browser defaults.
- **Idiomatic Mode**: Allows frameworks with light class conventions (e.g., `Chota`'s `.button.primary` or `Pure.css`'s `.pure-button` / `.pure-table`) to render using their recommended markup alongside a live HTML diff badge (`+2 classes`).

---

## 6. Global "Meta-Theme" Host Switcher Design

The site header features a **"Style This Site With:"** selector that lets the user dynamically re-skin the entire Petite Ink application with any framework in the catalog.

### 6.1 Preventing Layout Breakdown Across Diverse Frameworks

Because pure classless frameworks often set `body { max-width: 650px; margin: 0 auto; }` (which would crush a 5-column comparison table), the host architecture separates **Typography/Surface Styling** from **Workbench App Geometry**:

1. **Semantic Host Markup**:
   - All Petite Ink UI controls are built with standard HTML elements: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<table>`, `<button>`, `<select>`, `<input type="search">`, `<details>`, and `<dialog>`.
   - When the user picks `Sakura`, `Pico`, `Water.css`, or `Chota` in the global switcher, the site's headings, buttons, inputs, tables, cards, and dialogs immediately inherit that framework's authentic look and feel.
2. **Scoped Structural Overrides (`petite-shell.css`)**:
   - The comparison workbench container uses a dedicated layout escape hatch (`body[data-workbench-wide="true"]`) that gently widens `body`/`main` `max-width` to `min(96vw, 1600px)` while preserving the framework's font family, font sizes, line heights, background/foreground colors, link styles, and control styling.
   - A **"Constrain to Framework Default Width"** toggle in the header lets the user see whether the active framework normally caps `body` or `main` to a narrow reading column (e.g., `38rem` in `Sakura` or `800px` in `Water.css`).
3. **Zero-Flash Stylesheet Swapping**:
   - Clicking a new host framework preloads `/frameworks/<id>.raw.css` into a hidden `<link rel="stylesheet">` and swaps `disabled` states only on `load`, preventing Flash of Unstyled Content (FOUC).
   - **Host Adapter Hook**: A lightweight declarative config (`hostAdapters.ts`) applies framework-specific root attributes (such as `data-theme="dark"` for `Pico`/`Oat`, or `.pure-table`/`.pure-button` classes when `Pure.css` is the host) and cleans them up when switching away.
4. **Complete Isolation Between Host and Specimens**:
   - Because all component specimens live inside Shadow DOM (or `<iframe>`), changing the global host framework **never** alters the rendering of the component previews inside the comparison cells.

---

## 7. Node 26 Native TypeScript & Firebase Hosting (`abraham/firebase-wif`)

### 7.1 Node 26 Type-Stripping Setup

Node 26 executes `.ts` files natively by stripping type annotations at load time without requiring external loaders (`tsx`, `ts-node`, etc.):

- **`package.json`**:
  ```json
  {
    "type": "module",
    "engines": {
      "node": ">=26.0.0"
    },
    "scripts": {
      "prebuild": "node scripts/build-frameworks.ts",
      "dev": "node scripts/build-frameworks.ts && vite",
      "build": "node scripts/build-frameworks.ts && vite build",
      "typecheck": "tsc --noEmit"
    }
  }
  ```
- **`tsconfig.json` Constraints for Native Type Stripping**:
  - `"erasableSyntaxOnly": true` (disallows non-erasable TypeScript syntax like runtime `enum`, `namespace`, or parameter properties so Node 26 can strip types directly).
  - `"verbatimModuleSyntax": true` (enforces explicit `import type` so side-effect-only or value imports are never ambiguously elided, and Node 26 never attempts to resolve type-only imports at runtime).
  - `"allowImportingTsExtensions": true` and `"noEmit": true` (allows `import { ... } from './normalizer.ts'` across Node 26 scripts).
  - `"types": ["node"]` (explicitly included for TypeScript 6+ compatibility).

### 7.2 Firebase Hosting (`abraham/firebase-wif`) & Action Locking (`github/gh-actions-lock`)

The static `dist/` folder is deployed to **Firebase Hosting** with keyless OIDC authentication managed by [`abraham/firebase-wif`](https://github.com/abraham/firebase-wif), and all GitHub Actions workflow dependencies are pinned and verified with [`github/gh-actions-lock`](https://github.com/github/gh-actions-lock):

- **`firebase.json` & `.firebaserc`**:
  - Configures `"hosting": { "public": "dist", "cleanUrls": true, "trailingSlash": false }` with immutable caching headers (`Cache-Control: public, max-age=31536000, immutable`) for Vite's hashed `/assets/**`. `/frameworks/*.css` and `/` use `no-cache` (ETag revalidation) because their file names are not content-hashed and change whenever a framework package updates.
- **One-Time WIF Provisioning**:
  - Provisioned and verified via `npx @abraham/firebase-wif setup` / `npx @abraham/firebase-wif status`, which configures the Workload Identity Pool/Provider, least-privilege Firebase Hosting deploy service account, GitHub repository variables (`FIREBASE_WIF_PROVIDER`, `FIREBASE_WIF_SERVICE_ACCOUNT`), and `production` / `preview` GitHub environments.
- **GitHub Actions Workflows (`.github/workflows/deploy.yml`)**:
  - Runs on Node 26 (`actions/setup-node` with `node-version: '26'`).
  - **Production Live Deploy** (`push` to `main`, `environment: production`, `permissions: { contents: read, id-token: write }`):
    ```yaml
    - uses: actions/checkout@v7.0.1
    - uses: actions/setup-node@v6
      with:
        node-version: '26'
        cache: 'npm'
    - run: npm ci && npm run build
    - uses: abraham/firebase-wif@v0.2.1
      with:
        workload_identity_provider: ${{ vars.FIREBASE_WIF_PROVIDER }}
        service_account: ${{ vars.FIREBASE_WIF_SERVICE_ACCOUNT }}
    - run: npx firebase-tools deploy --only hosting --non-interactive
    ```
  - **Pull Request Preview Channels** (`pull_request`, guarded with `if: github.event.pull_request.head.repo.full_name == github.repository`, `environment: preview`, `permissions: { contents: read, id-token: write }`):
    - Authenticates via `abraham/firebase-wif@v0.2.1` and deploys an expiring preview channel (`npx firebase-tools hosting:channel:deploy "pr-${{ github.event.number }}" --expires 7d`).
  - **Workflow Dependency Locking via [`github/gh-actions-lock`](https://github.com/github/gh-actions-lock)**:
  - Installed as a GitHub CLI extension (`gh extension install github/gh-actions-lock`).
  - Running `gh actions-lock` resolves and narrows every direct and transitive `uses:` reference across `.github/workflows/*.yml` to full version tags and records their verified commit SHAs in `.github/workflows/actions.lock`.
  - Includes `.github/workflows/verify-lockfile.yml` (running `gh actions-lock --verify` on `pull_request` and `push` to `main`, and locked into `actions.lock` itself) so CI fails if any workflow `uses:` is unpinned, out of sync with `actions.lock`, or fails upstream provenance/ancestry verification.

---

## 8. Package Update Validation & Anti-Drift Architecture

When CSS framework npm packages are updated (via Dependabot/Renovate or `npm update`), hardcoded comparison tables silently rot unless factual claims are continuously derived from or verified against the installed packages. The tooling enforces accuracy across five layers:

```mermaid
flowchart LR
    Update["npm update / Dependabot PR"] --> Build["node scripts/build-frameworks.ts"]
    Build -->PkgMeta["1. Package & Entrypoint Probe\n(version, license, CSS exports)"]
    Build -->AstExtract["2. AST Fact Extraction\n(sizes, rules, selectors, --vars, @media)"]
    AstExtract -->Contract["3. Contract Validator\n(node scripts/validate-frameworks.ts)"]
    Contract -->SelectorCheck["4. Idiomatic & Host Selector Audit\n(every class/attr in specimens exists in AST)"]
    SelectorCheck -->BrowserProbe["5. Playwright Computed-Style Probe\n(sandbox rendering, contrast, dark mode)"]
```

### 8.1 Strictly Separate "Derived Facts" from "Curated Assertions"

- **Zero Hardcoded Quantitative Data**: `src/data/frameworks.ts` never stores version numbers, byte sizes, rule counts, custom property counts, or native HTML5 tag coverage booleans. All of these are generated directly from `node_modules/<pkg>/package.json` and the stylesheet AST into `src/data/generated-metrics.json`.
- **Curated Assertions as Testable Contracts**: Hand-authored metadata in `frameworks.ts` is limited to human context (description, repository URL, architectural paradigm, idiomatic markup overrides, and host adapter config)—and each claim is paired with an automated invariant check.

### 8.2 AST-Backed Philosophy & Capability Contracts (`scripts/lib/feature-detector.ts`)

Using PostCSS + `postcss-selector-parser`, the analyzer inspects every rule in each framework's stylesheet and cross-checks it against `frameworks.ts`:

- **Paradigm Integrity**:
  - If a framework is marked `paradigm: 'classless'`, the validator asserts that `classSelectorCount === 0` (excluding allowed root theme classes). If an upstream update introduces utility or component classes, validation fails with a diff report.
- **Dark Mode Mechanism**:
  - Automatically detects `@media (prefers-color-scheme: dark)`, `light-dark()` color functions, and theme selectors (`[data-theme="dark"]`, `.dark`). Fails if a framework's declared `darkMode` strategy in `frameworks.ts` no longer matches its CSS AST.
- **Native Element Coverage Matrix**:
  - Automatically derives whether the framework styles `dialog`, `details`/`summary`, `progress`, `meter`, `kbd`, `mark`, `table`, `fieldset`, `[role="button"]`, `:focus-visible`, `:invalid` / `:user-invalid`, and `@media (prefers-reduced-motion)` by checking whether those selectors appear with non-empty declarations in the AST.

### 8.3 Idiomatic Specimen & Host Adapter Selector Audit

- When a framework has idiomatic markup overrides in `src/data/specimens.ts` (e.g., `.pure-button`, `.button.primary`, `[role="button"]`) or host classes/attributes in `hostAdapters.ts`:
  - The validator parses the HTML snippets, extracts every class name and `data-*` / `role` attribute, and verifies that **every referenced class or attribute selector still exists in the framework's parsed CSS AST**.
  - If an upstream update renames or removes a class (e.g., `.button-outline` $\rightarrow$ `.outline`), `npm run validate` fails immediately and points to the exact specimen and missing selector.

### 8.4 Headless Browser Computed-Style Probes (`tests/e2e/framework-contracts.spec.ts`)

Because AST presence alone doesn't guarantee a rule survived Shadow DOM normalization (`<id>.sandbox.css`), Playwright runs a fast computed-style matrix across every registered framework:

1. **Baseline Differentiation**: Asserts that each framework's `<petite-sandbox>` produces computed styles on core elements (`body`, `h1`, `button`, `input`, `table`) that differ from the unstyled `Browser Default (UA)` baseline.
2. **Contrast & Legibility Guard**: Asserts that `getComputedStyle(sandboxBody).color !== getComputedStyle(sandboxBody).backgroundColor` in both light and dark modes (catching broken CSS variable rewrites on `:root` $\rightarrow$ `:host`).
3. **Dark Mode Toggle Verification**: For every framework with dark mode support, toggles `data-sandbox-theme="dark"` vs. `"light"` and asserts that computed surface/text luminance flips in the expected direction.
4. **Global Host Switcher Layout Guard**: Switches the global host theme to each framework and asserts the comparison workbench container remains wide (`getBoundingClientRect().width >= 0.85 * innerWidth`) and header controls remain visible and interactive.

### 8.5 CI Drift Gate (`--check`)

- `node scripts/build-frameworks.ts --check` + `node scripts/validate-frameworks.ts` run in CI on every PR (including Dependabot PRs).
- If `package-lock.json` updates a CSS framework, CI either regenerates and verifies all contracts cleanly or fails with a structured diagnostic showing which metric, AST feature flag, idiomatic class, or computed-style invariant changed.

---

## 9. Proposed Project Structure

```text
petite-ink/
├── .nvmrc                           # Pinned to 26
├── .firebaserc                      # Firebase project alias configuration
├── firebase.json                    # Firebase Hosting configuration (public: "dist")
├── package.json                     # ESM, engines.node >= 26.0.0, native `node scripts/*.ts`
├── vite.config.ts
├── tsconfig.json                    # erasableSyntaxOnly, verbatimModuleSyntax, allowImportingTsExtensions
├── .github/
│   └── workflows/
│       ├── actions.lock             # Generated & verified by `gh actions-lock` (github/gh-actions-lock)
│       ├── verify-lockfile.yml      # Runs `gh actions-lock --verify` in CI
│       ├── ci.yml                   # Lint, typecheck, unit & Playwright tests on Node 26
│       └── deploy.yml               # Firebase Hosting live + PR preview deploy via abraham/firebase-wif
├── scripts/
│   ├── build-frameworks.ts          # Extracts CSS, computes metrics & AST features, outputs .raw.css + .sandbox.css
│   ├── validate-frameworks.ts       # Audits frameworks.ts, specimens.ts & hostAdapters against CSS AST
│   └── lib/
│       ├── css-normalizer.ts        # Rewrites :root/html/body -> :host/.sandbox-body & dark-mode rules
│       ├── feature-detector.ts      # PostCSS selector & declaration inspector for capability detection
│       └── metrics-analyzer.ts      # Computes Raw/Min/Gzip/Brotli sizes & PostCSS AST stats
├── src/
│   ├── index.html                   # Main single-page static comparison workbench
│   ├── main.ts                      # Client entry point
│   ├── data/
│   │   ├── frameworks.ts            # Curated metadata, philosophy contracts, repo links, host adapters
│   │   ├── specimens.ts             # Component catalog (semantic HTML + per-framework idiomatic overrides)
│   │   └── generated-metrics.json   # Auto-generated versions, sizes, rule counts, AST feature matrix
│   ├── components/
│   │   ├── HostThemeSwitcher.ts     # Global <link> swapper + host class/attribute adapter + dark mode sync
│   │   ├── FrameworkTray.ts         # Add/remove/reorder frameworks, presets, URL sync
│   │   ├── FrameworkSandbox.ts      # Custom element (<petite-sandbox>) supporting adoptedStyleSheets Shadow DOM & iframe srcdoc
│   │   ├── MetricsOverview.ts       # Size bars (Raw/Min/Gzip/Brotli), specificity & feature comparison table
│   │   └── SpecimenMatrix.ts        # Side-by-side component renderer with Strict Semantic vs Idiomatic toggle & HTML inspector
│   └── styles/
│       └── petite-shell.css         # Minimal structural grid & toolbar positioning; zero visual opinion
└── tests/
    ├── unit/
    │   ├── css-normalizer.test.ts   # Verifies :root/html/body -> :host/.sandbox-body & dark-mode media query transforms
    │   ├── feature-detector.test.ts # Verifies AST feature & selector contract detection
    │   └── metrics.test.ts          # Verifies Gzip/Brotli & AST extraction accuracy
    └── e2e/
        ├── framework-contracts.spec.ts # Computed-style, contrast & dark-mode probes across all frameworks
        └── workbench.spec.ts        # Playwright tests for adding frameworks, Shadow DOM/iframe isolation, and host theme switching
```

---

## 10. Phased Implementation Plan

### Phase 1: Foundation, Node 26 Setup & Automated Framework Ingestion

1. Initialize the static project targeting **Node 26** (`.nvmrc`, `package.json` with `"engines": { "node": ">=26.0.0" }`, `tsconfig.json` with `"erasableSyntaxOnly": true` and `"verbatimModuleSyntax": true`) and install the initial 10–12 micro/semantic CSS frameworks via npm (`@picocss/pico`, `water.css`, `simpledotcss`, `sakura.css`, `mvp.css`, `new.css`, `chota`, `milligram`, `purecss`, `holiday.css`).
2. Build `scripts/build-frameworks.ts` and `scripts/validate-frameworks.ts` (executed natively via `node`):
   - Resolve each framework's `package.json` (version, license) and main stylesheet from `node_modules`.
   - Measure Raw, Minified, Gzip, and Brotli sizes and parse AST metrics & feature coverage (`scripts/lib/feature-detector.ts`).
   - Transform each stylesheet into both `<id>.raw.css` and `<id>.sandbox.css` (Shadow DOM `:host` + `.sandbox-body` + theme-override normalization).
   - Emit `src/data/generated-metrics.json` and validate all `frameworks.ts` contracts and `specimens.ts` idiomatic selectors against the AST.

### Phase 2: Global Host Switcher & Structural Shell

1. Author `src/styles/petite-shell.css` using low-specificity structural layout rules so the app remains usable under any host stylesheet.
2. Implement `HostThemeSwitcher`:
   - Preload-and-swap `<link id="host-framework-css">` without FOUC.
   - Implement declarative `hostAdapters` for frameworks needing root theme attributes (`data-theme`) or light element classes on shell tables/buttons.
   - Add controls for Light / Dark / System mode and "Full-Width Workbench vs. Native Framework Width".

### Phase 3: Live Comparison State & Overview Matrices

1. Build the reactive, URL-synced comparison state (`?compare=...&host=...&theme=...&mode=semantic|idiomatic`).
2. Build the **Framework Picker & Preset Bar** (add/remove frameworks, search, filter by classless/semantic/micro-class, quick presets).
3. Build the **Approaches, Size & Features Comparison Table**:
   - Interactive byte-size bar chart (switching between Gzip, Brotli, Minified, Raw).
   - Feature matrix covering philosophy, dark mode strategy, layout approach, CSS custom properties, and native HTML5 element coverage.

### Phase 4: Isolated Component Workbench (`<petite-sandbox>`)

1. Implement the `<petite-sandbox>` custom element supporting:
   - **Shadow DOM mode** using shared `CSSStyleSheet` (`adoptedStyleSheets`) for instant rendering across all component cells.
   - **`<iframe>` (`srcdoc`) mode** with `ResizeObserver` auto-sizing and a draggable viewport width handle for testing responsive behavior.
   - Per-specimen **Strict Semantic vs. Idiomatic HTML** toggle and collapsible HTML code diff viewer.
2. Populate `src/data/specimens.ts` across all 8 component categories (Typography, Buttons, Forms, Tables, Cards, Disclosure/Dialogs, Navigation/Status, and Full Mini-Page).

### Phase 5: Verification, CI & Firebase Hosting Deployment

1. **Unit & Contract Tests (Vitest + `validate-frameworks.ts`)**: Test the PostCSS sandbox normalizer, AST feature detector, idiomatic selector audit, and metrics generator.
2. **End-to-End & Computed-Style Probes (Playwright)**:
   - Run `tests/e2e/framework-contracts.spec.ts` to verify every framework's sandbox rendering, light/dark contrast flip, and global host layout compatibility.
   - Verify style isolation (computed styles inside a `Water.css` sandbox cell remain identical when the global host theme switches between `Pico CSS`, `Sakura`, and `Chota`).
3. **Firebase Hosting (`abraham/firebase-wif`) & Workflow Locking (`github/gh-actions-lock`)**:
   - Add `firebase.json` and `.firebaserc` targeting `dist/`.
   - Add `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, and `.github/workflows/verify-lockfile.yml` using Node 26 and `abraham/firebase-wif` for keyless OIDC deploys to `production` and `preview` channels.
   - Run `gh actions-lock` and `gh actions-lock --verify` to generate and validate `.github/workflows/actions.lock` for all workflow actions.
   - Validate the Firebase WIF and workflow configuration with `npx @abraham/firebase-wif status`.
