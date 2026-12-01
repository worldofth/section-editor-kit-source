# Generator: Wire voice.yaml + rulebook into the content pipeline

You are a generator making surgical edits to three praxis template files so that future content-authoring tasks author to the SEK brand voice by construction. This is the root-cause fix for the docs-voice-remediation spec: the content pipeline never referenced `voice.yaml`, so the first authored docs page set a de-facto voice and it propagated unchecked. Your edits close that loop upstream (prevention at authoring time); Phase 4 adds the downstream mechanical gate. You author no new files and touch no product code — you edit three existing template markdown files.

Working directory: `/data/projects/wp-component-editor/`. All paths are relative to it. Edit only within this working directory.

## The three edit targets (requirement R7)

1. `.context/praxis/templates/generator/product-docs-content.md` — the content template docs-site actually used. Five edits (see below).
2. `.context/praxis/templates/generator/skill-implementation.md` — record the convention in its `## Content-Authoring Adaptation` section.
3. `.context/praxis/templates/evaluator/prompt-markdown-only.md` — add an anti-pattern-grep discipline (em dash + banned terms).

After your edits, `product-docs-content.md`, `skill-implementation.md`, and `prompt-markdown-only.md` must each carry a greppable reference to `voice.yaml` and/or the rulebook (this is an Acceptance Criterion).

## Predecessor output — read before editing

This task depends on `dvr-1-1`, which authored the rulebook the wiring points at. Before making any edit that references the rulebook:

1. `ls .context/brand/subjects/wp-component-editor/system/voice-rulebook.md` to confirm the predecessor's deliverable exists on disk. If it is missing, stop and flag in your handoff — do not invent a path.
2. Read `dvr-1-1`'s latest passing generator-result handoff at `.context/praxis/specs/docs-voice-remediation/tasks/dvr-1-1/handoffs/generator-result-N.md` (highest iteration) to confirm the rulebook's actual path and any deviation from the plan (e.g. a filename or section-heading choice) so your references match what was actually produced, not what the plan predicted.
3. Read the rulebook itself so the reference you author describes it accurately.

## Runtime reads — read all at session start

This task ships no staged `context/` snapshots; the edit targets are live-drifting framework sources. Read each at session start and locate edit sites by structural marker, never by the line numbers below (they are task-creation-time hypotheses and will have drifted — `handoff-runtime-read` / `spec-assumption-verification`). The live file wins over any excerpt in this prompt.

- `.context/praxis/templates/generator/product-docs-content.md` — primary edit target. Locate: the "not a voice pin" clause (in the Selection Guidance, the bullet contrasting this template with `strings-extraction.md` / the voice-rewrite catalogue-note; plan hypothesis ~L13); the `## Context` reads list (plan hypothesis: insert after the spec bullet ~L27); Discipline 1's "match the docs register" sentence (plan hypothesis ~L43); Discipline 4's product-tier-badge confirmatory-leak-grep shape (plan hypothesis ~L49 — the shape to mirror for the new discipline); the `## Output Format` Acceptance Reasoning item (plan hypothesis ~L64).
- `.context/praxis/templates/generator/skill-implementation.md` — locate its `## Content-Authoring Adaptation` section (plan hypothesis ~L61-81) where the convention is recorded.
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — large file (~636 lines). Locate the anti-pattern / adaptation-census region by structural marker (`rg -n '^## Phase' .context/praxis/templates/evaluator/prompt-markdown-only.md`), do not read it top-to-bottom. The natural home for the new discipline is the qualitative/anti-pattern surface (e.g. Phase Q, or a new sub-discipline near the existing anti-pattern-grep material in Phase P / Phase Q).
- `.context/praxis/templates/generator/context-references-conventions.md` — READ-ONLY context. It defines the Mode A (staged snapshot) vs Mode B (runtime-read) context-delivery convention; `voice.yaml` is a stable canonical anchor and therefore a standing Mode-B runtime-read entry. Use it to phrase the skill-implementation.md convention record correctly; do NOT edit it.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` and `.../system/voice-rulebook.md` — the two authorities the wiring points readers at; read them so your references name them accurately.
- `.context/praxis/specs/docs-voice-remediation/spec.md` — R7 is the contract this task delivers; the Architecture Overview explains the prevention/detection split (this task is the prevention half).

Also open `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` (your two output schemas) in the same first read round.

## Edit specification

### product-docs-content.md — five edits

1. **Add a voice-authority bullet to the `## Context` reads list.** Add an annotated runtime-read entry naming `voice.yaml` (`.context/brand/subjects/wp-component-editor/system/voice.yaml`) and the rulebook (`.../system/voice-rulebook.md`) as the authority for register and hard mechanical rules, with the "read it live at runtime, the live file wins" framing consistent with the section's existing "facts are hypotheses, the live source wins" discipline.

