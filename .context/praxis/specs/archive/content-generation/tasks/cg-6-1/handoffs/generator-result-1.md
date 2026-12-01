# Generator Result — cg-6-1

## What was implemented

Authored `.context/praxis/templates/generator/log-emit.md`, the `log-emit` generator template: the reusable prompt a future content spec's log-emit task runs to land one finished, human-approved content piece (the anchor and/or its channel derivatives) into the existing marketing tree as two coordinated point-in-time records — a calendar-piece file and a dated open-key log entry — under a strict emit-only boundary. The template never drafts, revises, or de-AI-passes any prose; it is a hand-off point where content-generation's finished output becomes marketing's input.

Registered the template in `.context/praxis/templates/composition-diagram.md` on both required surfaces: a backtick-wrapped `### \`generator/log-emit.md\`` H3 subsection under `## Generator Templates` (immediately after `derivative-generation.md`, before `cross-source-schema-parity-briefing.md`), carrying the standard per-subsection shape (a "what it is" paragraph, a "What it contains" paragraph, a "Suited for" list, an "Examples" list, a "Selection guidance" closing paragraph mirroring the sibling generator-template entries), AND a matching one-line entry in the `## Template Reference` → Generator Templates list (immediately after the `derivative-generation.md` line, before `mechanical-sweep.md`). Both surfaces name the same file and were confirmed to agree (see Acceptance Reasoning).

No content spec, `./content/` tree, real derivative, real marketing emission, or cross-posting (cg-7-1) template was authored — all out of scope per the task prompt and confirmed absent from `git status`.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/templates/generator/log-emit.md` — new file (115 lines). The `log-emit` generator template: role/goal statement; a "What this step is — and is not" scoping section; context-loading + subject/cycle-scoped target-resolution list; the two coordinated emissions (calendar-piece file + dated open-key log entry) with per-emission canonical-source pin sentences; the coined `probe:`/`engagement:` keys with the AI-structured/human-added split; the cycle-tier legibility check (one record, tiers read subsets); the emit-only single-writer boundary + closed-month guard + no-post-class-field; the two-spellings reconciliation (`post_class:`/`derivative_of:` underscored read vs `derivative-of` hyphenated set, `race-stage` set-not-read); a Boundaries section; a "What this step does NOT do" section; and an output-format section.
- `/data/projects/wp-component-editor/.context/praxis/templates/composition-diagram.md` — added the `### \`generator/log-emit.md\`` H3 subsection under `## Generator Templates` (inserted between the `derivative-generation.md` subsection and the `cross-source-schema-parity-briefing.md` subsection) and the matching one-line entry under `## Template Reference` → Generator Templates (inserted between the `derivative-generation.md` line and the `mechanical-sweep.md` line). No other content in this 1279+-line catalogue file was touched.

## Deviations

None. The task's five spec-author assumption corrections (subject/cycle-scoped paths, two-spelling reconciliation, `race-stage` set-not-read, one-record/tiers-read-subsets cycle model, and the emit-only boundary as the live routes state it) were all confirmed against the live sources at authoring time and built directly into the template's prose rather than requiring a design pivot — see the Predecessor Output Runtime-Read Confirmation below.

## Predecessor Output Runtime-Read Confirmation

Read `cg-5-1`'s `handoffs/generator-result-1.md` (its sole passing iteration) and the live `.context/praxis/templates/generator/derivative-generation.md` it produced. Confirmed the predecessor's actual output matches the task prompt's paraphrase exactly: the derivative working file at `./content/{piece}/derivatives/{channel}.md` records `post_class: drive-to-article | native-value | probe` and, only for drive-to-article, `derivative_of: <anchor piece slug>`, both underscored, in its own frontmatter — and `derivative-generation.md`'s own prose states verbatim that marketing-tree emission "is log-emit's job (Phase 6)". No divergence between the prompt's paraphrase and the live predecessor artefact surfaced; the two-spellings section in `log-emit.md` is built directly on this confirmed shape.

## Acceptance Reasoning

Enumerating the contract this deliverable meets, per element:

1. **Role/goal statement** — `log-emit.md` opens with a one-paragraph role statement (lines 1–3 region) naming the emitter framing: lands a finished, human-approved piece as two coordinated point-in-time records, emit-only, AI structures the record, human owns the engagement read, marketing's review machinery (not this step) accretes.

