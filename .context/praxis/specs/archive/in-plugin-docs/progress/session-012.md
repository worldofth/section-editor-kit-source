# Session 012 — ipd-4-review: Review-fix (M1 spec.md AVL A1+A4 partial evidence + two evaluator-template catalogue edits)

**Date:** 2026-09-22  
**Task:** ipd-4-review (Phase 4 review-fix)  
**Status:** passed  
**Type:** review-fix

## Scope

Phase 4 review returned **REQUEST_CHANGES** with one Medium finding (M1) and two template-catalogue recommendations (no code findings, no lesson recommendations). The human-decision gate (`handoffs/human-decision-result-1.md`) recorded the settled scope:

- **Decision 1** = REQUEST_CHANGES, fix **M1 only** — append Phase-4 partial-evidence annotations to `spec.md` AVL rows **A1** and **A4**, both staying **Pending** (NOT overclaimed to Confirmed). **A3** gets no edit. `spec.md`-only, no code change.
- **Decision 2** = no lesson-index edits.
- **Decision 3** = APPLY BOTH template-catalogue edits to `.context/praxis/templates/evaluator/prompt.md` (premium `--testdox` invocation shape; pre-navigation `wp theme list --status=active` step for config-gated screens).

No plugin source was touched, so no Docker preflight / `make test` / voice-ban / dist gate was run (the review already confirmed `make test` green at HEAD — free 590, premium 281 — and that state is unchanged).

## Edits Applied

### Decision 1 — M1: `spec.md` Assumption Validation Log rows A1 + A4

Verified first (per the AVL edit-and-verify enforcement added in ipd-3-review) that no new `sectionUsage()` `DocsLinks` method was added by ipd-4-1 — the Section Usage tab reuses `DocsLinks::massMigration()`, so M1 is genuinely `spec.md`-only with zero free-plugin code change. Both rows now carry the Phase-4 evidence, **staying `Pending`** with no over-claim:

- **A1** (`Docs-site slugs provisional … renames absorbed by the DocsLinks registry in one place`) — appended `Phase 4 (ipd-4-1) — partial` to Validated When; Validation Method now records the three premium `DocsLinks` consumers added this phase via `sek_docs_url()`: `DocsLinks::massMigration()` (reused for both the Section Usage and Mass Migration help tabs — no dedicated Section Usage page exists in the live sidebar, so no new method was invented), `DocsLinks::globalSections()` (Global Sections list), `DocsLinks::globalSectionsAuthoring()` (Global Sections edit); all four premium slugs re-verified against live `astro.config.mjs`, tabs render live on premium. Outcome records the registry is now consumed cross-plugin (first premium surfaces) through the same one-file guarantee — stays `Pending`, still not overclaimed to full lifecycle (Phase-5 hub remains; no post-rewrite rename has yet exercised the absorb-in-one-place path).
- **A4** (`Premium needs no new guard; bumping SEK_PRO_REQUIRES_SEK_VERSION behind the existing gate is sufficient`) — appended `Phase 4 (ipd-4-1) — partial` to Validated When; Validation Method now records that Phase 4 is the first phase where premium code actually consumes the free substrate (premium help tabs call `\sek_docs_url()` / `\SEK\DocsLinks::x()` fully-qualified, no new existence guard, relying solely on the existing `plugins_loaded` priority-10/20 version-compat gate at `SEK_PRO_REQUIRES_SEK_VERSION` = `1.1.0`; tabs render live with resolving links, both suites green). Outcome records premium-consumption now proven live (matched-version happy path) — stays `Pending`, **NOT** Confirmed, because the self-deactivation half (new premium against pre-helper free) is still not exercised by this task.

**A3** legitimately gains no new evidence this phase (its help-prose-drift concern was not re-exercised by the premium tabs beyond what Phase 2/3 already recorded); per the human-decision handoff, recording the non-edit reasoning here is sufficient — no `spec.md` A3 edit.

Landing verified with `git diff -- .context/praxis/specs/in-plugin-docs/spec.md` — both A1 and A4 row hunks present before writing this note; both rows remain `Pending`.

### Decision 3 — Template Catalogue (both recommendations, `.context/praxis/templates/evaluator/prompt.md`)

1. **(Recommendation 1, medium)** § **PHPUnit Dot-Progress vs Named-Test Verification** (Phase 1) — added a **Premium-suite `--testdox` invocation shape** note: when the named test lives in the premium suite (`section-editor-kit-pro/tests/...`), `vendor/bin/phpunit` cannot be run from the premium plugin dir (`vendor/` lives only under the *free* plugin; a premium-dir invocation fails with `No such file or directory`). Replicate `make test`'s premium invocation instead — `cd` into the free plugin dir, `--bootstrap tests/bootstrap.php`, a `../section-editor-kit-pro/tests/...` relative test path, and `WP_TESTS_LOAD_SEK_PRO=1` — with the canonical `docker exec -e WP_TESTS_LOAD_SEK_PRO=1 <premium-php-cli-container> …` command shape (matching the exact shape ipd-4-1's evaluator recorded). Cross-references the `premium-suite-default-test` lesson.
2. **(Recommendation 2, low)** § new **Config-Gated Premium Screen — Resolve Gate State BEFORE Navigating** subsection (Phase 2) — for premium screens that exist only when a theme-shipped config is present/valid (canonical: the Global Sections screens, gated on a valid `global.yaml`), resolve the gate state as an explicit pre-navigation step (`wp theme list --status=active` + confirming the active theme ships the gating config) rather than navigating and reading render-or-fail; when the gate is closed the screen is legitimately unreachable live, so record the absent branch as PHPUnit-proven per `browser-crash-fallback-via-analysis` and reserve the live browser check for the present branch.

### Template composition-diagram sync

`.context/praxis/templates/composition-diagram.md` — added an **"As of the ipd-4-review update"** ledger entry to the `evaluator/prompt.md` catalogue section recording both additions (Recommendation 1 premium `--testdox` invocation shape; Recommendation 2 config-gated pre-navigation subsection). No template file was added / renamed / removed — both changes are prose additions to the existing `evaluator/prompt.md` — so no structural catalogue change beyond the ledger note.

### Decision 2 — Lessons

No change (reviewer recommended none; human APPROVEd with no edit). `lessons/index.yaml` untouched; `total_lessons` unchanged.

## Validation

- No plugin source touched → no code-gate run (correct for a doc/template-only review-fix; `make test` green at HEAD per the review, state unchanged).
- `git diff --stat -- '**/dist'` → empty (exit 0). dist unchanged.
- `spec.md` AVL edit landed and verified via `git diff -- spec.md` (both A1 and A4 hunks present); both rows remain `Pending`.
- No `git commit` run — orchestrator owns commits (`agent-git-discipline`).

## Re-review

Not strictly warranted. The single code-adjacent remediation is a mechanical `spec.md` AVL edit whose landing was verified by `git diff` in-session (both rows stay `Pending`, no over-claim), plus two evaluator-template prose additions and their composition-diagram sync — no runtime code changed. A downstream reviewer wanting to confirm need only re-read the A1/A4 rows in `spec.md` and the two new `evaluator/prompt.md` subsections. Phase 4 is clear to close.