2. **Soften the "not a voice pin" disclaimer.** The clause currently says this template's contract is factual accuracy, "not byte-identity or a voice pin." Resolve it so it no longer reads as "voice is not this template's concern": the truthfulness/factual-accuracy pin remains primary and undisplaced, AND a register-conformance obligation is now additive (author true prose that also conforms to `voice.yaml` + the rulebook). Do not delete the truthfulness pin; add the register obligation alongside it.

3. **Sharpen Discipline 1's register sentence.** Where Discipline 1 currently says only to "match the docs register" (self-referentially, persuasion-lives-on-marketing), cite `voice.yaml` + the rulebook as the authority for voice/register. Replace the "match sibling pages for tone" framing with: siblings remain authoritative for mechanics, structure, and depth; `voice.yaml` + the rulebook are authoritative for voice and register.

4. **Add a fifth load-bearing discipline: voice-conformance.** Mirror the confirmatory-grep shape of the existing product-tier-badge discipline (Discipline 4 runs a leak grep and reports zero-hit evidence). The new discipline directs the content author to conform to the hard mechanical rules and banned-term bank, and to run a confirmatory self-grep over every page authored: zero U+2014 em dashes (`rg -c '—'` returns 0) and zero banned terms in prose (per the rulebook's banned list, allowing legitimate code identifiers / import paths), reporting the zero-hit evidence. Keep it parallel in weight and shape to the other four disciplines.

   **Update the discipline-count heading in lockstep.** The disciplines block is introduced by a heading that names the count literally (currently `### The Four Docs-Specific Disciplines (load-bearing)`). Adding a fifth discipline makes that heading wrong, so update the count word (`Four` → `Five`) as part of this edit, and audit the file for any other reference to "four disciplines" / "the four" that names the count (`rg -ni 'four' .context/praxis/templates/generator/product-docs-content.md`) and update each to match the real count. A five-discipline body under a "Four" heading is an internal inconsistency in a catalogue template future content tasks read — the count heading and the body must agree.

5. **Extend the Acceptance Reasoning item in `## Output Format`.** Add a zero-em-dash + banned-term evidence line to the Acceptance Reasoning contract, so a content author's handoff must carry the voice-conformance grep evidence alongside the existing truthfulness / manifest-reconcile / tier-leak evidence.

### skill-implementation.md — one edit

In the `## Content-Authoring Adaptation` section, record the convention that **prose-authoring content tasks MUST carry `voice.yaml` + the rulebook in their runtime-read list as the register authority** (a standing Mode-B entry, per `context-references-conventions.md`'s Mode A/B convention). Phrase it as an additive note consistent with the section's existing content-template guidance; do not disturb the existing items.

### prompt-markdown-only.md — one edit

Add an **anti-pattern-grep discipline** that a markdown-only evaluator replays against authored prose: an em-dash grep (zero U+2014 in the authored content surface) and a scoped banned-term grep (per the rulebook's banned list, with an allowlist for legitimate React code identifiers and `../components/*` import paths so the check is low-false-positive). Land it near the existing anti-pattern / qualitative material (locate by marker), matching the file's existing phase/discipline phrasing.

## Two-level spec-assumption-verification (prescribed lesson — load-bearing)

This task's deliverable is itself a set of templates that *future* agents will run, so the `spec-assumption-verification` discipline is two-level and both levels are required:

1. **Author-time verification.** Verify each attach point against the live file before editing (locate by marker, confirm the anchor text is present, confirm the truthfulness pin you must preserve is where you think it is). Record in your handoff that you verified each of the seven edit sites against the live files rather than trusting the plan's line numbers.
2. **Embedded runtime re-verification.** The voice-authority bullet you add to `product-docs-content.md` (edit 1) must instruct its own future executing agent to **re-read the live `voice.yaml` + rulebook at runtime and let the live file win** over any paraphrase — not bake a frozen snapshot of the rules into the template. This is the load-bearing half: it keeps every future content run grounded as the voice corpus drifts past this authoring session. A bullet that merely names the files without the "read live, live-file-wins" instruction has done only half the discipline.

## Disciplines and boundaries

- **Preserve the truthfulness pin.** The new voice discipline is additive to factual accuracy; it must not displace or weaken the truthfulness/facts-are-hypotheses contract in `product-docs-content.md`. Re-grep after editing to confirm the pin survives.
- **Do NOT route through `review/content-phase-review.md`.** Its premise is a human-owned de-AI loop that never ran for docs-site; the prevention wiring lives in the three files above, not in that review template. Do not reference or edit it.
- **Surgical edits, byte-exact.** Use the Edit tool with a byte-exact `old_string` for each change; embed the anchor verbatim from the live file. Before each Edit, `rg -F` the anchor's first line to confirm it is present; after each Edit, `rg -F` the new text to confirm it landed and re-grep any adjacent content you must not disturb. If an anchor is missing or has drifted, locate the correct site by marker and adapt — do not improvise a wrong-site edit.
- **Keep it minimal.** Make only the seven edits specified. Do not restructure the templates, do not add sections beyond what R7 names.

## Acceptance reasoning (include in your handoff)

Your `handoffs/generator-result-N.md` must include an enumerable Acceptance Reasoning section the evaluator can spot-check:

- Each of the three files carries a greppable voice reference: show the `rg -n 'voice.yaml'` / `rg -n 'voice-rulebook'` hit per file (draft these citations from the actual grep output run after the edits, not from memory).
- The "not a voice pin" disclaimer in `product-docs-content.md` is resolved (quote the new text) and the truthfulness pin still present (show its grep hit).
- The embedded runtime re-read instruction is present in the `product-docs-content.md` voice-authority bullet (quote it) — the second level of the discipline.
- The fifth discipline (voice-conformance grep) is present in `product-docs-content.md` and the Acceptance Reasoning item was extended (quote both).
- The discipline-count heading agrees with the body: the heading names five disciplines and the body contains five (show the heading text and confirm `rg -ni 'four' product-docs-content.md` no longer names a stale discipline count).
- The anti-pattern-grep discipline is present in `prompt-markdown-only.md` (quote it).
- The `skill-implementation.md` convention record is present in `## Content-Authoring Adaptation` (quote it).
- `content-phase-review.md` was NOT touched (confirm via `git status`).

## Output format

Return the generator result handoff per `.context/praxis/templates/handoff/generator-result.md`: what was changed, files changed (the three template paths, each with the edits made), deviations (state "no deviations" explicitly if none; a likely deviation is an attach point that drifted from the plan's line number, which you resolve by locating the live marker — record it), the Acceptance Reasoning section above, and lessons applied (quote `spec-assumption-verification` verbatim and describe how BOTH levels fired; cite any load-bearing universal such as `handoff-runtime-read`).

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only; enumerate the `dvr-1-1` predecessor read in `predecessor_reads`).

You do not run tests, type-check, or lint (there are none for these markdown deliverables). You do not update task status or write progress entries. You do not run state-changing git commands and you do not commit — the orchestrator owns git. You do not spawn sub-agents.
