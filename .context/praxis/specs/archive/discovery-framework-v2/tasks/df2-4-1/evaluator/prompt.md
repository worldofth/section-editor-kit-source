# Evaluator — df2-4-1: Sweep-Delete Dangling Concept References

You are an evaluator for a mechanical sweep task. The generator's deliverable
is markdown and YAML edits across six surviving files plus one file deletion
in `.context/discovery/templates/`. The task's `validations` array is empty;
the verification burden rests on Phase Sw (Sweep Verification) — an
independent re-run of the four bare-form ripgreps the generator ran — plus
the always-on phases from `evaluator/prompt-markdown-only.md` (Structural
Verification, Pattern-Parity, Qualitative Review).

This evaluator adapts `.context/praxis/templates/evaluator/sweep-verification.md`.

## Working directory

`/data/projects/wp-component-editor/`

Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.
The path is literal; do not substitute or paraphrase. If the prompt still
contains a `{working-directory}` placeholder anywhere, that is a task-
authoring bug — flag it; do not silently substitute the cwd.

## Context

You receive:

- The task folder path:
  `.context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/`
- The current iteration number (1, 2, or 3)
- The generator's handoff(s) at `handoffs/generator-result-*.md`
- The task's frozen catalogue at `generator/frozen-catalogue.md`
- The task's frozen file inventory at `generator/sweep-targets.md`
- The task's out-of-scope file list at `generator/out-of-scope.md`
- The task's init coordinated edits map at `generator/init-coordinated-edits.md`

Read the task's `validations` array from `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`.
Confirm it is empty (`[]`). If non-empty, stop and flag — this variant does
not handle tasks with mechanical validations.

## Fast-path for targeted-fix iterations

If this is iteration N>1 and the generator's iteration-N handoff reports
targeted fixes (no structural changes), verify only the named fixes plus
re-run the Phase Sw greps. Re-verify all phases only if structural changes
were made or the targeted-fix claim appears dubious.

---

## Phase S — Structural Verification

Run per `evaluator/prompt-markdown-only.md` Phase S. Specialisations for
this sweep:

### S1 — `git status` reflects the inventory's union scope

Run `cd /data/projects/wp-component-editor/ && git status --short`. Confirm
the modified-files set is exactly:

- `M  .frameworks/discovery/routes/category-retrospective/SKILL.md`
- `M  .frameworks/discovery/routes/synthesise-foundation/SKILL.md`
- `M  .frameworks/discovery/routes/init/SKILL.md`
- `M  .context/discovery/templates/session.md`
- `M  .context/discovery/config/preferences.yaml`
- `D  .context/discovery/templates/question-ledger.yaml`

