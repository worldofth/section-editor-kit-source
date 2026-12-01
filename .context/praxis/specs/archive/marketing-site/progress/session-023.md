# Session 23 — Phase 6 review complete; advance to Phase 7

Timestamp: 2026-10-01T14:30:00Z

## Summary

Phase 6 review conducted and passed with successful REQUEST_CHANGES remediation. The phase's starter-kit ZIP subsystem (packaging script + README + Download CTA wiring) was found sound across all acceptance criteria. The review identified two Low-severity findings, both non-blocking: a plural-form task title imprecision and a string-fragile main-module detection. The review-fix step applied both fixes cleanly; all validations remain green. The human-decision gate approved all lesson recommendations and template catalogue updates. Phase 6 is now complete; advancing current_phase to 7 and next_task to ms-7-1.

## Review Findings

The review (Phase 6 review) produced one overarching verdict: **APPROVE** with a recommendation to apply REQUEST_CHANGES remediation.

### Severity Breakdown
- Critical: 0
- High: 0
- Medium: 0
- Low: 2

The two Low findings:

1. **L1 — ms-6-2 task title (plural/singular mismatch)**. The title in `tasks/index.yaml` says "Author kit READMEs (plural)" but research §5 specifies a single root README as the correct deliverable. The generator correctly authored one root `kit/README.md` — this is purely a label imprecision, not a deliverable gap. **Status: Fixed** by review-fix (title reworded to "Author kit root README").

2. **L2 — Main-module detection string-fragile**. The entrypoint check in `scripts/build-kit-zip.mjs:351` used a hand-built `import.meta.url === \`file://${process.argv[1]}\`` comparison, which is not portable to symlinked paths or Windows. **Status: Fixed** by review-fix (replaced with portable `pathToFileURL` from `node:url` module).

### Content Assessment

Appendix A (kit-packaging & activation audit) verdict: **MET**. The packaging script implements the research §5 contract exactly: lean exclude-set (`node_modules`/`vendor`/`.git`/logs), both themes bundled, Sage `public/build/` pre-built and injected, classic committed assets as-is. The build is green, the ZIP regenerates correctly, hook ordering is sound, and the graceful standalone-extraction guard is present. The README carries all five §5 items and is voice-clean. Both Download CTAs are wired to the real ZIP path, and the ms-4-1 install-story contradiction is reconciled. Assumption A1 is terminal **Confirmed** (not Pending) on grounded render evidence from two independent docker-WP cycles.

## Human Decisions

The human-decision gate returned three decisions:

1. **Decision 1: Code Findings — REQUEST_CHANGES (fix all)**. All findings (both Low) to be fixed; Appendix A (kit-packaging) verdict MET; all maker-visible decision points (plugin distribution, Sage pre-built, build-vs-extraction guard) ACCEPTED. Routed to review-fix.

2. **Decision 2: Lessons — APPROVE (all)**. All four lesson recommendations from the review's Section 2 approved:
   - `enumerate-then-reconcile-for-completeness-contracts`: ratified the ms-6-2 addition of a non-gated-artefact facet (manual sweep on kit README living outside CI).
   - `subprocess-injection-via-args-array`: captured the new Node-packaging-script surface.
   - `fixture-isolation-for-round-trip-tests`: documented the build-tooling throwaway-copy facet and Sage build isolation.
   - `host-vs-container-path-discipline`: added the docker-activation read-side manifestation (unzip to host, confirm in-container visibility before activate).

3. **Decision 3: Template Catalogue — APPROVE (all)**. Approved both template recommendations:
   - R1 (promoted content-authoring sub-variant): resolves the deferred ms-4-review R3; promoted a named `content-authoring` sub-variant of the `self-contained-astro-subpackage` sub-profile with empty `context[]`, runtime-read list, per-item content checklist, and manual enumerate-then-reconcile sweep.
   - R2 (new Node-build-script variant): created `templates/generator/node-build-script.md` documenting the ms-6-1 archetype with five load-bearing disciplines (git-ls-files enumeration, args-array subprocess, throwaway-copy isolation, generated-artefact gitignore, hook ordering + graceful skip + freshness guard).

## Remediation Applied

The review-fix step applied all remediation from the human-decision verdicts before this documentation step ran.

### Code Fixes
- **L1 fix**: `tasks/index.yaml` ms-6-2 title reworded from "Author kit READMEs" to "Author kit root README" (label reconciliation; no deliverable change).
- **L2 fix**: `marketing-site/scripts/build-kit-zip.mjs:351` replaced hand-built path comparison with portable `pathToFileURL(process.argv[1]).href` form; added import and explanatory comment.

### Lesson Index & Detail Files
No new lessons added. Four existing lessons received updated facet notes in both `lessons/index.yaml` summaries and matching `lessons/{id}.md` detail files:
- `enumerate-then-reconcile-for-completeness-contracts` (w3): Added non-gated-artefact facet (kit README manual sweep where CI cannot reach).
- `subprocess-injection-via-args-array` (w3): Added first standalone build/packaging-script application surface.
- `fixture-isolation-for-round-trip-tests` (w5): Added build-tooling throwaway-copy facet and Sage build isolation pattern.
- `host-vs-container-path-discipline` (w3): Added docker-activation read-side manifestation (unzip-to-host, confirm-in-container).

