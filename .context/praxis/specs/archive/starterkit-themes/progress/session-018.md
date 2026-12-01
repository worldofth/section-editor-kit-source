## Session 18 - 2026-09-02T00:00:00Z

### Task: skt-4-4 - Document the commented-template convention (config link + data-shape list + inline threading)
**Status**: passed
**Complexity**: 30min
**Iteration**: 2 (generator iter-1 → evaluator iter-1 ITERATE → generator iter-2 → evaluator iter-2 PASS)

### Files Changed

**In-repo changes (task-folder handoffs and spec index updates):**
- `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` — new file, the single deliverable; authored in generator-1, refined in generator-2 after evaluator-1 findings, passed in evaluator-2.
- `.context/praxis/specs/starterkit-themes/progress/index.yaml` — appended session-018 entry and incremented total_sessions
- `.context/praxis/specs/starterkit-themes/tasks/index.yaml` — updated skt-4-4 status from `pending` to `passed`

### What Was Done

The documentation step recorded the outcomes of a two-iteration generator/evaluator cycle. The generator authored `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`, which formalizes the commented-template convention that Phase 5 (Blade starter kit) and Phase 6 (classic PHP starter kit) both follow. The convention is a terse, three-part header comment over every section template that threads the config source, the field types and their stored data shapes, and the markup threading.

**Iteration 1 (generator-1):** Authored the full convention doc with a dual-engine worked example (Hero block rendered in both Blade and classic-PHP comments), explicit terseness discipline, and a contrast block using the real `cta-1.blade.php` as a "what this lacks" illustration.

**Iteration 1 evaluator findings:** The evaluator flagged two issues: (1) the `cta-1` contrast block mislabeled the `description` field type as `text` when the live config declares `type: textarea` — the convention's own contract requires the field-list middle column to be "the SEK field type" exactly, and `textarea` is a distinct registered type; (2) the convention cited a theme `icon()` helper for `eyebrowIcon` threading that does not exist anywhere in the codebase (`rg -n "function icon" site/` returns zero hits), though the only existing icon-field precedent (`kitchen-sink.blade.php`'s `ksIcon`) prints the raw string with no helper at all.

**Iteration 2 (generator-2):** Fixed both findings. Changed the `cta-1` contrast block's `description` row to read `textarea` instead of `text`, then re-aligned the whole eight-row table columns for consistency. Replaced all citations of the unverified `icon()` helper (in both the general inline-threading definition and the Hero worked example's `eyebrowIcon` row, in both Blade and classic-PHP comment blocks) with accurate raw-string prose that matches the `ksIcon` precedent: "raw string (no resolving helper; matches ksIcon)". Applied the fix via `replace_all` across both engine idioms simultaneously to maintain byte-identical parity between the Blade and classic-PHP examples.

**Iteration 2 evaluator verification:** Confirmed both findings resolved. Spot-checked all eight `cta-1.yaml` fields against the live config and the doc line-for-line; re-verified the Hero worked example against `fieldwork-vocabulary.md`; confirmed no unverified `icon()` citations remain via `rg`; re-checked all eleven SEK field types named anywhere in the doc against their actual `.yaml` definitions in the field-types registry. All structural and data-shape assertions verified against live source. The dual-engine parity maintained: the Blade and classic-PHP Hero examples carry byte-identical field/type/shape/threading content, differing only in comment syntax and echo idiom. Verdict: **pass**.

### Implementation Audit

This task is a documentation step that grounds outcomes in reality. The evaluator ran a markdown-only evaluation cycle (Phase S, P, Q per the evaluator prompt's prescribed phases for convention docs) rather than code validation. Phase S verified the deliverable file structure (exactly one `.md` file, no theme/config files modified). Phase P verified pattern-parity: both engine-idiom comment blocks carry the same 8 fields in the same order with identical types and stored shapes, differing only in delimiter syntax and echo idiom. Phase Q verified qualitative correctness: prescriptiveness of the three-part structure, terseness discipline with concrete good-vs-verbose contrast, accuracy of field-type labels against live source, accuracy of stored-data shapes against fieldwork-vocabulary and live configs, accuracy of helper citations against actual codebase content. The phase-review-template note states that this task is exempt from `three-layered-portability-discipline` because the deliverable is a spec-internal convention doc authored AT this project FOR Phase 5/6 template work, not a portable cross-project artefact.

### Assumption Validation Log Audit

Read the spec's Assumption Validation Log at `.context/praxis/specs/starterkit-themes/spec.md:97-110`. The log contains nine assumptions, of which three directly relate to template work and documentation:
- **A3**: "The two themes stay in parity via parallel hand-authoring, differing only in render idiom" — Pending; not yet tested
- **A6**: "Terse header comments stay accurate without an automated check" — Pending; this task lays the groundwork by documenting the convention, but A6's actual validation ("stay accurate without an automated check") is tested empirically in Phase 5/6 when the templates are authored and used in practice
- **A8**: "Block 12 holds with `global-section` removed (sections + shortcode + link)" — Pending; visual rendering viability tested empirically in Phase 5

Per the documentation prompt (line 17-18): "This task lays the groundwork for **A6** but does NOT validate it — A6 is tested empirically as the Phase 5/6 templates carry the convention." The convention is now documented (groundwork complete), but the assumption that "terse header comments stay accurate WITHOUT AN AUTOMATED CHECK" remains a Phase 5/6 empirical test — the convention's own brevity is the guard, and only when Phase 5/6 authors carry it forward and reviewers assess the results will we know whether the discipline holds. **A6 status remains Pending** — not changed by this task, which provides the definition but not the live validation.

### Lessons Applied

The task's `lessons` array is empty (`[]`) — no lessons were prescribed for this documentation task. The corrections in iteration 2 were driven directly by the evaluator's two findings (blocking and non-blocking) rather than a prescribed lesson, in the spirit of spec-assumption-verification (verify field-type/helper claims against real source rather than restating prior drafts) even though that lesson isn't formally prescribed on this task.

### What This Teaches

The commented-template convention formalizes what a Phase 5/6 section template's header comment must cover: (1) a config-link line pointing from template to the section's `.sek.yml` entry; (2) a tabular field-list (one line per field: handle / SEK type / stored `_sek_data` shape / threading destination); (3) inline threading notes (where each field lands in markup, which helper threads it, which sub-key of a compound value is actually read). The doc states explicitly that this order is fixed — source → shape → destination is the reading order a developer needs.

The dual-engine worked example (Hero block, both Blade and classic-PHP idioms) teaches that the two themes differ only in render syntax, not in field definitions, stored shapes, or threading logic. The parity is byte-identical in the comment blocks: same eight fields, same types, same shapes, same threading descriptions. The `cta-1` contrast block teaches what a real, currently uncommented template lacks: no field-type labels, no stored-shape documentation, no "what gotcha is hidden here" threading notes. A Phase 5/6 author can copy this pattern directly.

The terseness discipline — terse and accurate, not verbose prose — is the convention's own guard against drift. A one-line field description beats a five-sentence narrative because brevity forces precision; every word carries load. The evaluator's verification (spot-checking field types against live config files, verifying helper citations against the codebase) demonstrates the discipline in action: accuracy beats completeness of narration.

### Next Action

Phase 4 is now complete: all four tasks (skt-4-1 vocabulary, skt-4-2 icons, skt-4-3 demo images, skt-4-4 commented-template convention) have `status: passed`. The phase-review task (skt-4-review) is now ready to run, which will audit Phase 4's collective outcome and prepare Phase 5 (Sage/Blade starter kit) to begin.