2. **Context-loading + target-resolution list** — the `## Context loading and target resolution on startup` section enumerates a seven-item ordered resolution: (1) subject id resolved at run time, never hardcoded, from the content spec's parameters or the `./content/{piece}/` linkage — states this explicitly; (2) active-cycle resolution by listing `cycles/` and reading each `cycle.yaml` for `status: active`, mirroring the live `log`/`review` routes; (3) today's date + subject/cycle-scoped log and calendar-pieces paths, explicitly warning against a flat path; (4) the piece(s) read from `./content/{piece}/` including `derivatives/{channel}.md` frontmatter; (5) the canonical marketing templates read live and read-only; (6) the `log`/`review` route SKILL.md files read live; (7) research-findings §5 read live.

3. **Two coordinated emissions in the exact `calendar-piece.md` shape + dated open-key log entry** — the `## The two coordinated emissions (load-bearing)` section names exactly two emissions per publishable unit ("Not three payloads... nothing beyond these two files"). Emission 1 lists all seven `calendar-piece.md` frontmatter keys verbatim (`title`, `status` with its six-value enum, `publish`, `channel`, `race-stage` with its four-value enum, `pillar`, optional `campaign`, optional `derivative-of`) and states `derivative-of` is set to the anchor's slug only for drive-to-article. Emission 2 names the `## YYYY-MM-DD` heading, the `- key: text` grammar, never-duplicate-heading, and one-bullet-is-valid.

4. **Coined `probe:`/`engagement:` keys with AI-structured/human-added split** — the `## The coined keys` section names both keys explicitly, states the open-key set's extensibility per the log template's own comment, and makes the split load-bearing: `probe:` is agent-generated; `engagement:` is explicitly "not yours to write," given as a fill-in shape for the human, with an explicit "never fabricate a verdict here" instruction.

5. **Cycle-tier legibility check (one record, tiers read subsets)** — the `## Cycle-tier shape verification` section states "You do not emit three different payloads for three cycle tiers," names the three tiers' subsets (weekly/log heading+bullet, monthly frontmatter fields, quarterly `engagement:`+`probe:` lines), and instructs a runtime re-read of the live `review` route's Element 2 as "a legibility check, not a payload branch."

