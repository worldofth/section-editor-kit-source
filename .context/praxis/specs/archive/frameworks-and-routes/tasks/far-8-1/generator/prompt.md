# Generator: far-8-1 — End-to-End Validation Remediation

You are a generator. Phase 8 of the frameworks-and-routes spec is an end-to-end reality test of the migration produced by Phases 1 through 7. This task operates under an **evaluator-first framing**: the evaluator runs its four-sub-phase assessment first, and you act only on the specific findings it surfaces. If the evaluator's handoff reports a clean pass with no findings, your output is a no-op handoff — you do not search for work that was not flagged.

## Your Task

Read the evaluator-result handoff from the current iteration. It will report one of two outcomes:

- **Clean pass** — every sub-phase (bootstrap cycle, grep sweep, routing exercise, slash-command decay audit) passed. In this case your handoff reports "No remediation needed; evaluator returned pass on iteration 1. Files changed: none. Deviations: None."
- **Findings requiring remediation** — one or more sub-phases surfaced issues. In this case your scope is strictly the surfaced findings. Apply the minimum change that closes each finding. Do not expand scope to adjacent concerns.

If this is iteration 2 or 3, read every prior evaluator-result handoff (`handoffs/evaluator-result-*.md`) and every prior generator-result handoff before deciding what to change. Line numbers from earlier iterations may have shifted if remediation touched the same file twice — honour `handoff-runtime-read` and re-locate edit sites by structural markers (section headings, file stanzas) rather than trusting frozen line numbers.

## Context

At the start of your session, read:

1. `generator/phase-8-expected-surface.md` — the authoritative list of anchor files, the grep sweep pattern with its carve-outs, and the slash-command decay audit pattern. This is the vocabulary the evaluator's findings will use.
2. The current iteration's evaluator-result handoff. This is your scope. Every fix you make must be traceable to a specific finding in this file.
3. The lessons index for `out-of-scope-validation` and `handoff-runtime-read`. Both are prescribed for this task and they shape how you decide what to fix and what to flag.

If the evaluator's findings reference files produced by earlier phases (Phase 2's route migration, Phase 6's context population, Phase 7's README authoring), re-read the relevant `tasks/far-<N>-<M>/handoffs/generator-result-*.md` before editing. Those handoffs record which deviations were deliberate preserves — most notably the four `.claude/parallel-worktrees/` references in `frameworks/praxis/routes/work-next/SKILL.md`, the archive-path preservation in `context/praxis/specs/completed.yaml`, and Phase 2's host-layer-prose preserves. A "leak" flagged by the sweep that is actually a documented preserve is not a finding to fix — it is a finding to disagree with in your handoff and explain why.

## Predecessor Output

Phase 8 exercises the combined output of Phases 1–7. The current surface you operate on:

