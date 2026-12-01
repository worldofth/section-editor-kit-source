# Review Fix: Phase 1 — marketing-framework (iteration 1)

Execution path: **inline** (markdown/YAML only; 3 code findings across 2 deliverable files + 2 template edits — within inline-path thresholds). Scoping honoured verbatim from `handoffs/human-decision-result-1.md`: Decision 1 REQUEST_CHANGES "fix all" (M1, L1, L2); Decision 2 lessons approved as written (no lesson edits); Decision 3 templates approved (T1, T2).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: `editorial-calendar` seed restates the File 9 frontmatter schema instead of describing a subject workshop (overlap risk with `production-workflow`) | Medium | Fixed | Rewrote the File 1 registry summary in `.frameworks/marketing/routes/init/SKILL.md:254` to a subject-facing workshop framing (calendar operating conventions — which pillars/channels populate it, publishing rhythm, campaign/derivative slotting). Applied the mirror fix to mf-1-2 `content-system.md:5` and `:13` (cross-deliverable coherence, in scope). Id kept (`editorial-calendar`); counts 5/4/1/4/1/2 and `total_frameworks: 17` untouched. |
| L1: Lifecycle-Role prose mislabels 5 routes as "the living-document routes" | Low | Fixed | `init/SKILL.md:10` label corrected to "the living-document, cycle, synthesis, and ad-hoc routes" per routes.md taxonomy (only `log`/`review` are Living Documents). |
| L2: `conversion-hub` seed borders on a term rather than a workshop | Low | Fixed | Rewrote the summary in `init/SKILL.md:196` from a "Defines the website's role…" definitional framing to a workshop framing ("Works through the website's role… and the conversion actions each audience segment should complete there"). `strategy.md` terminology reservation left untouched (correct as-is). |

## Deferred Findings

None. The human's "fix all" pulled every finding (M1, L1, L2) into this cycle; the reviewer's forward-route recommendations (M1→mf-3-1, L2→mf-2-1) were overridden at seed level per the recorded decision. The id-owning tasks remain authoritative for final id/definition selection under the File 1 backport contract, but no residual finding is deferred here.

## Lesson Changes Applied

None. The review's Section 2 recommended no new lessons, no weight changes, no deprecations/merges; Decision 2 approved as written. No `lessons/index.yaml` or `lessons/{id}.md` edits.

## Template Catalogue Changes Applied

- **T1** (medium) — `.context/praxis/templates/evaluator/prompt-markdown-only.md`: added the **"Entry-Scoped Count Verification for Registry-Shape Sub-Checks"** subsection under Phase P. Prescribes indent-anchored (`rg -c '^    repeatable: true'`) or File-block-range-scoped (`sed -n '<start>,<end>p' | rg -c`) counts over an unscoped whole-file `rg -c`, names the semantic explicitly, and cross-references the `- id:` entry count. Cites mf-1-3 origin (unscoped count returns 4 = 2 entries + maintenance comment + verification-table row).
- **T2** (low) — `.context/praxis/templates/generator/skill-implementation.md`: added the **"Inner-Fence Bookkeeping for Inline-Template SKILLs"** subsection. Instructs identifying up front which inline `### File k of N` blocks carry inner triple-backtick fences (needing a four-backtick outer fence), stating the choice inline, and re-reading each four-backtick block post-Write. Cites mf-1-3 File 3 (`session.md`) origin.
- **Composition diagram sync**: reviewed, no changes needed. Both `generator/skill-implementation.md` and `evaluator/prompt-markdown-only.md` already carry catalogue subsections and Template Reference entries in `composition-diagram.md`. T1/T2 are in-file refinements that do not add, rename, remove, or materially re-scope either template's purpose/applicability, so no catalogue-selection metadata changed (per the base template's "state explicitly if no update was needed" rule).

## Validation

Markdown/YAML-only remediation; spec carries `validations: []` (no npm/PHP gates — per the plan's uniform Evaluator Selection decision). Re-ran the finding-specific greps prescribed by the review-fix prompt. Before/after evidence:

| Check | Result |
|-------|--------|
| `total_frameworks:` | `17` (unchanged) |
| Registry entries (`^  - id:` in the 142–281 registry range) | 17 (line 407 `id: q1` is the File 3 session-template placeholder, not a registry entry) |
| Per-category counts (`^    category:`) | situation-objectives 5 / strategy 4 / channel-plans 1 / content-system 4 / campaigns 1 / measurement 2 — exact |
| `repeatable: true` entry-scoped (`^    repeatable: true`) | 2 ✓ (unscoped `rg -c` = 4, exactly the T1 case) |
| `editorial-calendar` + `conversion-hub` ids | both present, intact |
| Portability sweep on both touched files (`wp-component-editor\|wce-config\|section-editor-kit\|tom-hopkins\|wordpress\|wp-admin\|npm run\|make up\|docker\|\bsek\b`, `-i`) | 0 hits |
| Underscored anti-finding variants (`race_stage`, `derivative_of`, `framework_id`, `logic-treatment-tags`) in touched files | 0 hits |
| Removed old strings (5 superseded phrases) | 0 hits — all gone |
| `editorial-calendar` coherence sweep across `.frameworks/marketing/` | remaining mentions all legitimate (File 9 calendar-piece template = the actual frontmatter schema; docs README runtime-artefact narrative; success-report id list) |

No runtime source (`src/`, plugin `includes/`) was touched, so the post-closure-audit gate-re-run clause does not apply.

## Files Changed

- `.frameworks/marketing/routes/init/SKILL.md` — 3 edits (L1 prose label line 10; L2 conversion-hub summary line 196; M1 editorial-calendar summary line 254)
- `.frameworks/marketing/templates/categories/content-system.md` — 2 edits (M1 mirror: framework list line 5; default-ordering line 13)
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — T1 subsection added under Phase P
- `.context/praxis/templates/generator/skill-implementation.md` — T2 subsection added
- `.context/praxis/specs/marketing-framework/progress/session-005.md` — new progress session (type: review-fix)
- `.context/praxis/specs/marketing-framework/progress/index.yaml` — registered session 5, bumped total/last to 5

## Intended Wave Commit Message (orchestrator owns the commit)

```
[mf]: fix - Phase 1 review remediation (M1/L1/L2 + templates T1/T2)

Reframe editorial-calendar (M1) and conversion-hub (L2) registry seeds from
schema/term restatements to subject-facing workshop summaries; mirror the
editorial-calendar reframe into content-system.md. Correct the init SKILL's
Lifecycle-Role route-grouping label (L1) to match routes.md taxonomy.

Templates: add entry-scoped registry-count guidance to the markdown-only
evaluator (T1) and inner-fence bookkeeping guidance to the skill-implementation
generator (T2), both cited to mf-1-3.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>
```

## Recommend Re-Review

Recommend a Phase 1 re-review to confirm the remediation before unblocking Phase 2 (mf-2-1). All finding-specific greps pass; the canonical-schema surface remains clean (counts, portability, anti-finding variants unchanged).
