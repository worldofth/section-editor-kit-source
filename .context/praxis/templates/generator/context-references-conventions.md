# context-references.md Conventions — Convention Card

A static `context-references.md` file is the briefing the task-authoring skill hands to a generator alongside the prompt. It tells the generator which predecessor outputs and canonical-source files to read at runtime, which anchor facts and verbatim quotes the deliverable must carry, which structural contract the deliverable must satisfy, and which override clauses apply when the briefing has gone stale.

This convention card codifies **what belongs in `context-references.md`** based on recurring patterns across multi-task phases authoring framework infrastructure. The card pre-empts per-task briefing drift and makes the briefing's role auditable: any reviewer can check a `context-references.md` against the four content surfaces below and surface gaps.

The card is not itself a generator template — it is a checklist the task-authoring skill consults when authoring a `context-references.md` for a downstream generator task. A `context-references.md` MAY omit a content surface if the task's deliverable does not call for it (e.g., a first-of-phase task has no predecessor outputs to reference); the convention names the four surfaces and lets the task-authoring skill decide which apply.

## Two context-delivery modes (choose one per task)

There are two first-class ways to deliver a generator its context. Pick one deliberately per task; the choice is recorded in the task's `manifest.yaml` customisations.

### Mode A — Static `context-references.md` briefing

A separate `context-references.md` file, wired into the step's `context:` array, carrying the four content surfaces below. The briefing is a **frozen snapshot** authored at task-creation time: it pre-empts predecessor-search loops by naming exactly which files to read and quoting verbatim anchors. Best when the anchors are stable canonical sources, the deliverable mirrors a byte-for-byte schema, or the structural contract is elaborate enough to be worth a self-check target. The Live-files-win override (Surface 3) is what keeps a frozen briefing from going stale-and-blocking.

### Mode B — Empty `context[]` + annotated runtime-read list (live-files-win)

No static briefing file. The step's `context:` array is **empty (`context: []`)** and the *prompt body* carries an **annotated runtime-read list**: an enumerated set of live files the generator must read at dispatch time, each annotated with why it is read and what to extract (predecessor handoff + live deliverable, canonical source section, sibling schema), plus an explicit **live-files-win** instruction (the prompt's paraphrase of any file is advisory; the live file wins; re-locate anchors by structural marker, not by offset — `handoff-runtime-read`, weight 5). No frozen snapshot is committed, so nothing can go stale between task-creation and dispatch.

Prefer Mode B when the referenced sources are **live-drifting framework artefacts** authored or edited within the same spec (route SKILLs, references, templates, gate scripts, diagrams) — a frozen snapshot of a source another task in the same spec is actively editing is stale by dispatch, and the annotated-read-list keeps the generator reading the current reality. This is the frontend-flow-restructure house convention: that spec authored **zero** static `context-references.md` files and used Mode B in every standard task (ffr-2-1, 3-1, 4-1, 5-1, 6-1, 6-2, …), justified identically each time ("live-drifting sources; a frozen snapshot goes stale by dispatch"). It composes with the named `generator/canonical-file-rework-against-predecessor.md` profile (which pins the empty-`context[]` + annotated-runtime-read + `## Predecessor Output` cluster for the rework-against-immediate-predecessor case).

**Selection heuristic:** stable canonical anchors + byte-for-byte schema mirror + elaborate structural contract → Mode A. Live-drifting same-spec framework artefacts + predecessor-output-read + "read the live file, not the handoff" → Mode B. When in doubt for a spec authoring live framework artefacts, Mode B is the safer default (it cannot go stale); reach for Mode A when the briefing's verbatim anchors earn their keep as a schema-parity or structural self-check target. Either way, record the choice in `manifest.yaml`.

The four surfaces below detail **Mode A**. Under Mode B the same four concerns still apply, but they live as annotated entries in the prompt body's runtime-read list rather than as sections of a separate file — a Mode-B prompt still names the predecessor reads (Surface 1), the anchor facts to extract (Surface 2), the live-files-win clause (Surface 3, which is Mode B's defining property), and the per-deliverable structural contract (Surface 4).

## When to author a `context-references.md`

Use a static `context-references.md` briefing when:

