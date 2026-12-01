# Research: Audit Remediation — Verification Ground Truth

Spec-authoring verification for the `audit-remediation` spec, conducted 2026-06-29.
Three read-only `Explore` agents sampled the 2026-06-12-1 audit's medium/low backlog
against the project's real build profiles, dynamic-dispatch surfaces, and provenance, to
size the genuinely-actionable subset before any action. The point: an audit is a
context-free outside view; these findings are hypotheses, not facts.

## Export cluster (TS) — bucket taxonomy validated

16-symbol sample across `src/lib/`, `src/components/fields/`, `src/hooks/`. Buckets:

| Bucket | Sample count | Meaning | Action |
|--------|-------------|---------|--------|
| FALSE-READING | 1 (`PreviewStatus`, used in App.tsx/PreviewPanel.tsx) | Audit wrong | none |
| OVER-SCOPED (type-only) | 6 (UsePostSearchOptions, UseUserSearchOptions, UseTermSearchOptions, UsePreviewOptions, UsePreviewReturn, RegisteredShortcode, UseRegisteredShortcodesOptions) | Exported type, no external importer | drop `export` keyword, keep symbol |
| TEST-ONLY-CONSUMER | 7 (PostSearchResult, UserSearchResult, TermSearchResult, GlobalSectionRef, collectFromValues, collectFromSections, spriteCache) | Only importer is a test; several explicitly commented "exported for testing" | KEEP (intentional) |
| VALUE-DEAD | 1 (`WCE_QUERY_NAMESPACE`) | Real dead const | remove |

Extrapolation: of the full ~50+ export findings, expect roughly half actionable
(mostly `export`-keyword narrowing on type-only symbols — zero runtime cost), half
intentional/costless/keep, and ~3–5 needing feature-flag dual-build verification.

Arena traps confirmed relevant (none hit in this sample, but must be checked in the full
sweep): feature-flag tree-shaking (free vs premium build → a symbol can look dead in one
profile, live in the other); `FIELD_COMPONENTS`/lazy-loading dynamic dispatch (zero static
refs but reached at runtime).

Separately surfaced — REAL behavioural findings (NOT dead exports; dropped return values):
- `useRegisteredShortcodes` returns `error`, dropped by `ShortcodeField` (no error UI).
- `useSvgSprite` `error`/`loading` dropped by `ButtonGroupField` and `ColorField`, while
  `IconField` renders them. Asymmetry = missing error UI in two fields. → Phase 2.

## components-ui provenance — mostly KEEP

Of ~17 findings: ~13 vendored shadcn (KEEP for upstream re-sync alignment), ~4
project-authored.

- `popover.tsx` `PopoverHeader`/`PopoverTitle`/`PopoverDescription`: project-authored
  (added in `fr-2-5` `be482c68`; initial shadcn install `3ca9e079` did not include them),
  never imported → genuinely removable. → Phase 4.
- `toggle.tsx` `Toggle`: vendored, unused, but KEEP (`toggleVariants` consumed by
  toggle-group; trimming `Toggle` = divergence debt).
- **FALSE READING**: the four custom field-helper components (`SearchCombobox`,
  `TimePicker`, `MultiSelect`, `ComboboxSelect`) are ACTIVELY USED (4 / 2 / 1 / 3 import
  sites respectively). The audit flagged their Props *interface* exports as unimported,
  which is a type-only over-scope at most — not dead components.
- `sonner.tsx` wrapper: keep (external-lib wrapper); style deviation is cosmetic.

## PHP + test hygiene — 5 real, 1 cosmetic, 2 false, 1 dedup

| Finding | Location | Verdict |
|---------|----------|---------|
| `migrations-recursive-descent.spec.ts` execSync injection | 6 sites, runtime template interpolation, lesson cited but partial fix (2/6 migrated) | REAL — fix uniformly → Phase 1 |
| `mass-migration-admin.spec.ts` execSync injection | ~33 sites, ~18+ interpolated, no awareness marker | REAL — fix uniformly → Phase 1 |
| 3 `permission_callback` idioms (pro RestController) | inline closure / shared `$manageOptionsPermission` / `[$this,'editPostsPermission']` | REAL-BUT-COSMETIC — different capabilities by design → NON-GOAL (leave) |
| `ConfigFileManager` vs `ConfigLoader` notice divergence | ConfigFileManager listSections/listPostTypes | REAL — but DEDUP: safety-spec H3 owns it → NON-GOAL here |
| `PreviewController::renderEnvelope` "old approach" docblock | still called at ~418; docblock accurately contrasts live old/new methods | FALSE-READING → no action |
| `wce_extension_registry` comment naming non-existent consumers | comment accurately describes the real premium consumer | FALSE-READING → no action |
| `AssetLoader.php` stale CSS comment | "no-op until wpi-4-2 adds CSS" — wpi-4-2 shipped without CSS | REAL — correct comment → Phase 4 |
| `themeStylesheetUrl` three-layer dead artefact | TS `MassMigrationPreviewDialog.tsx` type + PHP `AdminPages.php` `wp_localize_script` + test fixture; comment says "retained for backward compatibility, no longer consumed" (ifm-7.6-6) | REAL — remove all three layers → Phase 4 |

## Net scope reshape

The audit's "100+ findings" mental model is replaced by: a small low-risk
export-narrowing sweep (verdict-table-first, dual-build verified), a genuine dead-artefact
removal set, a real test-suite security-hygiene fix, the carried-in `sectionPath` contract
hygiene, and a small error-surfacing-consistency fix — plus explicit non-goals (vendored
shadcn, permission idioms, the two accurate comments, ConfigFileManager) that the
verification earned. The verify-first posture prevented trimming a dozen vendored shadcn
components and breaking upstream re-sync.
