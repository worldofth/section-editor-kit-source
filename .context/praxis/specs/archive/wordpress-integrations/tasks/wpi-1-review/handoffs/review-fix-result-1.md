# Review Fix: Phase 1

Recorded: 2026-05-21
Spec: `wordpress-integrations`
Phase: 1 (Bedrock plugin install: CF7 + Yoast)
Scope source: human-decision-result-1.md ("approve all")

## Scope Recap (from human-decision-result-1.md)

- **Decision 1 (code findings)**: APPROVE — no code remediation needed. The two Low findings (L1 resolved-version drift surface in prose; L2 CF7 6.2 caret-resolution risk) were observational only; the human explicitly approved them as non-blocking.
- **Decision 2 (lessons)**: No lesson recommendations — no lesson-index changes applied.
- **Decision 3 (template catalogue)**: All four recommendations APPROVED (T1, T2, T3, T4) and applied inline.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: resolved-version drift surface in `docker/README.md` prose | Low | Deferred (human approve) | Human explicitly approved as non-blocking observational; no code change applied. |
| L2: CF7 6.2 caret-resolution risk surface | Low | Deferred (human approve) | Observational only — caret constraint `^6.1` is correct and lockfile pin `6.1.6` is correct outcome. |

No Critical, High, or Medium code findings existed; this is a template-catalogue-only review-fix.

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| L1 | Low | Human chose to defer (recorded in Decision 1: APPROVE) |
| L2 | Low | Observational only; no fix required |

Per the review report's L1 entry, a future minor revision could rephrase the resolved-version line to better signal contractual-vs-observational, but no action is in scope for this review-fix.

## Composer Install Verification Outcomes (post-fix)

No code changes were applied. The Appendix A composer-install verification state recorded in the review report stands unchanged:

| Check | Expected | Actual | Pass/Fail |
|-------|----------|--------|-----------|
| composer.json contact-form-7 entry | `"^6.1"` present | `"^6.1"` at `site/composer.json:43` | PASS |
| composer.json wordpress-seo entry | `"^27.6"` present | `"^27.6"` at `site/composer.json:44` | PASS |
| composer.lock CF7 resolved version | `6.1.x` | `6.1.6` at `site/composer.lock:1019` | PASS |
| composer.lock Yoast SEO resolved version | `27.6.x+` | `27.6` at `site/composer.lock:1037` | PASS |
| free site contact-form-7 active | yes | yes (`6.1.6`, `status: active`) | PASS |
| free site wordpress-seo active | yes | yes (`27.6`, `status: active`) | PASS |
| premium site contact-form-7 active | yes | yes (`6.1.6`, `status: active`) | PASS |
| premium site wordpress-seo active | yes | yes (`27.6`, `status: active`) | PASS |

No re-verification was run because no code edits were made; the state is unchanged from review-time.

## Documentation Verification Outcomes (post-fix)

No code changes were applied. The Appendix B documentation verification state recorded in the review report stands unchanged:

| Check | Expected | Actual | Pass/Fail |
|-------|----------|--------|-----------|
| new subsection heading present | 1 new H2 anchor | `## Permanent Plugin Installs (Composer + WP-CLI)` at `docker/README.md:108` | PASS |
| six load-bearing identifiers present | each ≥1 hit | all six confirmed (Appendix B.2) | PASS |
| code fence balance | even | 22 (even) | PASS |
| surrounding sections unchanged | yes | yes (single contiguous 68-line addition) | PASS |

## Lesson Changes Applied

None. Per Decision 2, the review proposed no new lessons; Phase 1 friction was routed to template-catalogue updates (Decision 3) instead.

## Template Catalogue Changes Applied

Four updates were applied inline. All four landed in already-existing template files (no new template files were created); composition-diagram.md sync is **not required** because both touched template files (`generator/general.md` and `evaluator/prompt-markdown-only.md`) are already registered in `composition-diagram.md` (lines 676 and 755 respectively) and remain at the same paths.

### T1 (Medium): `generator/general.md` — "Composer edits on Bedrock projects" sidebar

- **File**: `/data/projects/wp-component-editor/.context/praxis/templates/generator/general.md`
- **Location**: New bolded sidebar inserted at line 77, between the "Patterns starting with `-`" sidebar and the "Cross-cutting capability, auth, and security-constant changes" sidebar.
- **Content shape**: Names the project's Docker-only PHP/composer stack; prescribes `make composer update <package> SITE=<site>` as the correct invocation for hand-added composer entries; explicitly contrasts against `composer install` (which is correct for fresh-clone setup but wrong for hand-added entries — produces a lock-file-mismatch error); notes the host-PHP unavailability that makes `cd site && composer install` fail before reaching composer; cites wpi-1-1's generator process-reflection as the precedent the sidebar pre-empts.
- **Why it lands here**: This is generic generator guidance for the project's Bedrock stack — every future task that hand-edits `site/composer.json` will benefit. Sidebars in `generator/general.md` are the canonical location for project-specific command shape guidance (cf. the existing `make wp` flag-parsing sidebar, the search-tool discipline blockquote, etc.).

### T2 (Low): `evaluator/prompt-markdown-only.md` — Promote flag-less `make wp` plugin list

