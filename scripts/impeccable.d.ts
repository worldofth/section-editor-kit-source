// Ambient module declaration for the borrowed "Impeccable" anti-pattern
// detector (npm `impeccable`, pinned 3.5.0 in package.json — see the pin
// comment at the top of scripts/design-floor.mjs). The published package
// ships no type declarations; this covers only the surface
// scripts/design-floor.mjs and scripts/design-floor.test.ts actually consume
// (per generator/detector-api.md's distilled contract, cross-checked against
// the live module at cli/engine/detect-antipatterns.mjs / design-system.mjs /
// engines/static-html/detect-html.mjs). Not a full type surface for the
// package — extend as future wrappers need more of it.
declare module 'impeccable' {
  /** Finding object shape from cli/engine/findings.mjs `finding()`. */
  export interface ImpeccableFinding {
    antipattern: string;
    name: string;
    description: string;
    severity: string;
    category: string | null;
    file: string;
    /** Always 0 for static-html findings — they carry no line number. */
    line: number;
    snippet: string;
    /** Only present (and true) when the registry marks the rule advisory. */
    advisory?: boolean;
    /** Only present on design-system-drift findings. */
    ignoreValue?: string;
  }

  export interface DesignSystemFrontmatter {
    colors?: Record<string, string>;
    typography?: {
      scale?: Record<string, string>;
      [key: string]: unknown;
    };
    rounded?: Record<string, string>;
    [key: string]: unknown;
  }

  export interface NormalizedDesignSystem {
    present: boolean;
    sourcePath: string | null;
    hasFonts: boolean;
    hasColors: boolean;
    hasRadii: boolean;
    hasFontSizes: boolean;
    [key: string]: unknown;
  }

  export interface DetectHtmlOptions {
    designSystem?: NormalizedDesignSystem;
    profile?: unknown;
    inlineIgnores?: boolean;
  }

  /**
   * Reads `filePath` itself (fs.readFileSync) — does NOT accept an HTML
   * string. Runs the static-html DOM/computed-style engine (NOT the regex
   * fallback `detectText`).
   */
  export function detectHtml(
    filePath: string,
    options?: DetectHtmlOptions,
  ): Promise<ImpeccableFinding[]>;

  /**
   * Re-exported from design-system.mjs under this alias — the package's
   * `exports` map only exposes "." and "./browser", so `parseFrontmatter`
   * is only reachable via this root-level aliased name (see the drift note
   * in scripts/design-floor.mjs).
   */
  export function parseDesignFrontmatter(md: string): DesignSystemFrontmatter | null;

  export function normalizeDesignSystem(input: {
    frontmatter?: DesignSystemFrontmatter;
    sidecar?: unknown;
    sourcePath?: string | null;
    sidecarPath?: string | null;
    mdNewerThanJson?: boolean;
  }): NormalizedDesignSystem;
}