No weight changes; `total_lessons` remains 85.

### Template Catalogue Changes
- **R1 (content-authoring sub-variant)**: In-place promotion within `templates/generator/general.md`. Added a named `content-authoring` sub-variant that reached its three-application threshold (ms-4-1, ms-5-1, ms-6-2). Includes empty `context[]`, runtime-read list, content checklist, and manual enumerate-then-reconcile sweep for surfaces the automated gate cannot reach.
- **R2 (Node-build-script variant)**: Created new file `templates/generator/node-build-script.md` documenting the ms-6-1 packaging-script archetype with five load-bearing disciplines and cross-reference guidance. Registered in `templates/composition-diagram.md`.

## Validation Results

All marketing-scoped validation commands run and passed:

| Check | Result |
|-------|--------|
| `marketing-type-check` (astro check) | PASS — 42 files, 0 errors/warnings/hints |
| `marketing-test` (vitest run) | PASS — 2 files, 52/52 passing |
| `marketing-build` (clean dist + build) | PASS — exit 0, 7 pages, kit hook regenerated ZIP |
| `build:kit` standalone | PASS — ZIP emitted, Sage 77 / classic 50 files, byte-clean |

Appendix A re-verification (edit touched packaging script):
- **Subprocess sweep**: `rg -nF` for forbidden subprocess calls returned 2 hits, both inside file-header discipline comment. Zero executable forbidden calls.
- **Fixture-isolation byte-clean**: `git status --porcelain -- site/web/app/themes/` empty after build.
- **ZIP in both output dirs + hook ordering**: `starterkit-kit.zip` (247 KB) present in both `public/downloads/` and `dist/downloads/`, identical md5 — proves `astro:build:start` fired before Astro's static copy.
- **Entrypoint re-confirmation**: Standalone `npm run build:kit` fired `buildKitZip({ force: true })`, confirming the portable `pathToFileURL` check evaluates true.

Docker two-theme activation (A1) was not re-run (L2 edit is entrypoint-detection only, does not touch enumeration/isolation/injection/exclude-set). A1's terminal Confirmed state rests on ms-6-1's two independent docker render cycles.

## Coordination Notes & AVL Status

### Coordination Notes Disposition
Swept the spec's progress and tasks for open notes touching Phase 6 scope:

1. **`session-021.md:116` [ms-6-1 → ms-8-2]** — The gitignored ZIP must be committed into/regenerated in the extracted repo at Phase 8. **Re-carried OPEN** (correctly owned by Phase 8 ms-8-2; surface that must change is repo extraction, not Phase 6). No action.

2. **`session-017.md:96` [ms-4-1 Composer-dependency claim]** — Routed to ms-6-2 so marketing page and README tell one install story. **Already CLOSED** (closed in ms-4-review review-fix, session-018). ms-4-1 install-story contradiction reconciled across page and README (both now manual-wp.org-install story). No residual drift; no action.

3. **`session-020.md` [A5 analytics-posture → ms-7-1]** — **Re-carried OPEN**, owned by Phase 7 (PostHog config). Not Phase 6's to close.

### Assumption Validation Log Status
Checked Phase 6 AVL rows (spec.md lines 95–104):

- **A1 (Pre-built Sage renders on activation)**: Terminal **Confirmed**. Validation method: Both themes activated in docker WP; Sage rendered from pre-built `public/build/` post-Composer install; classic rendered from committed assets; both asset URLs HTTP 200; CSS confirmed real Tailwind v4. Outcome: Pre-built Sage `public/build/` (7 assets) renders on activation post-Composer; classic assets render as-is; both themes package lean with correct exclude-set. **Not changed from review state** (was already terminal Confirmed from ms-6-1).

- **A2–A6**: Terminal (no updates in this phase). A2 Confirmed (Phase 1), A3 Confirmed (Phase 3), A4 Pending (Phase 1, drift-detection deferred), A5 Pending (Phase 5, runtime validation deferred to Phase 7), A6 Confirmed (maker).

## Lessons Applied

The review-fix step cited four existing lessons as applied during remediation (no new lessons authored):

1. `enumerate-then-reconcile-for-completeness-contracts` (w3) — ratified ms-6-2's application as the first load-bearing use on a non-gated artefact (kit README).
2. `subprocess-injection-via-args-array` (w3) — applied to ms-6-1's new packaging-script surface.
3. `fixture-isolation-for-round-trip-tests` (w5) — applied to the build-tooling throwaway-copy Sage isolation pattern.
4. `host-vs-container-path-discipline` (w3) — applied to docker-activation verification (unzip-to-host, confirm-in-container read).

## Deferrals

No findings deferred. Both Low findings fixed; no Critical/High/Medium existed.

The three open coordination notes remain open (correctly owned by later phases). No code deferrals.

## Spec Progression

Phase 6 complete. Advancing to Phase 7.

- **current_phase**: Advanced from 6 to 7.
- **next_task**: Recomputed per priority order (retry candidates → next pending whose dependencies are all passed):
  - No retry candidates (no failed tasks remain).
  - Phase 7 tasks: ms-7-1 (depends on ms-3-3, passed) and ms-7-2 (depends on ms-3-3 + ms-6-1, both passed).
  - **First eligible Phase 7 task**: ms-7-1 (PostHog event hooks behind config).

No follow-on tasks carry forward from review scope.