- The task is one of several in a multi-task phase, and predecessor-output runtime-reads are load-bearing (the deliverable must mirror or extend a prior task's output).
- The deliverable's contract is anchored in verbatim quotes from canonical sources (spec sections, sibling SKILL schemas, base-pipeline templates) that the generator must reproduce byte-for-byte.
- The deliverable's structural contract names ≥3 distinct surfaces (e.g., frontmatter shape, H2 spine, embedded verbatim-text blocks) where a deviation produces a finding.

Do NOT author a `context-references.md` when:

- The task is fully self-contained — the prompt body carries all the context the generator needs, and adding a separate file would only add a read round-trip.
- The task is a one-off (single-task phase) with no predecessor outputs and no canonical-source verbatim-quote anchors.

## The four content surfaces

A `context-references.md` should carry these four surfaces, in this order. Each surface is named with its own H2 heading so the generator can navigate to it directly.

### 1. Predecessor-output runtime-reads

Every task that consumes a predecessor's deliverable names that deliverable here, with:

- The predecessor task id and folder path (`tasks/<predecessor-id>/`)
- The handoff path the generator should read (`tasks/<predecessor-id>/handoffs/generator-result-1.md`)
- The deliverable file paths the predecessor produced (so the generator can read the live files, not just the handoff summary)
- A one-line note on how this task's deliverable depends on the predecessor's output (schema mirror, content extension, structural sibling, etc.)

Example shape:

```markdown
## Predecessor-output runtime-reads

**Predecessor: bcf-1-1 — dispatch SKILL + routes catalogue + README + communication-style**

- Handoff: `tasks/bcf-1-1/handoffs/generator-result-1.md`
- Live files:
  - `.claude/skills/brand/SKILL.md`
  - `.frameworks/brand/routes.md`
  - `.frameworks/brand/docs/README.md`
- Dependency: this task's three category templates must reference the route names declared in `routes.md`; mirror the names verbatim.
```

For tasks with no predecessors (first-of-phase, or first-of-spec), omit this surface and note its absence explicitly so a reviewer can confirm the omission is intentional.

### 2. Anchor facts + verbatim-quote anchors

Every fact the deliverable must carry verbatim — spec quotes, framework ids, key names, header strings — belongs here, paired with its canonical-source location and a grep-content anchor for live verification at generator-runtime.

Example shape:

```markdown
## Anchor facts + verbatim-quote anchors

**Anchor 1 — 24-framework registry (9 verbal + 9 visual + 6 system)**

- Canonical source: `.context/praxis/specs/brand-creation-framework/spec.md` § Requirements / Frameworks
- Grep-content anchor: `rg -n '24 workshop frameworks' .context/praxis/specs/brand-creation-framework/spec.md`
- Verbatim list: {paste the 24 framework ids in canonical order, grouped by category}

**Anchor 2 — Session artefact schema (6 top-level keys)**

- Canonical source: `.context/praxis/specs/brand-creation-framework/spec.md` § Data Models / Session artefact
- Grep-content anchor: `rg -n 'Session artefact' .context/praxis/specs/brand-creation-framework/spec.md`
- Verbatim quote: {paste the schema YAML verbatim — see generator/cross-source-schema-parity-briefing.md for the full briefing shape when this anchor is load-bearing}
```

When the anchor is load-bearing for cross-source schema parity (the deliverable mirrors the canonical schema byte-for-byte and an evaluator runs paired-grep at acceptance), use the `generator/cross-source-schema-parity-briefing.md` briefing block shape instead of a free-form anchor. Re-verify every anchor against the live canonical source at briefing-authoring time per the grep-content anchor live-verification sub-discipline (origin: audit-route Phase 4 friction; codified in `generator/cross-source-parity-table.md` § 3).

### 3. Live-files-win override clause

Every `context-references.md` carries a single-paragraph override clause telling the generator how to handle briefing staleness. The clause is short, named, and consistently positioned (typically at the end of the anchor-facts section or just before the structural contract).

Canonical wording:

```markdown
## Live-files-win override

If a live canonical-source file has changed since this briefing was written, the live file wins. The verbatim quotes and grep-content anchors above are snapshots from briefing-authoring time, not contracts. When the generator detects drift between a briefed anchor and the live file (the anchor returns zero hits, or the verbatim quote no longer matches the live source), treat the live file as canonical and proceed without iterating. The briefing's role is to pre-empt search loops, not to gate authorship on briefing-anchor freshness.
```

The override is the runtime safety net that lets the generator recover from briefing staleness without iter-2 rounds. Without it, every canonical-source edit between briefing-authoring and generator-runtime forces a re-run.

### 4. Per-deliverable structural contract

For each deliverable file the task produces, the briefing names its structural contract: frontmatter shape, H2 spine, embedded verbatim-text blocks, header naming conventions, line-count or section-count expectations.

Example shape:

```markdown
## Per-deliverable structural contract

**Deliverable: `.frameworks/brand/routes/init/SKILL.md`**

- Frontmatter: YAML with `name: brand-init`, `description: <single line>`, no other top-level keys
- H2 spine (in order): `## Step 1 — Foundation Pre-init Refusal`, `## Step 2 — Pre-Flight Idempotence Check`, `## Step 3 — Create Directories`, `## Step 4 — Write Scaffold Files and Copy Seed Content`, `## Step 5 — Verification and Success Report`
- Embedded verbatim-text blocks: 8 inline `### File N of 8` sub-sections under Step 4; each carries its full file content as a fenced code block
- Pin sentences: 3 `This schema mirrors` sentences, one each at File 2 / File 5 / File 7
- Load-bearing ordering: Step 1 MUST precede Step 2; the foundation-refusal check fires before the idempotence check (origin: project plan Gotchas)
```

The structural contract is the evaluator's Phase S sub-check inventory before the manifest is authored; making it explicit in `context-references.md` lets the generator self-check against the same contract at pre-publish.

## Project-plan token-count hint sub-discipline

Tasks that read `project-plan.md` should consume the relevant phase section via `offset: 0` + `limit: N` from the briefing's hint, not by full-file Read. The friction pattern: `project-plan.md` regularly exceeds the 25,000-token Read tool limit; the cost is one failed-read round-trip per task; the fix is a briefing-level hint that names the approximate token range or line offset of the relevant section.

Canonical hint shape (place inside the Predecessor-output runtime-reads section, or as a top-of-file note when the project-plan read is the briefing's first runtime read):

```markdown
**Note: project-plan.md token-count**

`project-plan.md` exceeds the 25,000-token Read tool limit. Read the relevant phase section with `offset: 0, limit: 200` — the load-bearing block for this task is in the first ~150 lines. Do not attempt a full-file Read; the failed-read + offset+limit retry adds a round-trip that the briefing's hint pre-empts.
```

Origin: bcf-1-1 and bcf-1-3 generator reflections each reported the friction; codified at two-instance recurrence in the bcf-1-review template-catalogue recommendation. The hint folds into Surface 1 (Predecessor-output runtime-reads) naturally because predecessor outputs and project-plan reads are typically named together at the top of the briefing.

## Authoring discipline

1. **Live-verify every anchor at briefing-authoring time** — for each grep-content anchor, run the grep against the live canonical source. If the anchor returns zero hits, fix the briefing (correct the verbatim string to match the live file, or fix the canonical source if it has drifted) before publishing.

2. **Order the four surfaces consistently** — Predecessor-output runtime-reads first (the generator's first runtime action is to read predecessors and canonical sources in parallel), Anchor facts + verbatim-quote anchors second, Live-files-win override third, Per-deliverable structural contract fourth. Consistent ordering across tasks makes briefings navigable and reviewable.

3. **Omit a surface explicitly** — when a surface does not apply to the task (e.g., no predecessors; no verbatim anchors because the deliverable's contract is reasoning-derived), state the omission with one sentence of rationale rather than deleting the heading silently. The explicit omission is the auditable signal that the briefing was authored with the convention in mind.

4. **Cross-reference, do not duplicate** — when the briefing needs the full cross-source schema parity discipline, point at `generator/cross-source-schema-parity-briefing.md` rather than inlining the briefing block. When the briefing needs the full parity-table shape, point at `generator/cross-source-parity-table.md`. The convention card's role is to organise the surfaces; the per-pattern templates carry the discipline detail.

## Origin

The pattern was first authored in brand-creation-framework Phase 1 (bcf-1-1, bcf-1-2, bcf-1-3) as a per-task `context-references.md` static-context briefing carrying predecessor-output references, anchor facts, verbatim-quote anchors, and per-deliverable structural contracts. The briefing pre-empted predecessor-search loops in all three tasks (zero search loops observed across the phase). The bcf-1-review template-catalogue recommendation promoted the convention from bespoke per-task customisation to a named card; this convention card codifies the four content surfaces the briefings converged on.
