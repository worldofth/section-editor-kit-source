# Review-Fix Result — ms-1-review (Phase 1: Self-contained skeleton), iteration 1

**Spec**: marketing-site
**Phase**: 1 — Self-contained skeleton
**Human decision**: REQUEST_CHANGES — **fix all** (M1 + L1), approve lessons (no changes),
approve both template recommendations. Source: `handoffs/human-decision-result-1.md`.
**Working directory**: `/data/projects/wp-component-editor/`

## Findings addressed

| ID | Severity | Disposition | Fix |
|----|----------|-------------|-----|
| M1 | Medium | FIXED in code | Widened the voice gate's scan roots to also cover `src/components` and `src/layouts`, each degrading gracefully via the existing `existsSync` walk guard. |
| L1 | Low | FIXED in code | Deduplicated the `https://example.invalid` placeholder into one shared constant imported by both `astro.config.mjs` and `src/config/urls.ts`. |

No findings deferred. No findings re-classified.

## M1 — widen the brand gate

**File**: `marketing-site/src/lib/__checks__/no-emdash.test.ts`

Added two new scan roots alongside the existing `PAGES_DIR` + `CONTENT_DIR`:

```
const COMPONENTS_DIR = resolve(SRC_DIR, 'components');
const LAYOUTS_DIR = resolve(SRC_DIR, 'layouts');
```

Both are walked by the same `collectContentFiles()` helper (which already returns `[]`
via `existsSync` when a directory is absent — the graceful-degradation shape the human
decision asked me to mirror), and both are folded into `allFiles`, so BOTH the em-dash gate
and every per-term pass of the banned-term gate now scan them. `src/components` does not
exist in Phase 1 (degrades to `[]`); `src/layouts` exists and holds `BaseLayout.astro`.

**Existing coverage preserved, not narrowed.** `src/pages` + `src/content` roots, the
`.astro/.md/.mdx` extension filter, the `pagesFiles.length > 0` sanity assertion, and the
19-term banned list are all untouched. The combined-tree sanity test name and the
surrounding rationale comments were updated to name all four roots and to record why the
extra roots exist (finding M1: components/layouts carry the brand-facing prose rendered to
visitors).

**Consequential in-scope fix — two em-dashes in `BaseLayout.astro`.** Adding `src/layouts`
to the scan brought `marketing-site/src/layouts/BaseLayout.astro` under the em-dash gate for
the first time. It carried two literal U+2014 em dashes in its **code comments** (lines 20
and 46). The gate reads whole files (it cannot distinguish a comment from rendered prose),
so those two glyphs would have turned the widened gate RED. The human decision explicitly
required the gate to "stay green" after widening, and `test-failures-never-out-of-scope`
(weight 5) forbids passing a red gate through. I therefore reworded both comment em dashes to
`;`/`:` (no meaning changed). This is the honest replace-the-problem fix: the brand voice
discipline now genuinely covers the whole authored `.astro` tree, including its comments, and
I documented in the gate's own `CONTENT_EXTENSIONS` comment that comments in scanned trees
must stay em-dash-free. (The human decision predicted "no new hits expected" on the
assumption only components — which are absent — would be added; it did not account for the
existing `BaseLayout.astro` in `src/layouts`. The two comment glyphs were the only hits, both
now cleared.)

Verified BaseLayout is actually scanned: the verbose Vitest run lists
`carries no em dash: layouts/BaseLayout.astro` as a passing case. A pre-check grep confirmed
`src/layouts` carried zero banned terms and only those two em dashes.

## L1 — deduplicate the placeholder literal

**Choice: shared constant (clean dedup achieved — the fallback "document at both sites" path
was NOT needed).**

The task allowed documenting the coupling at both sites *if* a shared constant proved
genuinely awkward across the `astro.config.mjs` (`process.env`) / `src` (`import.meta.env`)
boundary. It did not prove awkward, because the duplicated value is only the **fallback
string literal** — not the env read. I extracted just that literal into a new framework-free,
env-free module:

**New file**: `marketing-site/src/config/placeholder-hosts.ts`
```
export const PLACEHOLDER_SITE_URL = 'https://example.invalid';
```

- `src/config/urls.ts` now imports it: `siteUrl = import.meta.env.SITE_URL ?? PLACEHOLDER_SITE_URL`.
- `astro.config.mjs` now imports it (`./src/config/placeholder-hosts.ts`):
  `site: process.env.SITE_URL ?? PLACEHOLDER_SITE_URL`.