6. **Emit-only boundary + closed-month guard + no-post-class-field** — the `## The emit-only boundary` section enumerates the five single-writer prohibitions (never write/pre-fill a review, never set/clear `completed:`, never mutate `cycle.yaml`/`kpis.yaml`/`plan.md`, never compute cadence, never edit another route's file), states the closed-month guard by name (checks `reviews/monthly/{YYYY-MM}.md`, declines the append, names the file + immutability contract), and states "Post class is inferred, not fielded" with an explicit instruction never to add a `post-class:` key in any spelling.

7. **Two-spelling reconciliation** — the dedicated `## The two spellings` section states the underscored-read/hyphenated-set split explicitly ("the two spellings are a deliberate cross-surface split, not a typo") and states `race-stage` is set-not-read ("there is nothing there to read").

8. **Runtime-reverification instruction (spec-assumption-verification level 2)** — the Context-loading section's opening paragraph carries the sentence: *"if any of them disagrees with what this template says about it, **the live file wins**, and you note the drift in your handoff. This is not boilerplate..."* (`log-emit.md` line 14). This is the level-2 instruction directing the future executing agent to re-read live sources rather than trust the frozen template.

9. **Cross-source-schema-parity self-check (Layer 1 generator-side `rg -F`)** — run after authoring, output below.

10. **Catalogue-registration confirmation (both surfaces)** — `rg -c '^### .generator/log-emit'` against `composition-diagram.md` returns `1` (below), confirming the H3 subsection landed with the correct backtick-aware anchor; `rg -n '^- \`generator/log-emit.md\`'` returns exactly one match at line 1173 in the `## Template Reference` → Generator Templates list. Both name `generator/log-emit.md` — confirmed to agree.

### Cross-source-schema-parity self-check output

```
$ rg -c '^### .generator/log-emit' .context/praxis/templates/composition-diagram.md
1

$ rg -n '^- `generator/log-emit.md`' .context/praxis/templates/composition-diagram.md
1173:- `generator/log-emit.md` — `log-emit` content-pipeline step authoring: ...

$ rg -n 'race_stage|derivative_of|post_class' .context/praxis/templates/generator/log-emit.md
21:4. **The piece(s) being logged**, read from `./content/{piece}/`: the anchor `draft-v{n}.md` (latest version), and — for a derivative emission — the relevant `derivatives/{channel}.md` working file(s), reading their `post_class:` and (when present) `derivative_of:` frontmatter.
45:`derivative-of` is set to the anchor's slug only when the derivative working file's own frontmatter records `post_class: drive-to-article` — read that stance from the working file's `derivative_of:` field (see the two-spellings section below) and carry the value across. A `native-value` or `probe` derivative — and the anchor itself — omit `derivative-of` entirely; do not write an empty or null value, omit the key.
86:- The derivative **working file** (`derivative-generation`'s output) records the post-class stance in its own frontmatter with **underscored** fields — `post_class:` and `derivative_of:`. The marketing-tree **calendar piece** uses the **hyphenated** `derivative-of` key. You **read** the working file's `derivative_of:` and you **set** the calendar piece's `derivative-of` — the two spellings are a deliberate cross-surface split, not a typo, and you must never normalise one into the other in either direction.

$ rg -F -e 'SEK' -e 'tom-hopkins' -e 'sek.dev' .context/praxis/templates/generator/log-emit.md
(zero hits — exit code 1)

$ git status --porcelain
 M .context/praxis/templates/composition-diagram.md
?? .context/praxis/templates/generator/log-emit.md
```

All three underscore-variant hits (lines 21, 45, 86) are the deliberate READ-side mentions of the derivative working file's own fields, exactly as the two-spellings section documents — none is an instruction to write `race_stage`, `derivative_of`, or `post_class` into the marketing-tree calendar piece or log entry. Zero brand/domain leaks. `git status` shows exactly the two declared deliverables plus this task's own bookkeeping (handoffs, not yet staged) — no application source, no `./content/` tree, no real marketing emission, no edits to `translate-to-angle.md`, `draft-de-ai.md`, `de-ai-checklist.md`, `derivative-generation.md`, `review/content-phase-review.md`, the marketing corpus, the marketing templates, or the spec.

## Lessons applied

- **`cross-source-schema-parity`** — applied at three points. (1) The calendar-piece emission section pins its canonical source explicitly: *"The frontmatter is in the exact shape `.context/marketing/templates/calendar-piece.md` defines — this calendar-piece shape mirrors that canonical template; any drift is a finding"* (line 34), and lists all seven keys verbatim including the exact enum values for `status` and `race-stage`. (2) The log-entry emission section pins its canonical source: *"This log-entry grammar mirrors `.context/marketing/templates/log.md`; any drift is a finding"* (line 49). (3) The self-check above re-greps the deliverable for both the hyphenated marketing-tree keys and the underscored working-file keys, confirming zero unintended drift — the only underscore hits are the documented, deliberate read-side mentions. The dedicated `## The two spellings` section is the discipline's sharpest application: it names the hyphen-vs-underscore split as "deliberate... not a typo" per the lesson's exact guidance on this drift class.

- **`spec-assumption-verification`** — applied two-level per the `template-author-embeds-runtime-reverification` sub-pattern. Level 1 (authoring time, recorded here): verified against the live sources that (a) the emit paths are subject/cycle-scoped (confirmed by reading the `log` and `review` routes' Context Loading sections, both of which resolve `subjects/{subject-id}/cycles/{cycle-id}/...` rather than a flat path); (b) the derivative working file carries underscored fields while the marketing tree uses hyphenated `derivative-of` (confirmed by reading `derivative-generation.md` §"The three post classes and their inference," which states this split verbatim); (c) `race-stage` is set by log-emit, not read from the derivative file (confirmed — `derivative-generation.md` never emits `race-stage`, and its own frontmatter schema shown at the end of that template has no `race-stage` field); (d) the cycle-tier model is one record read as subsets (confirmed against the live `review` route's Element 2, which names exactly the three read surfaces `log-emit.md`'s legibility-check section enumerates); (e) the emit-only boundary and closed-month guard match the live `log`/`review` routes' own stated Boundaries and Element 3. Level 2 (embedded in the template): the sentence at `log-emit.md` line 14 — *"if any of them disagrees with what this template says about it, **the live file wins**, and you note the drift in your handoff"* — instructs the future executing agent to re-read the live marketing templates, the `log`/`review` routes, and research-findings §5 at run time rather than trusting this template's frozen paraphrase, satisfying the two-level discipline's second half.
