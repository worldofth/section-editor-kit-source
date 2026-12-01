## What was implemented

Wired `voice.yaml` + the condensed `voice-rulebook.md` (authored by predecessor task `dvr-1-1`) into the
three praxis template files that govern future docs-content authoring, so the docs-voice regression this
spec remediates cannot recur silently: the content pipeline previously never referenced the voice
authority, so the first authored docs page set a de-facto voice and it propagated unchecked. This task is
the prevention half of the spec's two-mechanism defence (upstream authoring-time prevention here; the
downstream mechanical vitest gate is a separate phase).

Seven surgical edits landed across three files:

**`.context/praxis/templates/generator/product-docs-content.md`** (five edits):

1. Added a voice-authority bullet to the `## Context` reads list naming `voice.yaml` +
   `voice-rulebook.md` as a standing Mode-B runtime-read entry, with an explicit instruction to re-read
   both live each session and let the live file win over any paraphrase (the load-bearing second level of
   `spec-assumption-verification`).
2. Softened the "not a voice pin" disclaimer in the Selection Guidance's `strings-extraction.md`
   comparison bullet: the truthfulness/factual-accuracy pin remains primary and undisplaced, and a
   register-conformance obligation is now stated as additive to it, pointing at the new Discipline 5.
3. Sharpened Discipline 1's register sentence: replaced the self-referential "match the docs register"
   framing with an explicit split — siblings remain authoritative for mechanics, structure, and depth;
   `voice.yaml` + the rulebook are authoritative for voice and register, citing the docs tone-by-context
   entry and the terminology/banned-term bank by name.
