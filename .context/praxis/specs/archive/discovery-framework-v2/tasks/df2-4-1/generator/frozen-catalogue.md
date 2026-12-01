# Frozen Catalogue — Dangling Concept Sweep

Authored: 2026-06-04 (task-creation time for df2-4-1). The catalogue is frozen
at this point; the generator reads it as the canonical source and does not
re-derive it.

This catalogue enumerates the four token shapes the sweep removes. Each shape
has its own rewrite semantics — three of the four are paragraph-level
deletions rather than substitutions, because the surface they live on is the
concept itself, not a name within otherwise-surviving prose.

## Token shapes

### 1. `question-ledger`

The per-subject question-ledger surface that was designed-in to v1 but never
used by any actual session. The spec deletes it as a documented surface.

**Rewrite semantics**: mixed.

- Where `question-ledger` appears as a discrete concept reference in surviving
  SKILL prose (Context Loading step naming the file, Boundaries paragraph
  naming the read scope, narrative paragraph referencing the ledger as a
  read-only input), delete the enclosing sentence or clause. The surrounding
  paragraph must still read naturally; if a "Also …" or "Optionally, …" clause
  becomes the only remaining clause, lift it to a complete sentence. If the
  paragraph's only purpose was to introduce the ledger as a read scope, delete
  the whole paragraph and renumber any surrounding list.
- In the session.md template, the prose mention at line 20 ("flag it here and
  carry the open question forward into the structured appendix's question-ledger
  reference") gets the second clause deleted: rewrite to "flag it here." or
  equivalent stand-alone sentence. The question-ledger reference clause is the
  surface being removed.
- In init's File 5 of 9 (the inline write of the `question-ledger.yaml`
  template), delete the entire File-5-of-9 block: the H3 heading
  (`### File 5 of 9 — .context/discovery/templates/question-ledger.yaml`), the
  introductory prose paragraph, and the entire fenced YAML code block
  underneath it. The block is the only remaining live consumer of the
  question-ledger template surface; without it init no longer scaffolds the
  template.
- In init's Step 3 prose ("Step 3 has two parts. First, write the **nine** inline
  files …") update the count from `nine` to `eight`.
- In init's Step 4b verification table, delete row #5 ("`.context/discovery/templates/question-ledger.yaml`").
  This is a coordinated edit with the File-5 block deletion.
- In init's Step 5 success report code-block list of inline scaffolds, delete the
  `templates/question-ledger.yaml,` line. Update the count from `wrote 9 scaffold files`
  to `wrote 8 scaffold files` in the surrounding prose.
- In init's Step 4c parse-check prose, the file list mentions
  `templates/question-ledger.yaml` alongside the other YAML files — delete that
  one item from the list. The surrounding sentence keeps the remaining three YAML
  files plus the 13 copied-in `questions/{framework-id}/index.yaml` files.
- In the preferences.yaml file, the documented `auto-open-question-ledger-on-session-start`
  preference block (lines 26-30) is deleted as a four-line comment block — the
  surface it documented no longer exists.
- In the surviving category-retrospective and synthesise-foundation SKILLs,
  every paragraph or sentence that names the question ledger as a read input
  or read-only file gets the same sentence/paragraph-deletion treatment.

**Bare-form grep** (verification target — expected zero post-sweep across the
in-scope tree):

```
rg -F 'question-ledger'
```

### 2. `skip-log`

The per-framework skip-with-reason logging surface on the registry. Documented
in v1 as the persistence target for skip-with-reason flows; no framework
registry entry ever carries a populated skip-log. The spec deletes it as a
documented surface (the parser continues to tolerate the field if present).

**Rewrite semantics**: paragraph-level deletion of any prose that documents
skip-log as a write target or as a read input. The in-scope hits live in the
four soon-to-be-deleted category SKILLs (out of scope for this task — those
SKILLs are deleted by Phase 5 df2-5-2) and in `category-retrospective`'s
Boundaries paragraph at line 257 where it names the registry's skip-log as a
non-mutation-target. The category-retrospective hit gets the sentence
"(the session skills mutate skip-log entries there; the retrospective leaves
it alone)" deleted as a parenthetical clause; the surrounding sentence remains
about the registry being a non-mutation target.