- **File**: `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt-markdown-only.md`
- **Location**: New `### WordPress Plugin-Active Verification (Project-Specific S-Phase Path)` subsection inserted at line 112, inside Phase S (Structural Verification), between the new heading-count subsection (T3, see below) and the existing "Backtick-Wrapped H3 Path Convention" subsection.
- **Content shape**: Prescribes `cd <working-directory> && make wp SITE=<site> plugin list` (no flags) as the first-class verification path for plugin-active checks; explicitly warns against the flagged form (`--status=active --fields=...`) because `make`'s argument parser consumes the flags; documents `docker exec wce_<site>_php_cli wp plugin list ...` as the secondary fallback (which works when sandbox permissions allow `docker exec` but is typically sandbox-denied in evaluator dispatches); cites wpi-1-1's evaluator process-reflection as the precedent.
- **Why it lands here**: Phase S is the natural home for verification-command guidance; the new subsection slots in alongside the existing "Backtick-Wrapped H3 Path Convention" subsection (which is the same shape: a Phase S sub-check pattern correction for a specific project surface).

### T3 (Low): `evaluator/prompt-markdown-only.md` — Clarify "EXACTLY one new heading" wording

- **File**: `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt-markdown-only.md`
- **Location**: New `### Heading-Count Phrasing Convention (Anchor Heading vs Internal Subsections)` subsection inserted at line 100, inside Phase S (Structural Verification), between the "Predecessor-Artefact Existence Check" subsection and the new T2 plugin-active subsection.
- **Content shape**: Identifies the interpretive ambiguity in the bare phrasing "EXACTLY one new heading" against Option-B anchor style (new H2 + nested H3s); provides the default disambiguated phrasing for task-authored evaluator prompts ("EXACTLY one new **top-level (anchor) heading** inserted into the file; internal subsection headings within the new anchor do NOT count toward the limit; they are the new section's internal structure, not separate additions"); cites wpi-1-2's evaluator process-reflection as the precedent.
- **Why it lands here**: Same rationale as T2 — Phase S is where heading-count sub-checks are prescribed by task authors, so the convention guidance lives in Phase S. Ordering it before T2 reads chronologically (S3-style sub-checks → S6-style verification paths).

### T4 (Low): `generator/general.md` — Static-context-declined-for-canonical-files pattern as default

- **File**: `/data/projects/wp-component-editor/.context/praxis/templates/generator/general.md`
- **Location**: New bolded sidebar inserted at line 87, immediately after the T1 "Composer edits on Bedrock projects" sidebar and before the "Cross-cutting capability, auth, and security-constant changes" sidebar.
- **Content shape**: Codifies the default pattern for surgical edits against canonical project files (enumerates: `site/composer.json`, `composer.lock`, `package.json`, `docker/README.md`, root `Makefile`, `vite.config.ts`, `tsconfig.json`, `playwright.config.ts`); prescribes the three-step pattern (task-creation declines static copy; generator reads live file at runtime; handoff documents the decision under "Context staging: declined"); explains the staleness-avoidance rationale; names the two narrow exceptions (oversized file with no extraction shortcut; intentional historical-snapshot work); cites both wpi-1-1 and wpi-1-2 as the precedent pair the phase-1 review codified.
- **Why it lands here**: Same section as T1 (project-specific generator guidance sidebars); the two new sidebars are logically adjacent because both apply to the same surgical-edit-on-canonical-files task shape.

### Composition Diagram Sync

Reviewed, no changes needed. Both touched template files (`generator/general.md`, `evaluator/prompt-markdown-only.md`) are already registered in `.context/praxis/templates/composition-diagram.md` at lines 676 and 755 respectively; no new template files were created and no template files were removed, so the Template Reference list at the bottom of `composition-diagram.md` does not require updates. All H3 anchors in `composition-diagram.md` still point at existing template files.

## Files Touched

| File | Nature of change |
|------|------------------|
| `.context/praxis/templates/generator/general.md` | Added two new sidebars (T1 and T4) between lines 77 and 95; no other content modified. |
| `.context/praxis/templates/evaluator/prompt-markdown-only.md` | Added two new H3 subsections (T3 and T2) between lines 100 and 126, inside Phase S; no other content modified. |
| `.context/praxis/specs/wordpress-integrations/tasks/wpi-1-review/handoffs/review-fix-result-1.md` | This handoff. |

No code-state files were touched. No composer state was modified. No `make wp` calls were issued.

## Validation

The phase deliverables themselves (composer.json, composer.lock, docker/README.md) were not touched, so the Appendix A and Appendix B verification suites from the review report stand unchanged. No type-check, lint, test, build, or composer-update is in scope; the template-catalogue edits are markdown-only and do not gate any mechanical check.

## Recommendations

- **Re-review**: NOT NEEDED. The four template-catalogue updates do not touch composer.json's version pins, the plugin list state, or the docs subsection's load-bearing identifiers; they are downstream prompt-template improvements that take effect on the next dispatch cycle that consumes them. Phase 1 itself is approved and unchanged.
- **Follow-on tasks**: None.
- **Documentation step routing**: The next step (documentation) should advance `current_phase` 1→2 and set `next_task` to `wpi-2-1`, per the human-decision Routing clause. Record this review-fix session and the template-catalogue updates in `progress/session-003.md` (or whichever session number is next).
- **Process observation**: T1 + T4 landing in the same file as adjacent sidebars worked cleanly because both apply to the same surgical-edit-on-canonical-files task shape; future template-catalogue updates that share a thematic surface should be co-located the same way.