4. Added a fifth load-bearing discipline, **Voice-conformance discipline**, mirroring Discipline 4's
   confirmatory-leak-grep shape: conform to the hard mechanical rules and banned-term bank, run a
   confirmatory self-grep (`rg -c '—'` returns 0, plus a banned-term grep with a code/import-path
   allowlist), and report zero-hit evidence per page. Updated the discipline-count heading
   (`### The Four Docs-Specific Disciplines` → `### The Five Docs-Specific Disciplines`) and the two other
   "four" references (the Selection Guidance intro paragraph's "plus the four docs-specific disciplines
   below" and the `## Your Task` paragraph's "obeying the four disciplines below") in lockstep so heading
   and body agree.
5. Extended the `## Output Format` Acceptance Reasoning item to require the voice-conformance grep
   evidence (zero em-dash + zero banned-term hits per page) alongside the existing truthfulness /
   manifest-reconcile / tier-leak evidence lines.

**`.context/praxis/templates/generator/skill-implementation.md`** (one edit):

Added a standing note directly after item 3 of the `## Content-Authoring Adaptation` section (before the
existing "Portability sweep scope" note), recording the convention that prose-authoring content tasks —
deliverables the reader consumes for register (docs, marketing, onboarding, error, handover, support
copy) — MUST carry `voice.yaml` + the rulebook in their runtime-read list as a standing Mode-B entry, per
`context-references-conventions.md`'s framing of `voice.yaml` as a stable canonical anchor.

**`.context/praxis/templates/evaluator/prompt-markdown-only.md`** (one edit):

Added a **Voice-conformance anti-pattern grep** bullet to Phase Q's qualitative checklist, immediately
after the existing "Style adherence" bullet. It directs the evaluator to replay the generator's self-grep
independently for any reader-facing prose deliverable carrying the voice-conformance discipline: an
em-dash grep (`rg -c '—'` returns 0) and a scoped banned-term grep against the rulebook's list, with an
allowlist for legitimate React code identifiers and `../components/*` import paths, named as anti-pattern
grep semantics (class (b) of the file's own Keyword-Grep Semantics Rubric — presence is a finding).

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/templates/generator/product-docs-content.md` —
  voice-authority Context bullet (line 28), softened not-a-voice-pin disclaimer (line 13), sharpened
  Discipline 1 register sentence (line 44), new Discipline 5 voice-conformance (line 52),
  discipline-count heading `Four` → `Five` (line 42) plus two body "four" → "five" references (lines 7,
  18), extended Acceptance Reasoning output-format item (line 67).
- `/data/projects/wp-component-editor/.context/praxis/templates/generator/skill-implementation.md` —
  new standing-note paragraph in `## Content-Authoring Adaptation` (line 71) recording the
  prose-authoring-carries-voice.yaml convention.
- `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt-markdown-only.md` —
  new "Voice-conformance anti-pattern grep" bullet in Phase Q's checklist (line 410).

No other files were touched. `content-phase-review.md` was not opened or edited.

## Deviations

One deviation from the plan's hypothesis, resolved by locating the live structure rather than improvising:

The task prompt's "Two-level spec-assumption-verification" section anticipated the `skill-implementation.md`
convention landing as an additive numbered item ("item 4") inside the `## Content-Authoring Adaptation`
numbered list (items 1–3). On reading the live file, item 3's closing sentence is immediately followed by
two existing **un-numbered, bold-lead standalone paragraphs** ("Portability sweep scope..." and "Named
sub-pattern — Main-thread conversational-SKILL edit..."), and the section's own opening sentence
explicitly says "three customisations recurred identically... Apply all three by default" — renumbering
to a plain "4." would have silently invalidated that "three" framing sentence, and would have collided
with the existing sub-pattern paragraph's own "a fourth customisation attaches to the three above"
language (which names a *different*, narrower fourth customisation scoped to the conversational-SKILL
no-dispatch sub-pattern, not a general standing item 4). I resolved this by authoring the new convention
as a standalone bold-lead paragraph in the same un-numbered style as its neighbours ("Portability sweep
scope", "Named sub-pattern"), landed immediately after item 3 and before "Portability sweep scope". This
preserves the file's existing "three customisations" framing sentence as accurate, avoids the numbering
collision with the conversational-SKILL sub-pattern's own "fourth customisation" language, and still
satisfies R7's requirement that the convention is "recorded in `skill-implementation.md` §
Content-Authoring Adaptation" — it is, as a standing note within that section.

A second minor self-correction (not a plan deviation, a self-caught defect): my first draft of the new
Discipline 5 text in `product-docs-content.md` used a literal em dash ("`component` — React code
identifiers are exempt ... —") to explain the zero-em-dash rule, which is exactly the anti-pattern the
discipline itself bans. I caught this on the post-edit `rg '—'` sweep and rewrote it to bracketed
parenthetical form (`component` [React code identifiers are exempt: ...]) before handoff, matching the
rulebook's own established H1-rule style (which likewise avoids the literal glyph when naming the ban).

No other deviations. All other edits landed on the anchors the task prompt hypothesised, located and
verified by marker (not by line number) per the two-level `spec-assumption-verification` discipline below.

## Acceptance Reasoning

- **Each of the three files carries a greppable voice reference.**
  - `rg -n 'voice.yaml' .context/praxis/templates/generator/product-docs-content.md` → hits at lines 13,
    28, 44, 52 (all four post-edit).
  - `rg -n 'voice.yaml' .context/praxis/templates/generator/skill-implementation.md` → hit at line 71.
  - `rg -n 'voice.yaml' .context/praxis/templates/evaluator/prompt-markdown-only.md` → hit at line 410.
  - `rg -n 'voice-rulebook|rulebook'` returns the same set of lines in each file (the rulebook is always
    named alongside `voice.yaml` as a paired authority, never referenced alone).

- **The "not a voice pin" disclaimer in `product-docs-content.md` is resolved.** New text (line 13):
  "...the contract is factual accuracy, not byte-identity or a frozen voice pin like those two templates
  use — the truthfulness pin stays primary and undisplaced. A register-conformance obligation is additive
  to it, not a replacement: the prose you author, while never byte-pinned to a fixed voice-rewrite target,
  must also conform to `voice.yaml` + the rulebook (see Discipline 5 below)." The truthfulness pin is
  still present and unweakened: `rg -n "the contract is factual accuracy"
  .context/praxis/templates/generator/product-docs-content.md` → line 13, same sentence, the pin clause
  reads "the contract is factual accuracy, not byte-identity or a frozen voice pin... the truthfulness
  pin stays primary and undisplaced."

- **The embedded runtime re-read instruction is present in the voice-authority bullet (line 28).**
  Quoted: "This is a standing Mode-B runtime-read entry, not a staged snapshot: read both files live at
  the start of your session, and let the live file win over any paraphrase here, in a predecessor
  handoff, or in your own remembered summary of a prior read — re-read them fresh each session rather
  than trusting a cached recollection." This is the second, load-bearing level of the two-level
  `spec-assumption-verification` discipline: it does not merely name the files, it instructs the future
  executing agent to re-read them live and let the live file win.

- **The fifth discipline (voice-conformance grep) is present and the Acceptance Reasoning item was
  extended.** Discipline 5 (line 52), quoted: "Every page you author must conform to the hard mechanical
  rules and the banned-term bank in `voice.yaml` + the rulebook. Zero U+2014 em dashes, and no banned
  terms in prose (...). Run a confirmatory self-grep over every page you author before handoff, mirroring
  Discipline 4's confirmatory-leak-grep shape: `rg -c '—' <page>` must return 0, and a banned-term grep
  against the rulebook's list must return zero hits in prose (legitimate code identifiers and import
  paths are exempt). Report the zero-hit evidence per page." The Output Format Acceptance Reasoning item
  (line 67), quoted: "...the tier-leak grep with zero-hit evidence, the voice-conformance grep (zero
  em-dash + zero banned-term hits per page, per Discipline 5), and the docs-build result..."

- **The discipline-count heading agrees with the body.** `rg -n '^### The Five Docs-Specific
  Disciplines'` → line 42, hit. `rg -ni 'four' .context/praxis/templates/generator/product-docs-content.md`
  → zero hits (exit code 1, confirmed by direct run after all edits). All three prior "four" references
  (the heading, the Selection Guidance intro's "plus the four docs-specific disciplines below", and the
  `## Your Task` paragraph's "obeying the four disciplines below") were swept to "five" in the same
  edit pass.

- **The anti-pattern-grep discipline is present in `prompt-markdown-only.md`.** Quoted (line 410):
  "**Voice-conformance anti-pattern grep** — for deliverables that are reader-facing prose authored
  against `.context/brand/subjects/wp-component-editor/system/voice.yaml` +
  `.../system/voice-rulebook.md` (docs pages, marketing/onboarding/error/support copy, or any other
  content-authoring deliverable carrying the voice-conformance discipline), replay the generator's
  self-grep independently rather than trusting the handoff's claim. Two greps, both anti-pattern grep
  semantics (presence is a finding, per the Keyword-Grep Semantics Rubric class (b)): (1) an em-dash
  grep, `rg -c '—' <file>`, must return 0; (2) a scoped banned-term grep against the rulebook's banned
  list (...) must return zero hits in prose, allowlisting legitimate React code identifiers and
  `../components/*` import paths so the check stays low-false-positive. Skip this sub-check when the
  task's `lessons` array and prompt do not name a voice/register discipline for the deliverable."

- **The `skill-implementation.md` convention record is present in `## Content-Authoring Adaptation`.**
  Quoted (line 71): "**Standing note — prose-authoring content tasks carry `voice.yaml` + the rulebook as
  a Mode-B runtime-read entry.** When the content-generation template's deliverable is authored prose a
  reader consumes for register (docs, marketing, onboarding, error, handover, support copy) — not code,
  not a schema-conformant corpus — the task's runtime-read list MUST name
  `.context/brand/subjects/wp-component-editor/system/voice.yaml` and `.../system/voice-rulebook.md` as
  the authority for voice and register, read live per item 1's live-files-win discipline."

- **`content-phase-review.md` was NOT touched.** `git status --short` (run after all edits) shows exactly
  three modified files: ` M .context/praxis/templates/evaluator/prompt-markdown-only.md`,
  ` M .context/praxis/templates/generator/product-docs-content.md`,
  ` M .context/praxis/templates/generator/skill-implementation.md`. A `git status --short | rg
  'content-phase-review'` run against that output returned zero matches (exit 1).

## Lessons applied

**`spec-assumption-verification`** (quoted verbatim from the lessons index): "Before baking spec-author
assumptions into prompts or scenarios — category exclusions, assumed routes, 'internal-only' labels —
verify against real authoring workflows or source; two sub-patterns (category and URL) share the same
discipline. Template-author-embeds-runtime-reverification sub-pattern (two-level): when the deliverable
is itself a template/prompt a future agent runs, the discipline is two-level — verify the assumption at
authoring time AND embed a runtime re-verification instruction so the future agent re-checks the live
source rather than trusting the frozen snapshot."

Both levels fired concretely in this task:

1. **Author-time verification.** Before every Edit, I ran a targeted `rg -n`/`rg -F` grep to confirm the
   live anchor text was present exactly as the task prompt's hypothesis described (or, in the one case it
   was not — the `skill-implementation.md` numbered-item hypothesis — I located the correct site by
   reading the live section structure and adapted, per the "Deviations" section above rather than
   improvising a wrong-site edit). I verified all seven edit sites against the live files this way,
   including the truthfulness-pin anchor I was required to preserve (confirmed present both before and
   after the edit at line 13). After every Edit I re-ran `rg -F` against the new text to confirm it
   landed, and re-grepped adjacent KEEP content (the truthfulness pin, the "three customisations"
   framing sentence in `skill-implementation.md`) to confirm it survived untouched.
2. **Embedded runtime re-verification.** The voice-authority bullet added to `product-docs-content.md`
   (edit 1) carries the explicit "read both files live... let the live file win over any paraphrase...
   re-read them fresh each session rather than trusting a cached recollection" instruction (quoted in
   full above under Acceptance Reasoning). This is the load-bearing second level per the task prompt's
   explicit framing: a bullet that merely named the files without this instruction would have done only
   half the discipline.

`handoff-runtime-read` (weight 5, universal, cited by name in the task prompt's predecessor-read
instructions): I read `dvr-1-1`'s latest (and only) passing generator-result handoff
(`tasks/dvr-1-1/handoffs/generator-result-1.md`) before authoring any reference to the rulebook, which
confirmed the rulebook's actual path
(`.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`), its section-heading choice
(sentence-case H2s: "Hard mechanical rules", "Persona and register", etc.), and that it carries no
deviation from the plan's predicted structure — so my references to it in the three edited templates
match what was actually produced, not what the task-creation-time plan predicted.

`enumerate-then-reconcile-for-completeness-contracts` (applied by my own judgment, as `dvr-1-1` did): for
the discipline-count heading/body agreement contract, I did not trust my own edit-time count of "I added
one discipline, so four becomes five" — I ran an independent `rg -ni 'four'` sweep over the whole file
after all edits and reconciled every hit (there were none remaining) rather than assuming the two spots I
remembered editing (the heading and one body mention) were the only "four" references. This caught a
third stale reference (the `## Your Task` paragraph's "obeying the four disciplines below") that a
memory-anchored edit would have missed.