**Bare-form grep**:

```
rg -F 'skip-log'
```

### 3. `skipped-frameworks`

The session-artefact YAML appendix's `skipped-frameworks` field. v1 documented
this as the per-session record of which sibling-framework slots in a
multi-framework session were skipped. v2 deletes the multi-framework session
shape entirely, which makes the appendix field redundant. Existing artefacts
on disk retain the field as historical record; the parser ignores it.

**Rewrite semantics**: in-scope rewrites are limited to two surfaces:

- `.context/discovery/templates/session.md` line 43 (`skipped-frameworks: []`)
  plus the comment block immediately beneath it (the four-line entry-shape
  documentation comment, lines 44-47) are deleted as a block. The structured
  appendix's other fields (`questions-deployed`, `lenses-touched`,
  `session-retrospective-notes`, `re-entry-markers`) remain in place.
- `.frameworks/discovery/routes/init/SKILL.md` line 228 (the same
  `skipped-frameworks: []` line plus its comment block, inside the four-backtick
  fence in File 2's inline session-template write) is deleted symmetrically.
  This is the same surface as session.md but inlined into init's scaffold.
  Both surfaces must be edited together so the scaffold init writes matches
  the template at `.context/discovery/templates/session.md`.

The four category SKILLs also reference `skipped-frameworks` repeatedly but
are out of scope for this task.

**Bare-form grep**:

```
rg -F 'skipped-frameworks'
```

### 4. `multi-framework`

The multi-framework session shape — one SKILL invocation producing N sibling
artefacts. v2 deletes this entirely; one invocation produces one artefact by
orchestrator-dispatch construction.

**Rewrite semantics**: every in-scope hit is in one of the four category
SKILLs (discovery-identity, discovery-positioning, discovery-audience,
discovery-messaging), all of which are out of scope for this task and are
deleted wholesale by Phase 5 df2-5-2. **No in-scope rewrites required for
this token in the surviving files.** The token's bare-form grep should still
return zero across the in-scope tree at sweep completion because the four
category SKILLs are NOT in the in-scope tree — they are explicitly excluded
(see `out-of-scope.md`).

**Bare-form grep**:

```
rg -F 'multi-framework'
```

## Confounders

The catalogue's bare-form regexes also match references in three classes of
positions that are NOT in scope:

1. **Historical commit messages and progress sessions.** The sweep's
   ripgrep contract explicitly scopes to `.frameworks/discovery/`,
   `.context/discovery/templates/`, `.context/discovery/frameworks/`, and
   `.context/discovery/config/`. Progress sessions live under
   `.context/praxis/specs/*/progress/`; commit messages live in git history.
   Both are out of scope.

2. **The four about-to-be-deleted category SKILLs.** Files under
   `.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/`
   contain many hits across all four token shapes. They are deleted wholesale
   by Phase 5 df2-5-2; sweeping them now would race with that task and produce
   no durable signal. See `out-of-scope.md` for the rationale.

3. **Existing session artefacts under `.context/discovery/subjects/`.** Real
   artefacts written under the wp-component-editor subject during v1 sessions
   carry `skipped-frameworks: []` lines in their YAML appendices because they
   were written under v1's schema. These are historical record and explicitly
   out of sweep scope — the spec's Phase 4 gotchas section names this exclusion.

If a hit is encountered in any of these three positions during the sweep, the
correct disposition is to leave it unchanged and surface it in the handoff's
"Confounder resolutions" section with file:line and the reason it is out of
scope.

## Catalogue authoring date

2026-06-04. The four token shapes and the per-token rewrite semantics were
finalised against the live working-tree state of the six surviving files at
this date, with the four category SKILLs assumed to be in scope-for-deletion-
by-Phase-5 state.