The env-read difference (`process.env` in the Node-loaded config vs `import.meta.env` in the
Vite-compiled module) is preserved at each site and now documented in the comment at each
site; only the drift-prone fallback literal is shared. Because the shared module reads NO env
and imports NO framework symbol, importing it into the Node config context is clean (no
`import.meta.env` is dragged into that context) — which is exactly why I put the constant in a
new minimal module rather than re-exporting it from `urls.ts` (re-exporting would pull
`urls.ts`'s `import.meta.env` references into the config loader).

**Verified empirically** that `astro.config.mjs` (a `.mjs` file) can import the `.ts` module:
`npm run build` and `npm run type-check` both pass (Astro's config loader compiles the TS
import). Post-fix grep confirms the literal `'https://example.invalid'` now appears in exactly
ONE place (`placeholder-hosts.ts`). The three subdomained placeholders in `urls.ts`
(`docs.example.invalid`, `wordpress-org.example.invalid`, `freemium.example.invalid`) are
distinct, un-duplicated values and were correctly left inline (minimal scope). No cross-tree
escape imports were introduced (both new imports are intra-tree relative paths).

## Lesson changes applied

None. Decision 2 ratified the reviewer's "no new lessons, no weight changes, no
deprecations/merges" disposition. No `lessons/index.yaml` or `lessons/*.md` edits were made.

## Template catalogue changes applied

Both approved recommendations applied inline:

- **Rec 1 (medium)** — `.context/praxis/templates/generator/general.md`: added a new named,
  referenceable subsection **`### Mode-B: self-contained astro/config/test brief`** directly
  under the "Verifying framework specifics" paragraph (within `## How to Work`). It captures
  the three-leg pattern the recommendation named — empty `context[]` + annotated runtime-read
  list; mirror the sibling skeleton (adapt, don't re-derive, and don't carry the sibling's
  scoped choices over blindly); verify version-critical identifiers against installed source —
  cross-references the existing `Self-Contained Prompt with Runtime-Read List` section and the
  docs-site check-module worked example (naming the latter as the narrower `.ts`/`.mjs`-guard
  specialisation), cites marketing-site Phase 1 (5/5 tasks) as origin, and carries the
  standard "promote to a named sibling variant on a third occurrence" + composition-diagram
  update instruction to match the file's existing structure.
- **Rec 2 (low)** — `.context/praxis/templates/evaluator/prompt.md` § "Isolated Sub-Package
  Phase Profile": added a one-line note (**"Later-authored test suites read as
  `not-yet-authored`."**) that when a phase's test files are authored by a *later* task in the
  same phase, predecessor tasks must classify the empty/red Vitest suite as `not-yet-authored`
  — neither a regression nor an in-scope fix. Cites ms-1-review Section 3 Rec 2.

## Validation results (all green)

Marketing-scoped tokens from `.context/praxis/config/commands.json`
(`marketing-test` / `marketing-build` / `marketing-type-check`), run from `marketing-site/`:

| Check | Command | Result |
|-------|---------|--------|
| Test | `npm run test` | PASS — 2 files, 24 tests. `layouts/BaseLayout.astro` now among the scanned em-dash cases. |
| Build | `npm run build` | PASS — exit 0, 1 page, 3 self-hosted `.woff2`. TS-import-into-config resolves. |
| Type-check | `npm run type-check` | PASS — 0 errors, 0 warnings, 0 hints (10 files). |

Appendix A (self-containment) / Appendix B (fonts self-hosting) re-verification was **not
required**: no fix touched the font wiring or the token layer. The only source change under
`marketing-site/src` besides the test file is the two comment rewordings in `BaseLayout.astro`
and the new `placeholder-hosts.ts` constant module — neither alters fonts, tokens, or the
`dist/` output surface. No cross-tree escape imports were introduced (verified by grep).

## Files changed

| File | Change |
|------|--------|
| `marketing-site/src/lib/__checks__/no-emdash.test.ts` | M1: added `COMPONENTS_DIR` + `LAYOUTS_DIR` scan roots, folded into `allFiles`; updated rationale comments + combined-tree test name. |
| `marketing-site/src/layouts/BaseLayout.astro` | M1 consequence: reworded two comment em dashes (`—` → `;`/`:`) to keep the widened gate green. |
| `marketing-site/src/config/placeholder-hosts.ts` | L1: NEW shared, env-free constant module holding `PLACEHOLDER_SITE_URL`. |
| `marketing-site/src/config/urls.ts` | L1: import + use `PLACEHOLDER_SITE_URL` for `siteUrl`. |
| `marketing-site/astro.config.mjs` | L1: import + use `PLACEHOLDER_SITE_URL` for `site`; documented the `process.env` vs `import.meta.env` context split. |
| `.context/praxis/templates/generator/general.md` | Rec 1: new `### Mode-B: self-contained astro/config/test brief` subsection. |
| `.context/praxis/templates/evaluator/prompt.md` | Rec 2: one-line `not-yet-authored` note in the Isolated Sub-Package Phase Profile. |

No `git add` / `git commit` was run — the orchestrator owns commits.
