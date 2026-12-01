## Session 5 - 2026-07-20T13:53:16Z

### Task: mf-1-review - Phase 1 review remediation (review-fix)
**Status**: passed
**Type**: review-fix

### What was done

Applied the human-scoped remediation for the Phase 1 review of marketing-framework. The human's decision (recorded in `handoffs/human-decision-result-1.md`) was REQUEST_CHANGES "fix all" on the code findings (M1, L1, L2 — all severities, overriding the reviewer's forward-route recommendation), Approve on lessons (no lesson edits — report recommended none), and Approve on both template catalogue recommendations (T1, T2). All fixes were applied inline (markdown/YAML only; three code findings across two deliverable files, plus two template edits — well within the inline-path thresholds).

**M1 — `editorial-calendar` schema-restatement → subject-facing workshop.** The File 1 registry seed in `.frameworks/marketing/routes/init/SKILL.md:254` described the fourth content-system framework as "The piece-level calendar frontmatter contract (status, publish, channel, race-stage, pillar, optional campaign / derivative-of)" — a restatement of the framework-level fixed schema already authored canonically in File 9 (`calendar-piece.md`), with overlap risk against `production-workflow` (the 3rd content-system slot). Rewrote the summary to describe a genuine subject-facing workshop: "Establishes the subject's editorial-calendar operating conventions — which pillars and channels populate the calendar and the publishing rhythm per channel, and how campaign bursts and derivative pieces slot into the schedule". This is distinct from `production-workflow` (production cadence within the capacity envelope) and no longer restates the File 9 frontmatter schema. Applied the mirror fix to mf-1-2's `content-system.md` (cross-deliverable coherence, in scope per the review-fix prompt): line 5's "the editorial calendar's piece-level frontmatter contract (`status`, `publish`, ...)" and line 13's "the calendar frontmatter contract closes the category, since it is the mechanical surface every other framework in this category ultimately writes to" both reframed to the calendar's operating conventions. The `editorial-calendar` id itself was kept (id-rename authority sits with mf-3-1 under the File 1 backport contract; the human's fix scope named the seed summary); the counts 5/4/1/4/1/2 and `total_frameworks: 17` are untouched.

**L1 — loose route-grouping label in Lifecycle Role prose.** `init/SKILL.md:10` labelled `log`, `review`, `new-cycle`, `synthesise-plan`, and `check` collectively as "the living-document routes", but routes.md's canonical taxonomy files only `log`/`review` as Living Documents (`new-cycle` = Cycle, `synthesise-plan` = Synthesis, `check` = Ad-hoc). Corrected the label to "the living-document, cycle, synthesis, and ad-hoc routes"; the sentence's point (these routes need a scaffolded tree to read/write) is preserved.

**L2 — `conversion-hub` seed borders on a term rather than a workshop.** `init/SKILL.md:196` seeded the summary as "Defines the website's role as the always-on conversion destination reach/act activity drives toward and convert/engage activity happens on" — a definitional/terminology framing. Rewrote to a workshop framing with its own coverage-lens flavour: "Works through the website's role as the always-on conversion destination — the pages and paths reach/act activity drives toward and where convert/engage actions happen — and the conversion actions each audience segment should complete there". `strategy.md`'s terminology reservation of "conversion hub" (Category 2 terminology-discipline home) is correct as-is and was left untouched.

**T1 — evaluator template registry-count disambiguation.** Added an "Entry-Scoped Count Verification for Registry-Shape Sub-Checks" subsection under Phase P of `.context/praxis/templates/evaluator/prompt-markdown-only.md`. It prescribes indent-anchored (`rg -c '^    repeatable: true'`) or File-block-range-scoped (`sed -n '<start>,<end>p' | rg -c`) counts instead of an unscoped whole-file `rg -c`, names the semantic explicitly, and cross-references the `- id:` entry count. Cites mf-1-3 as the origin (unscoped count returns 4: 2 entries + maintenance-note comment + verification-table row).

**T2 — generator template inner-fence bookkeeping.** Added an "Inner-Fence Bookkeeping for Inline-Template SKILLs" subsection to `.context/praxis/templates/generator/skill-implementation.md`. It instructs identifying up front which inline `### File k of N` blocks carry inner triple-backtick fences (requiring a four-backtick outer fence), stating the fence choice inline, and re-reading each four-backtick block post-Write. Cites mf-1-3's File 3 (`session.md`) as the origin.

Composition diagram: reviewed, no change needed — both `generator/skill-implementation.md` and `evaluator/prompt-markdown-only.md` already have catalogue subsections and Template Reference entries in `composition-diagram.md`; T1/T2 are in-file refinements that do not alter either template's purpose, applicability, or "suited for" scope, so no catalogue-selection metadata changed.

### Lessons Applied

No lessons were prescribed for this review-fix step (the review's Section 2 recommended no new lessons and no weight changes; Decision 2 approved that as-is). No lesson index edits were applied.

### Validation

Markdown/YAML-only remediation; the spec carries `validations: []` (no npm/PHP gates). Re-ran the finding-specific greps per the review-fix prompt:

- Registry parity on the touched File 1 block: `total_frameworks: 17` present; 17 registry entries; per-category counts 5/4/1/4/1/2 exact; `repeatable: true` entry-scoped = 2 (unscoped = 4, exactly as T1 documents); `editorial-calendar` and `conversion-hub` ids intact.
- Portability sweep on both touched files (`wp-component-editor|wce-config|section-editor-kit|tom-hopkins|wordpress|wp-admin|npm run|make up|docker|\bsek\b`): 0 hits.
- Underscored anti-finding variants (`race_stage`, `derivative_of`, `framework_id`, `logic-treatment-tags`) in touched files: 0 hits.
- Removed old strings (all five superseded phrases): 0 hits.
- Coherence sweep for `editorial-calendar` across the marketing tree: remaining mentions are all legitimate (File 9 calendar-piece template, which IS the frontmatter schema; the docs README runtime-artefact narrative; the success-report id list).

### Next action

- Recommend a Phase 1 re-review to confirm the remediation, then unblock Phase 2 (mf-2-1). The forward-routing carry (M1 to mf-3-1, L2 to mf-2-1) is now satisfied at the seed level; the id-owning tasks remain authoritative for final id/definition selection under the File 1 backport contract.

---
