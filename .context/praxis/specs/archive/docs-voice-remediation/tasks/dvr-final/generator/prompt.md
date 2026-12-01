# Generator: Close out docs-voice-remediation (active → completed)

You are a generator making surgical edits to three existing praxis files to mark the `docs-voice-remediation` spec complete. The full-spec review (`dvr-review-full`) has already APPROVED the spec; your job is the bookkeeping close-out. You touch no product code and author no new files. Three edits: (1) remove the spec's entry from `active.yaml`, (2) append its completion entry to `completed.yaml`, and (3) rename the stale cross-spec reference in `in-plugin-docs/spec.md` so the downstream dependency resolves to this spec's real name (Acceptance Criterion 6).

Working directory: `/data/projects/wp-component-editor/`. All paths are relative to it. Edit only within this working directory.

## Runtime reads — read all at session start

This task ships no staged `context/` snapshots. `active.yaml` and `completed.yaml` are canonical, versioned project files; read them live (the live file wins over any excerpt here) per the "static context declined for canonical project files" discipline. Read with the Read tool before editing (a `cat`/`rg` inspection does not satisfy the Edit read precondition).

- `.context/praxis/specs/active.yaml` — the docs-voice-remediation entry you will REMOVE. It is the third spec entry (after `rest-security-hardening` and `in-plugin-docs`), a `- name: docs-voice-remediation` block with `path`, `status`, and a folded `summary`.
- `.context/praxis/specs/completed.yaml` — the file you will APPEND a new entry to. Read it to confirm the entry shape used by recent completions (e.g. the `docs-site` entry near the end: `name`, `path`, folded `summary`) and to confirm the append position (end of the list, mirroring the most-recent entries).
- `.context/praxis/specs/docs-voice-remediation/spec.md` — source for a faithful, condensed completion summary (Problem Statement + Implementation Phases + Acceptance Criteria). Read the Acceptance Criteria section so the summary states the outcome accurately.
- `.context/praxis/specs/in-plugin-docs/spec.md` — the downstream spec whose dependency reference must resolve to this spec's name (Acceptance Criterion 6). This is an EDIT target: it was authored before this spec was named and currently references the stale working title `docs-voice-rewrite` (six occurrences). Read it to locate each occurrence (the phase-table dependency column for phases 2–5, the "run that first" cross-spec note, and the slug-provisionality note). Grep the whole folder at runtime to confirm the full occurrence set before editing (`rg -n 'docs-voice-rewrite' .context/praxis/specs/in-plugin-docs/`).

Also open `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` (your two output schemas) in the same first read round.

## Deliverable

### Edit 1 — remove the docs-voice-remediation entry from active.yaml

Delete the entire `- name: docs-voice-remediation` block (its `name`, `path`, `status`, and the full folded `summary`) from `.context/praxis/specs/active.yaml`, leaving the `rest-security-hardening` and `in-plugin-docs` entries intact and the file well-formed YAML (no dangling blank-line artefacts that change the list structure). Use a byte-exact `old_string` spanning the whole block; verify the surrounding entries are undisturbed after the edit (`rg -n '^  - name:' .context/praxis/specs/active.yaml` should list exactly `rest-security-hardening` and `in-plugin-docs`).

### Edit 2 — append the completion entry to completed.yaml

Append a new entry at the end of `.context/praxis/specs/completed.yaml`, mirroring the field shape of the recent entries (`name`, `path`, folded `summary` under `summary: >-`):

