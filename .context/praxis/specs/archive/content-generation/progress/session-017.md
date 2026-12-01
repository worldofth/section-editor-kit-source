## Session 17 - 2026-08-04T10:00:00Z

### Task: cg-6-1 - log-emit template (calendar-piece + dated open-key log entry into the marketing tree, emit-only)

**Status**: passed  
**Complexity**: 2hr

### Summary

The log-emit generator template was authored and registered in the composition diagram. The template is the final praxis skill for the Phase 6 (Log-emit) pipeline: it specifies how a content task emits a finished, human-approved piece (anchor and/or channel derivatives) into the existing marketing tree as two coordinated point-in-time records — a calendar-piece file and a dated open-key log entry — under a strict emit-only boundary. The template embeds runtime-reverification of all five assumptions authoring time had validated against, forming the two-level discipline that both assures the frozen template's accuracy at write time and instructs the executing agent to re-read live sources rather than trusting the template should the marketing tree drift between authoring and execution.

### What was authored

The task authored `.context/praxis/templates/generator/log-emit.md` (115 lines), a generator template that specifies the emit-only step placing finished content into marketing surfaces. The template establishes:

**Role and boundary:** The template opens with a one-paragraph role statement naming the emitter's job: landing a finished, human-approved piece as two coordinated point-in-time records into the marketing tree's open-key log and calendar-piece surfaces, under a strict emit-only boundary where AI structures the record, the human owns the engagement-quality read, and marketing's review machinery accretes afterward.

**Context loading and target resolution:** A seven-item ordered resolution list that loads at execution time: (1) the subject id resolved at run time from the spec's parameters or the `./content/{piece}/` linkage, never hardcoded; (2) active-cycle resolution by listing `cycles/` and reading each `cycle.yaml` for `status: active`, mirroring the live `log` and `review` routes; (3) today's date and subject/cycle-scoped log and calendar-pieces paths, with an explicit warning against flat paths; (4) the piece(s) read from `./content/{piece}/` including `derivatives/{channel}.md` frontmatter; (5) the canonical marketing templates read live and read-only; (6) the `log` and `review` route SKILL.md files read live; and (7) research-findings §5 read live. The opening paragraph carries the level-2 runtime-reverification instruction: *"if any of them disagrees with what this template says about it, **the live file wins**, and you note the drift in your handoff."*

**The two coordinated emissions (load-bearing):** The template names exactly two emissions per publishable unit: (1) a calendar-piece file in the exact shape `.context/marketing/templates/calendar-piece.md` defines, carrying all seven frontmatter keys (`title`, `status` with its six-value enum, `publish`, `channel`, `race-stage` with its four-value enum, `pillar`, optional `campaign`, optional `derivative-of` set only for drive-to-article derivatives); and (2) a dated open-key log entry with the `## YYYY-MM-DD` heading, `- key: text` bullet grammar, and the open-key set's extensibility. Both emissions carry canonical-source pin sentences ("this calendar-piece shape mirrors that canonical template; any drift is a finding"; "This log-entry grammar mirrors `.context/marketing/templates/log.md`; any drift is a finding").