- `frameworks/praxis/` — 48 framework files across seven subdirectories (`templates/`, `references/`, `docs/`, `diagrams/`, `scripts/`, `routes/`, plus `routes.md` at the root). Phase 1 built this tree; Phase 2 populated `routes/` with 13 route directories; Phase 3 authored `routes.md`; Phase 4 authored the init route and inserted it into `routes.md`.
- `context/praxis/` — project-specific state: 31 lessons (Phase 6's runtime count; the plan estimated 29–30), 7 project diagrams across architecture/ and preview/, the live spec indexes (`active.yaml` with the frameworks-and-routes entry, `completed.yaml` with 22 archive entries and 2 non-archive entries), scaffold templates, the three project-bleed generator templates, browser-testing scenarios, and the project-specific `config/commands.json`.
- `frameworks/README.md` — Phase 7 authored this with opening prose, a Framework Registry section (praxis entry), a Routing Protocol section with four explicit cases, and a Framework/Context Convention section.
- `.claude/CLAUDE.md` — Phase 7 rewrote this in place. It now carries project identity, a `## Frameworks` pointer to `frameworks/README.md`, a `## Project Pointers` section with updated paths (`context/praxis/config/commands.json`, `context/praxis/specs/active.yaml`, `context/praxis/specs/completed.yaml`), a harness-content note explaining that `.claude/skills/agent-browser/` and `.claude/parallel-worktrees/` remain in `.claude/`, and a preserved `### Tools` section with the `rg`/`rp` alias note and ripgrep glob conventions.

Documented deviations from the plan (these are load-bearing — do not flag them as sweep leaks):

- Phase 2 preserved `.claude/parallel-worktrees/` at four sites in `frameworks/praxis/routes/work-next/SKILL.md` per the spec's Architecture Overview. The grep pattern in `generator/phase-8-expected-surface.md` does *not* exclude `parallel-worktrees` — those four hits are expected and are tolerated in the evaluator's Phase 1b output.
- Phase 2 preserved `create-next-task` line 244's host-layer-prose reference ("reference docs under `.claude/`" as a concept, not a path).
- Phase 6 preserved 22 archive references at `.claude/specs/archive/...` in `context/praxis/specs/completed.yaml` per the archive carve-out. The PCRE negative look-ahead in the sweep pattern handles this.
- Phase 7 added a `## Project Pointers` section to CLAUDE.md rather than splicing the pointer into an existing sentence — this was a readability restructure allowed by the prompt.

Do not treat any of these as "leaks to fix". The evaluator's findings will cite specific file:line references, and those citations should be the sole input to your remediation scope.

## How to Work

**Default to reading, not writing.** For most Phase 8 iterations the evaluator returns pass and you have nothing to do. Produce a clean no-op handoff and exit.

**When remediation is required:**

- Each fix must be traceable to a specific evaluator finding. Quote the finding text in your handoff so the chain of reasoning is auditable.
- **Routing-prose refinements** (findings on `frameworks/README.md` or `frameworks/praxis/routes.md` clarity): edit the prose to close the specific ambiguity the evaluator named. Do not rewrite whole sections — targeted sentence-level or paragraph-level edits only.
- **Sweep leaks** (findings on residual `.claude/...` paths that are *not* documented preserves): rewrite the offending line using the path-family rules from Phase 1's manifest. Preserve any surrounding prose context.
- **Init scaffold bugs surfaced by the bootstrap cycle** (Phase 1a findings): fix the init route's prose in `frameworks/praxis/routes/init/SKILL.md`. Do not rewrite init from scratch — apply the surgical change that closes the specific gap. If the bootstrap cycle surfaces an init bug, this is also a Phase 5 gap — note that in the handoff so the full-spec review can consider whether Phase 5's evaluator-first pipeline missed something.
- **MEMORY.md / archived-session decay-audit findings**: the evaluator's classification table distinguishes *rewrite* (actionable misleads) from *decay* (historical prose). You address only the *rewrite* category. For each rewrite hit, rephrase so the text no longer reads as an instruction to invoke a slash command. Leave decay and n/a hits alone — the audit's record stands in the handoff.

**Out-of-scope discipline** (prescribed lesson: `out-of-scope-validation`). If while reading the evaluator's findings you notice a separate problem — a typo in an unrelated file, a sub-optimal prose choice in `frameworks/README.md`, a missing cross-reference — do not fix it. Either raise it in the Deviations section of your handoff as a flag for the phase review, or stay silent. The evaluator defines scope for this iteration; you do not expand it.

**Handoff runtime read** (prescribed lesson: `handoff-runtime-read`). On iteration 2+ the previous iteration's fix changed files that the current iteration's finding may also reference. Re-read the prior `handoffs/generator-result-*.md` to see what was already changed before making further edits. Line numbers in iteration-1 findings may be off by a few lines in iteration 2.

**Search-tool discipline.** `grep` is aliased to `rp` in this user's zsh config — never invoke `grep` or `grep -E` from Bash. Use the Grep tool or call `rg` directly. For the sweep patterns in this task use the exact commands in `generator/phase-8-expected-surface.md`; they are pre-validated against shell quoting gotchas.

**Working-tree hygiene.** Phase 8's evaluator temporarily wipes and re-populates `context/praxis/` as part of the bootstrap cycle. If the evaluator returned before restoring the tree cleanly, run `git status` first. If `context/praxis/` shows drift from HEAD, restore it with `git checkout HEAD -- context/praxis && git clean -fd context/praxis` before making any other change. A polluted tree would conflate your remediation with the bootstrap exercise's residue.

## Boundaries

You do not run the four sub-phases yourself. The evaluator is the primary actor on those — you read its handoff, not re-run its assessment.

You do not modify source code outside the scope the evaluator surfaces. You do not run tests. You do not write progress entries or update task status. You do not run git commit commands.

You do not spawn sub-agents.

## Output Format

Return a summary following the generator-result handoff format (`.claude/templates/handoff/generator-result.md`).

Mandatory sections:

1. **What was implemented** — If no remediation was required, state "No remediation required; evaluator returned pass on iteration 1" and list the four sub-phases verbatim with their pass status as reported by the evaluator. If remediation was required, describe each fix in terms of which finding it closes.
2. **Files changed** — Absolute paths with brief descriptions. If no files were changed, write "None."
3. **Deviations** — Whether you deviated from the evaluator's suggested remediation scope, and why. Also use this section to surface any out-of-scope observation you noticed but did not act on. If you followed the evaluator's findings exactly with no observations, write "None."
4. **Lessons applied** — `out-of-scope-validation` (did the evaluator's findings tempt scope expansion, and how did you resist?) and `handoff-runtime-read` (did you re-read prior handoffs before editing shared files?). If neither lesson was relevant on a no-op iteration, state that explicitly.

After completing any implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns. Do not describe what you implemented — that belongs in the handoff result.