- `name: docs-voice-remediation`
- `path: .context/praxis/specs/docs-voice-remediation` — the folder stays in place. Do NOT move it to `.context/praxis/specs/archive/`; the recent-completion convention (docs-site, marketing-framework, frontend-*) keeps the folder at `.context/praxis/specs/<name>`. (The completed.yaml header comment notes long-term archival "may" happen later — that is not this task's job.)
- `summary:` — a condensed, past-tense completion summary drawn from `spec.md`. Cover: the trust-signal repair of the completed docs-site (472 em dashes eliminated construction-aware — 427 authored + 45 generated — plus the two terminology leaks fixed: content type → post type, and the retired `component` product-prose); the root-cause closure via the persisted `voice-rulebook.md` + the prevention wiring into the content-authoring templates and the markdown evaluator; the Phase 2 generator-source fix and the Phase 4 vitest detection gate (dual-tree, auto-run by docs-test); and that the spec unblocks `in-plugin-docs` phases 2–5. Match the length and register of the sibling `docs-site` summary (a compact paragraph, not a re-statement of the whole spec). Do not introduce an em dash into the summary — this is the em-dash-remediation spec; author the summary em-dash-free (use commas, colons, parentheses, or full stops), and self-check with `rg -c -- '—'` on your added lines before finishing.

### Edit 3 — rename the stale in-plugin-docs cross-spec reference

Acceptance Criterion 6 requires the `in-plugin-docs` dependency reference to resolve to this spec's name. Today it does NOT: `in-plugin-docs/spec.md` names the stale working title `docs-voice-rewrite` (six occurrences), and `rg -n 'docs-voice-remediation' .context/praxis/specs/in-plugin-docs/` returns nothing. This edit is what discharges Criterion 6.

Rename every `docs-voice-rewrite` occurrence in `.context/praxis/specs/in-plugin-docs/spec.md` to `docs-voice-remediation`, preserving the surrounding text exactly (the phase-table `1 + docs-voice-rewrite` dependency cells for phases 2–5, the "run that first" cross-spec dependency sentence, and the slug-provisionality note). Enumerate the occurrences with `rg -n 'docs-voice-rewrite' .context/praxis/specs/in-plugin-docs/` first, apply a byte-exact Edit per occurrence (or `replace_all` on the exact token `docs-voice-rewrite` if the Edit tool scopes it to this file), then confirm `rg -c 'docs-voice-rewrite' .context/praxis/specs/in-plugin-docs/` returns 0 and `rg -n 'docs-voice-remediation' .context/praxis/specs/in-plugin-docs/spec.md` shows the six renamed sites. Change ONLY the spec-name token; do not otherwise edit the in-plugin-docs spec, and do not touch the `in-plugin-docs` entry in `active.yaml` (it stays active — only its cross-spec reference name is corrected).

## Disciplines and boundaries

- **Surgical, byte-exact edits.** Use the Edit tool with a byte-exact `old_string` for the active.yaml removal; use Edit (append) or a targeted Edit at the file end for completed.yaml. Confirm both files still parse as YAML after your edits (a quick `rg -c '^' <file>` sanity check plus visual confirmation the indentation is intact; if a YAML linter is available under the docs or root tooling, you need not run it — these are hand-maintained indices with no lint token).
- **Do not touch the docs-voice-remediation spec folder, its tasks, progress, or reviews.** This task moves the index entry only; the folder and all its content stay exactly where they are.
- **Do not close any other spec.** `rest-security-hardening` and `in-plugin-docs` remain active. Their `active.yaml` entries are untouched — the only edit to the `in-plugin-docs` spec is the Edit 3 cross-spec reference rename inside its `spec.md`, which corrects a name, not its status.
- **Em-dash discipline (this spec's whole point).** Author every line you add em-dash-free and self-check with `rg -c -- '—'` over your added completed.yaml lines (expect 0) before declaring done.
- **Keep it minimal.** Two edits plus one verification grep. Do not reformat the rest of either file, do not reorder existing entries.

## Acceptance reasoning (include in your handoff)

Your `handoffs/generator-result.md` must include an enumerable Acceptance Reasoning section the evaluator can spot-check:

- active.yaml no longer contains a docs-voice-remediation entry (`rg -n 'docs-voice-remediation' .context/praxis/specs/active.yaml` returns no hit) and still contains exactly the two other entries (show the `^  - name:` grep).
- completed.yaml gained a well-formed docs-voice-remediation entry with `path: .context/praxis/specs/docs-voice-remediation` (show the entry).
- The added summary is em-dash-free (`rg -c -- '—'` over the added lines = 0).
- The in-plugin-docs reference now resolves: `rg -c 'docs-voice-rewrite' .context/praxis/specs/in-plugin-docs/` returns 0 (all stale occurrences renamed) and `rg -n 'docs-voice-remediation' .context/praxis/specs/in-plugin-docs/spec.md` shows the six renamed sites, which now resolve to the real `completed.yaml` entry from Edit 2.

## Output format

Return the generator result handoff per `.context/praxis/templates/handoff/generator-result.md`: what changed, files changed (the three paths: `active.yaml`, `completed.yaml`, `in-plugin-docs/spec.md`), deviations (the Edit 3 in-plugin-docs rename is a planned deliverable, NOT a deviation — state "no deviations" explicitly if the three edits went as specified), the Acceptance Reasoning section above, and lessons applied (the task prescribes none; cite any load-bearing universal you applied, e.g. the static-context-declined discipline).

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).

You do not run tests, type-check, or lint (there are none for these YAML deliverables). You do not update task status or write progress entries. You do not run state-changing git commands and you do not commit — the orchestrator owns git. You do not spawn sub-agents.
