# Human Decision Prompt — wpi-1-review: Phase 1 review

This step pauses the pipeline for human review of Phase 1. The orchestrator presents the review report's findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The Phase 1 review report includes two appendices after Section 3: Appendix A (Composer Install Verification) and Appendix B (Documentation Verification). Read those appendices before issuing Decision 1; Appendix A's per-site plugin-list outcomes and the CF7 resolved-version check are load-bearing for the APPROVE / REQUEST_CHANGES / BLOCK call, and Appendix B's six-point coverage audit governs the docs verdict.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**Composer install verification (from Appendix A):**

Appendix A re-runs the composer + plugin-list verifications independently of the task evaluators' runs. The load-bearing outcomes are:

- `site/composer.json` contains both wpackagist entries with the correct caret pins (`^6.1` for CF7, `^27.6` for Yoast SEO). A pin drift is a High finding; a missing entry is a Critical finding.
- `site/composer.lock` resolves CF7 to a `6.1.x` version (a `6.2.x` resolution is a Critical finding — it forces PHP 8.3+ which the dev stack does not currently provide).
- `site/web/app/plugins/contact-form-7/` and `.../wordpress-seo/` exist on disk and are gitignored. An untracked listing under either path means Bedrock's installer-paths routing is broken.
- Both Docker sites show both plugins as `active` per `make wp SITE=<site> plugin list --status=active`. A deactivated plugin on either site is a Critical finding.

**Documentation verification (from Appendix B):**

Appendix B confirms the new docker/README.md subsection covers the six required points (composer declarations, fresh-clone install command, per-site activation, plugin-list verification, volume-destruction caveat, version-pin rationale), all command shapes are runnable, surrounding sections are byte-identical, and any cross-references resolve.

### Options

**APPROVE** — No code issues need fixing. All Appendix A verifications passed; the docs subsection is complete and accurate. The pipeline advances past review-fix to documentation, which advances `current_phase` from 1 to 2 and updates `next_task` to `wpi-2-1`.

Use when:
- No critical or high-severity findings exist.
- Appendix A's composer + lockfile + per-site plugin-list checks all pass.
- Appendix B's six-point coverage audit and command-shape check pass.
- Cross-task consistency between wpi-1-1 and wpi-1-2 is clean (the docs accurately reflect what wpi-1-1 landed).

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist (version-pin drift, missing docs point, inaccurate command shape, parity violation outside the deliverable surface).
- A docs claim drifted from the actual composer.json or live plugin state.
- An assumption-log row was advanced without supporting Phase 1 evidence.

Note: "Fix all" means every severity level — high, medium, and low.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed`. Human intervention is required before the pipeline can continue.

Use when:
- CF7 resolved to a `6.2.x` version (PHP 8.2 incompatibility).
- A plugin payload is missing on disk (composer install partially failed and went unreported).
- A plugin is deactivated on either Docker site despite the docs claiming activation.
- `composer.json`'s `allow-plugins` block was mutated without a declared deviation.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale ("APPROVE: composer entries clean; both sites active; docs cover all six points").
- `REQUEST_CHANGES` — optionally specifying findings to address.
- `BLOCK` — with a brief explanation of what must be resolved.

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges. Phase 1 prescribed no lessons at the task level.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

If composer's `allow-plugins` prompt behaviour, Bedrock's `installer-paths` routing surface, or any other Phase 1-specific pattern surfaced repeatedly across wpi-1-1 and wpi-1-2 and is worth codifying as a lesson, the review may have proposed it in Section 2.

For each recommendation, respond with one of:
- **Approve** — apply this change as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations. Phase 1's two tasks both adapted `generator/general.md` + `evaluator/prompt-markdown-only.md` + `documentation/standard.md` for small surgical-edit tasks against canonical project files (composer.json, docker/README.md). If that pattern stabilises across future similar tasks, Section 3 may propose codifying it as a catalogue variant.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation.
- **Decision 1 APPROVE** → skips review-fix; advances to documentation.
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates.

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The documentation step runs regardless of the human-decision path; it is the single writer of this task's status to `tasks/index.yaml` and the progress session to `progress/index.yaml`. On APPROVE, documentation advances `current_phase` from 1 to 2 (the next phase houses SectionRenderService extraction) and sets `next_task` to `wpi-2-1`.