**Coined probe and engagement keys:** The template coins two new open-key log entries — `probe:` and `engagement:` — as extensions of the open-key set defined in `log.md`. The `probe:` key is agent-generated (structured, built into the template's own output format); the `engagement:` key is explicitly human-owned ("not yours to write... a shape the human fills in... never fabricate a verdict here"), creating a load-bearing split where AI structures the record and the human judges the engagement-quality assessment.

**Cycle-tier legibility check:** The template states explicitly "You do not emit three different payloads for three cycle tiers" and frames the check as a legibility verification against the live `review` route's Element 2, which reads calendar-piece frontmatter quantitatively (monthly tier) and the `engagement:` + `probe:` lines qualitatively (quarterly tier), with the weekly tier needing only the dated heading and one keyable bullet. This is a legibility check, not a payload branch.

**Emit-only boundary + closed-month guard + no-post-class-field:** The template enumerates five single-writer prohibitions (never write/pre-fill a review, never set/clear `completed:`, never mutate `cycle.yaml`/`kpis.yaml`/`plan.md`, never compute cadence, never edit another route's file), states the closed-month guard by name (checks `reviews/monthly/{YYYY-MM}.md`, declines the append on non-empty `completed:`, names the file and the immutability contract), and carries an explicit instruction never to add a `post-class:` key in any spelling ("Post class is inferred, not fielded").

**Two-spelling reconciliation:** A dedicated section states the underscored-read/hyphenated-set split explicitly: the derivative working file carries underscored `post_class:` and `derivative_of:` in its own frontmatter; the marketing-tree calendar piece uses hyphenated `derivative-of` and never `post_class:`. The two spellings are a deliberate cross-surface split, not a typo. The template also states `race-stage` is set-not-read: "there is nothing there to read."

**Catalogue registration:** The template was registered in `.context/praxis/templates/composition-diagram.md` on both required surfaces: a backtick-wrapped `### \`generator/log-emit.md\`` H3 subsection under `## Generator Templates` (immediately after the `derivative-generation.md` subsection), carrying the standard per-subsection shape (a "what it is" paragraph, a "What it contains" paragraph, "Suited for" list, "Examples" list, "Selection guidance" closing paragraph), AND a matching one-line entry in the `## Template Reference` → Generator Templates list (immediately after the `derivative-generation.md` line). Both surfaces name the same file and were confirmed to agree.

### Deviations from Plan

None. The task prompt's five spec-author assumption corrections (subject/cycle-scoped paths, the two-spelling reconciliation, `race-stage` set-not-read, the one-record/tiers-read-subsets cycle model, and the emit-only boundary) were all confirmed against the live marketing routes at authoring time and built directly into the template's prose rather than requiring a design pivot. The predecessor (`cg-5-1`) output was read and runtime-confirmed against the prompt's paraphrase; no divergence surfaced. The coined-key shapes, the AI-structured/human-added split, the per-piece assignment framing, the cycle-tier legibility structure, and the catalogue-entry wording were all authored from the plan's sketch without correction.

### Disposition Shifts

**Reinforced patterns:** The cross-source-schema-parity and spec-assumption-verification disciplines proved their value at both levels — authoring-time verification against live sources (Layer 1, recorded in the generator handoff) and embedded runtime-reverification instructions (Layer 2, baked into the template prose). The two-level discipline is now templated and ready for execution by `cg-7-1` and future content specs.

**Confirmed structural contracts:** The marketing tree's existing log and calendar-piece shapes are load-bearing and exactly fit the content pipeline's emit-only output. The cycle-tier model (one record read as subsets by three tiers) is confirmed at the live `review` route and translates cleanly into the template's legibility-check framing.

### Validations

No typecheck, lint, test, build, or browser validations apply to this task (per `tasks/index.yaml` entry `validations: []`).

### Lessons Applied

**cross-source-schema-parity** — Applied at three load-bearing points. (1) The calendar-piece emission section pins its canonical source explicitly ("this calendar-piece shape mirrors that canonical template; any drift is a finding") and lists all seven frontmatter keys verbatim with identical enum values and hyphenation (`race-stage`, not `race_stage`). (2) The log-entry emission section pins its canonical source ("This log-entry grammar mirrors `.context/marketing/templates/log.md`; any drift is a finding") and mirrors the open-key grammar exactly. (3) A self-check grepped the deliverable for both hyphenated marketing-tree keys and underscored working-file keys: all underscore hits (lines 21, 45, 86) are documented READ-side mentions of the derivative working file's own fields, and no instruction anywhere writes `race_stage` or `derivative_of` into the calendar piece. The dedicated two-spellings section is the discipline's sharpest application: it names the split as "deliberate... not a typo" and states `race-stage` is set-not-read, closing the loop on the hyphen-vs-underscore drift class entirely. The evaluator re-ran all parity greps independently and found all four elements hold under verification.

**spec-assumption-verification** — Applied two-level per the template-author-embeds-runtime-reverification sub-pattern. Level 1 (authoring time, recorded here): verified against the live `log` and `review` routes that emit paths are subject/cycle-scoped (both routes resolve `subjects/{subject-id}/cycles/{cycle-id}/...`); verified against `derivative-generation.md` that the working file carries underscored fields while marketing uses hyphenated `derivative-of`; verified that `race-stage` is set by log-emit not read from the derivative (checked: `derivative-generation.md` never emits `race-stage` in any spelling); verified the cycle-tier model is one record read as subsets against the live `review` route's Element 2 (exactly matches the three tiers' read surfaces); verified the emit-only boundary and closed-month guard match the live `log`/`review` routes' own stated Boundaries and Element 3. Level 2 (embedded in template): the Context-loading section's opening paragraph carries the sentence *"if any of them disagrees with what this template says about it, **the live file wins**, and you note the drift in your handoff"* (line 14), instructing the future executing agent to re-read live sources rather than trusting the frozen template — exactly the reverification-at-execution-time discipline that settles drift between authoring and run time.

### Git status and changes

```
$ git status --porcelain
 M .context/praxis/templates/composition-diagram.md
 M .context/praxis/diagrams/content-generation/content-piece-flow.md
?? .context/praxis/templates/generator/log-emit.md
```

Changes summary:
- `.context/praxis/templates/generator/log-emit.md` — new file, 115 lines. The log-emit generator template with role/goal statement, context-loading + target-resolution, the two coordinated emissions, coined keys with AI-structured/human-added split, cycle-tier legibility check, emit-only boundary + closed-month guard + no-post-class-field, two-spelling reconciliation, embedded runtime-reverification instruction, and output-format section.
- `.context/praxis/templates/composition-diagram.md` — added the `### \`generator/log-emit.md\`` H3 subsection under `## Generator Templates` (inserted between `derivative-generation.md` and `cross-source-schema-parity-briefing.md` subsections) and the matching one-line entry in `## Template Reference` → Generator Templates (inserted between `derivative-generation.md` and `mechanical-sweep.md` lines). Pure-addition diff, 18 lines.
- `.context/praxis/diagrams/content-generation/content-piece-flow.md` — updated `updated` date and added a changelog entry noting that the log-emit node is now realized by the template authoring.

### Assumption-Log audit

Confirmed the `## Assumption Validation Log` section in `.context/praxis/specs/content-generation/spec.md` (rows A1–A5 present). This task authors the log-emit template but does not run it to produce a real emission; Phase 6 (Log-emit) bears on none of A1–A5 directly. The five tracked assumptions remain unaffected:

- **A1** (The opt-in co-authoring/pause flag is inert by default) — Confirmed (cg-1-review, 2026-08-03)
- **A2** (The marketing cycle briefing is authoritative for the three corpus seams) — Confirmed (cg-2-review, 2026-08-03)
- **A3** (Facet-differentiated derivatives survive a lighter human-in-loop de-AI pass) — Pending
- **A4** (The content phase-review adapts cleanly from phase-review.md) — Confirmed (cg-4-review, 2026-08-03)
- **A5** (A human-judgement stopping condition works as acceptance) — Pending

No AVL rows advance or regress. This phase closes no AVL row.