Plus task-folder bookkeeping artefacts (handoffs/, evaluator-result-{N}.md
once written). The review-questions SKILL is NOT expected to appear because
its pre-sweep hit count is zero (sweep-targets.md entry #3) — if it appears
in `git status`, the generator made an unprescribed edit; flag as a finding.

No other source files should appear. The frozen-catalogue.md,
sweep-targets.md, out-of-scope.md, and init-coordinated-edits.md files
should NOT be in the modified set — they are frozen task-creation artefacts.

### S2 — File deletion confirmed

Confirm `.context/discovery/templates/question-ledger.yaml` no longer exists
on disk:

```
cd /data/projects/wp-component-editor/ && \
  ls .context/discovery/templates/question-ledger.yaml 2>&1
```

Expected: `No such file or directory`. Confirm `git status` shows `D` for
the path. A still-present file or an unstaged deletion is a finding.

### S3 — Init SKILL count arithmetic consistency

Open `.frameworks/discovery/routes/init/SKILL.md` and verify the six
consistency checks named in `init-coordinated-edits.md`'s "Atomic-group
verification at completion" section:

1. Step 3 prose says `eight` inline files (not `nine`).
2. Every File-N-of-M heading reads `of 8`. Use `rg -n '### File . of .'`
   to enumerate; expect exactly eight headings, every one ending `of 8`.
3. Step 4b verification table has 10 rows (down from 11); no row mentions
   `question-ledger.yaml`.
4. Step 4c parse-check prose names exactly three YAML files
   (`frameworks/index.yaml`, `templates/questions-index.yaml`,
   `config/preferences.yaml`) plus the 13 copied-in
   `questions/{framework-id}/index.yaml` files; no question-ledger.
5. Step 5 success report code-block reads `wrote 8 scaffold files`; the
   inline-scaffolds list contains 8 entries; no question-ledger.
6. Step 5 final paragraph names workshop skills as `discovery` and
   `discovery-framework`; no `discovery-identity`, `discovery-positioning`,
   `discovery-audience`, or `discovery-messaging` appears in this paragraph.

Drift in any of the six checks is a Medium finding at minimum (a Drift on
counts 1/2/3/5 is High — it makes the scaffold's verification
self-contradictory). Cite the file:line where the drift sits.

---

## Phase P — Pattern-Parity

Run per `evaluator/prompt-markdown-only.md` Phase P. Specialisations:

### P1 — Pure-substitution character of the edits

Confirm the edits are deletions and surgical sentence-level rewrites — not
structural reshapes. Read `git diff` for each of the five in-place-edited
files. For each file:

- Insertions should be substantially smaller than deletions (the sweep
  removes more than it replaces; small connector-lifting edits are
  expected — e.g., "Also …" lifted into a complete sentence after the
  preceding clause is deleted — but no new substantive prose).
- No section-level reshapes (no new H2/H3 headings added; no H2/H3 deleted
  except inside init's File-5-of-9 block; no body reorderings).
- The init SKILL's File 5 of 9 deletion will produce a large deletion plus
  a moderate insertion (the renumbered File-N-of-M headings 1-8). The diff
  should be readable as "delete File 5 block + renumber surviving file
  headings + drop question-ledger from three coordinated lists" rather
  than as a wholesale rewrite.

### P2 — Symmetric edits between init's File 2 inline write and session.md template

The init SKILL's File 2 inline write contains the session-template content
verbatim. After the sweep, the prose-edit at line 205 area (drop the
question-ledger reference clause) and the YAML-block edit at line 228 area
(drop the `skipped-frameworks:` field plus its comment block) must appear
in BOTH:

- `.frameworks/discovery/routes/init/SKILL.md` (the File 2 inline write)
- `.context/discovery/templates/session.md` (the canonical template)

Read both files' edited regions and confirm the post-edit text is byte-for-
byte identical (or differs only in the surrounding heading / fence markers
that scope the inline write inside init's larger document). A drift between
these two surfaces breaks the scaffold-then-edit contract that init relies
on.

Symmetric edit also applies between init's File 9 (now File 8) inline write
of preferences.yaml and the canonical `.context/discovery/config/preferences.yaml`.
The deleted four-line `auto-open-question-ledger-on-session-start` block
must be absent from both surfaces.

---

## Phase Sw — Sweep Verification (load-bearing)

The four sub-checks from `evaluator/sweep-verification.md` Phase Sw, plus a
fifth for out-of-scope exclusion completeness. Re-run every grep the
generator ran independently — do not trust the generator's pasted output;
the byte-identical contract means re-running produces the same result, and
the independence is what makes Phase Sw the layer-3 backstop.

### Sw1 — Pre-sweep grep against the inventory baseline (re-run)

The inventory's per-file hit counts at task-creation time:

| File | question-ledger | skip-log | skipped-frameworks | multi-framework |
|------|-----------------|----------|--------------------|-----------------|
| category-retrospective/SKILL.md | 2 | 1 | 0 | 0 |
| synthesise-foundation/SKILL.md | 1 | 0 | 0 | 0 |
| review-questions/SKILL.md | 0 | 0 | 0 | 0 |
| init/SKILL.md | 7 | 0 | 1 | 0 |
| templates/session.md | 1 | 0 | 1 | 0 |
| config/preferences.yaml | 1 | 0 | 0 | 0 |

These baselines are pre-sweep; at evaluation time the rewrites have
already landed. Run the bare-form greps against the in-scope tree (which
includes the four out-of-scope category SKILLs because they are not yet
deleted):

```
cd /data/projects/wp-component-editor/ && \
  rg -F 'question-ledger' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/

cd /data/projects/wp-component-editor/ && \
  rg -F 'skip-log' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/

cd /data/projects/wp-component-editor/ && \
  rg -F 'skipped-frameworks' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/

cd /data/projects/wp-component-editor/ && \
  rg -F 'multi-framework' .frameworks/discovery/
```

**Expected outcome**: every remaining hit's filepath matches one of
`.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/`.

A hit outside those four directories is a real miss. Verdict: `iterate` (or
`fail` on iteration 3). Do not proceed to later phases until the miss is
resolved.

### Sw2 — Post-sweep zero-hit grep (re-run)

Run the same four greps a second time. The independence is the layer-3
contract — even if Sw1's output is cached or the working-directory state
shifted, Sw2's re-run captures the live state.

Expected: identical output to Sw1. A real miss between Sw1 and Sw2 (the
working-tree state shifted mid-evaluation) is exotic but possible — re-read
the affected files directly and confirm.

### Sw3 — Namespaced-form count parity check

For this sweep, the rewrite is **mostly deletion**, not substitution. There
is no "namespaced form" to count for the four token shapes (the surfaces
they named are being removed entirely, not renamed). Phase Sw3's count
parity check is therefore **N/A by design** for this task.

The one partial substitution that does land is Edit 11 in
`init-coordinated-edits.md`: the four category-SKILL names in init's Step
5 success report are replaced with `discovery` and `discovery-framework`.
Verify by reading the file's final paragraph and confirming the new prose
mentions the two surviving SKILL names; this is a one-off check, not a
generalised count parity.

Record `Sw3: N/A — sweep is paragraph-level deletion, no namespaced-form
substitution surface` in the evaluator handoff.

### Sw4 — Confounder verification

Read the generator's "Confounder resolutions" section. Confirm every hit
from the Sw1/Sw2 output that lives inside one of the four
`.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/`
directories is named explicitly in the section, with the
"Phase 5 df2-5-2 wholesale deletion" rationale. The count per token per
category-SKILL directory should match what Sw1/Sw2 surfaced.

Missing confounder entries in the handoff, or hits outside the four
category-SKILL directories that the handoff did not surface, are findings.

### Sw5 — Out-of-scope exclusion completeness check

Re-read `out-of-scope.md`. Confirm:

1. The four `rg -F` commands in Sw1 do NOT scope to
   `.context/discovery/subjects/`. If they do, the generator widened scope
   inappropriately — flag as a finding.
2. The four commands do NOT scope to `.context/praxis/specs/` (progress
   sessions and historical commit-message-equivalent artefacts).
3. The four commands do NOT scope to `.git/`.

If any of the three scope-broadening errors are present, flag and set
verdict to `iterate`.

For completeness verification, run the bare-form greps against the
explicitly-excluded scopes and confirm the residual hits there are
the historical record the project plan expects:

```
cd /data/projects/wp-component-editor/ && \
  rg -F 'skipped-frameworks' .context/discovery/subjects/wp-component-editor/sessions/ | head -5
```

Expected: hits inside the existing session artefacts (one per artefact
that carries `skipped-frameworks: []`). These are not findings — they are
the historical record the project plan deliberately preserved.

### Phase Sw Verdict

If any Sw1–Sw5 sub-check surfaces a real finding (non-zero bare-form grep
outside the four category-SKILL directories, missing confounder entry,
silently rewritten confounder, undocumented out-of-scope residual, scope
broadening), set verdict to `iterate` (or `fail` on iteration 3).

If all sub-checks pass, Phase Sw verdict is `pass`. Phase Sw3 records
`N/A by design` per the deletion-character of the sweep.

---

## Phase Q — Qualitative Review

Run per `evaluator/prompt-markdown-only.md` Phase Q. Specialisations:

### Q1 — Surviving prose reads naturally after paragraph-level deletions

Read each of the five edited files. After each block of deleted prose,
confirm the surrounding paragraph still reads naturally as a complete
unit. Specific risk points:

- `category-retrospective/SKILL.md` Boundaries paragraph at line 257 (after
  the question-ledger sentence and skip-log parenthetical are deleted) —
  the surviving sentence about the registry being a non-mutation target
  should still scan; if the deletion left an "and" or comma orphaned, flag.
- `synthesise-foundation/SKILL.md` Next steps paragraph at line 179 (after
  the two question-ledger sentences are deleted) — confirm the surrounding
  prose about downstream readiness signals reads as a coherent paragraph.
- `init/SKILL.md` Lifecycle Role paragraph at line 10 (after the four
  category-SKILL names are dropped) — the new prose `(`discovery` and
  `discovery-framework`)` should sit naturally where the longer list used
  to be.
- `init/SKILL.md` Step 5 final paragraph (Edit 11) — the rewritten prose
  about workshop skills should scan; flag any awkward residual.

Awkward phrasing is a Low finding at most; truly broken syntax is a Medium
finding.

### Q2 — Cross-references remain consistent

If a sweep target file referenced a surface in another file that was also
swept (e.g., synthesise-foundation referenced category-retrospective's
question-ledger discussion), confirm the cross-reference still makes
sense after both ends were edited. None are anticipated for this sweep —
the four token shapes were largely siloed inside individual file scopes —
but verify per file.

### Q3 — Code-fence integrity (init SKILL specifically)

The init SKILL uses fenced YAML blocks for File 1 through File 9 (now File
8) inline writes. After deleting File 5 of 9's block and renumbering, every
remaining fence must still be balanced. Run:

```
cd /data/projects/wp-component-editor/ && \
  rg -c '^```' .frameworks/discovery/routes/init/SKILL.md
```

Confirm the count is even (every opening fence has a closing fence). The
File 2 inline write uses a four-backtick outer fence to scope a nested
triple-backtick YAML block; the four-backtick fence should still be present
and balanced.

---

## Phase Po — Portability Grep (Default-Skip)

This deliverable is praxis-framework / discovery-framework content authored
AT this project FOR this project's workflow. The default-skip-with-rationale
pattern from `evaluator/prompt-markdown-only.md` Phase Po applies.

Write a `## Phase Po — Skipped` section in the evaluator handoff with the
five rationale elements:

1. **What the deliverable is and its path**: A sweep over six surviving
   SKILL/template/config files under `.frameworks/discovery/` and
   `.context/discovery/templates/` + `.context/discovery/config/`, plus
   the deletion of one tracked template file. The deliverable is in-repo
   framework infrastructure, not a portable scaffold other projects copy.
2. **Why project-bound is the correct framing**: The discovery framework
   tree lives in this project's repo as the canonical home for the
   framework's authoring. Other projects copy the framework via the init
   route's seed mechanism; the sweep edits the canonical authoring surface,
   not the seeded copy.
3. **What the standard grep would surface and why not findings**: A
   portability grep against the swept files would surface project-bound
   filepath references (e.g., `.context/discovery/subjects/wp-component-editor/`
   in the surviving prose, references to `.frameworks/discovery/routes/`).
   These are correct for the surface being authored; they are not
   portability findings because the surface IS this project's authoring
   surface.
4. **Why running anyway would be worse than skipping**: Running Phase Po
   would surface known-non-findings; the surface would have to be filtered
   per known-correct project-bound paths, consuming evaluator budget on
   confirmed-correct surface.
5. **Exemption claim from `three-layered-portability-discipline`**:
   The three-layered-portability-discipline lesson (weight 3) governs
   project-portable deliverables — this is not one of those. The exemption
   is per the codification in `evaluator/prompt-markdown-only.md` and
   `evaluator/sweep-verification.md`; this evaluation cites the nine-
   consecutive-recurrence codification rather than re-deriving the
   rationale.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Sw, Q, plus Po default-skip) pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be
`fail`, not `iterate`.

**Phase skipping rule**: Phase Sw is required and cannot be skipped. Phase
Po is skipped with the documented five-element rationale above.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection
to `handoffs/process-reflection-evaluator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on
tool-call friction: rg -c line-vs-instance count caveats (Phase Sw3 N/A by
design means this is unlikely to surface, but record if it did),
multi-occurrence-line discovery, confounder verification efficiency,
out-of-scope residual triage. Do not describe what you checked or found —
that belongs in the evaluator result handoff.

---

## Boundaries

You do not modify source code, project files, or the deliverables you are
evaluating.

You do not modify the catalogue or the inventory. Both are frozen
task-creation artefacts.

You do not interpret whether findings are important or ignorable. Report
exactly what you observed.

You do not run git commands that modify state (stage, commit, push). You
may run `git diff`, `git status`, or `git log`.

You do not decide a failure is acceptable or can be skipped.

You do not summarise error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path the orchestrator
provides, using the format defined in
`.context/praxis/templates/handoff/evaluator-result.md`. Include explicit
Phase Sw sub-check outputs:

- Sw1 grep output (paste all four grep outputs verbatim)
- Sw2 re-run output (paste all four grep outputs verbatim)
- Sw3 N/A-by-design rationale
- Sw4 confounder verification list (per-token, per-file:line, residual count)
- Sw5 out-of-scope exclusion completeness narrative
- The Phase Po skip-rationale section with all five elements
