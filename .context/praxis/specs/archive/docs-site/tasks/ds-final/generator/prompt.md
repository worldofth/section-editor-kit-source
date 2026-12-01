# Generator — ds-final: Spec completion (active → completed)

You are a generator performing the closure bookkeeping for the `docs-site` spec. Two surgical YAML edits: remove the spec's entry from `.context/praxis/specs/active.yaml`, and append a new entry to `.context/praxis/specs/completed.yaml` matching the schema of the most-recent completed entries.

This is the final task of the spec. All prior work has landed — `ds-review-full` (this task's dependency) has passed, meaning the full-spec review recommended APPROVE and any review-fix remediation applied. You do not re-audit the spec; you perform the index move.

## Working directory

`/data/projects/wp-component-editor`

The deliverables are the modified `.context/praxis/specs/active.yaml` (entry removed) and `.context/praxis/specs/completed.yaml` (entry appended). Prefix shell commands with `cd /data/projects/wp-component-editor && …` so the literal absolute working directory is recorded in your handoff and the orchestrator's audit trail.

## Sequencing pre-check (LOAD-BEARING)

This task depends on `ds-review-full` having passed. The orchestrator runs in dependency order, but confirm before proceeding:

- Read `.context/praxis/specs/docs-site/tasks/index.yaml`. If `ds-review-full`'s `status` field is not `passed`, halt and report the missing predecessor verdict in your handoff. Do not perform closure bookkeeping against an unresolved review.
- If `.context/praxis/specs/docs-site/reviews/full-spec-review.md` does not exist, halt and report. The review report is the authoritative signal that closure was approved.

Both halt cases are out-of-scope blockers per the `out-of-scope-validation` lesson — surface them with verbatim evidence (the `ds-review-full` status value as read; the `ls reviews/full-spec-review.md` exit code); do not work around them.

## Context — Read at Runtime

1. **`.context/praxis/specs/active.yaml`** — the active-specs index. Read the full file. It currently uses a top-level `specs:` key with the `docs-site` entry nested under it (status: `planned`). Confirm the current shape at runtime (the schema matters for Edit 1 — see below).

2. **`.context/praxis/specs/completed.yaml`** — the completed-specs index. Read the full file to understand the schema. The recent entries (`starterkit-themes`, `frontend-flow-restructure`, `frontend-quality-floor-and-budgets`, `frontend-framework`) follow the modern shape: `name`, `path`, `status: completed`, `completed: YYYY-MM-DD`, `summary`. Older archive entries use a shorter shape (`name`, `path`). Match the modern shape — this is a newly-completed spec, not an archived one.

3. **`.context/praxis/specs/docs-site/spec.md`** — the spec itself. Read the Problem Statement, Architecture Overview, Requirements, and Acceptance Criteria to source the summary. The `active.yaml` summary is a shorter reference; distil/expand to the target shape (see Edit 2).

4. **`.context/praxis/specs/docs-site/reviews/full-spec-review.md`** — the full-spec review report produced by `ds-review-full`. Read the Executive Summary, the Recommendation, and the `Docs-Site-Specific Analyses` appendix (especially D1 acceptance-criteria coverage, D3 drift-resistance/generator integrity, D5 product-tier discipline). Your summary should align with how the review characterised the outcome — including any verdict that materially affects what the spec built.

5. **`.context/praxis/specs/docs-site/tasks/ds-review-full/handoffs/review-result-1.md`** — the review step's handoff (verdict + counts). Confirms APPROVE.

6. **`.context/praxis/specs/docs-site/tasks/ds-review-full/handoffs/review-fix-result-1.md`** — the review-fix step's handoff (present only if review-fix ran; absent on clean APPROVE). If present, read it: review-fix may have applied amendments to `spec.md` (e.g. Assumption Validation Log row closures; adding phases 9.5/10/11 to the Implementation-Phases table) that change what the spec materially is at closure time. Your summary should reflect the spec's final state, not an intermediate one.

7. **`.context/praxis/specs/docs-site/follow-up.md`** — IF review-fix authored it. Read it to confirm what's deferred to a successor spec (likely: custom-domain binding + `sitemap.xml` emission; REST security hardening per `plans/rest-security-hardening.md`); do NOT reference deferrals in your `completed.yaml` summary.

## What to Change

### Edit 1 — Remove docs-site from active.yaml

`active.yaml` currently looks approximately like:

```yaml
specs:
  - name: docs-site
    path: .context/praxis/specs/docs-site/
    status: planned
    summary: >-
      SEK documentation site on Astro + Starlight, ...
```

Remove the entire `docs-site` entry — the leading `  - name:` hyphen line and all its nested fields. Because `docs-site` is the only active spec, removing it leaves `specs:` with no entries. Leave the `specs:` key present with an empty list — either `specs: []` on one line, or the `specs:` key followed by no items — and preserve the file's header comment block verbatim. `active.yaml` can be empty of entries; that is the correct end state. Do not reorder or edit any other entry that happens to exist.

### Edit 2 — Append docs-site to completed.yaml

Append a new entry to the end of `.context/praxis/specs/completed.yaml`, matching the shape of the most recent completed entries (`starterkit-themes`, `frontend-flow-restructure`, `frontend-quality-floor-and-budgets`, `frontend-framework`):

```yaml
- name: docs-site
  path: .context/praxis/specs/docs-site
  status: completed
  completed: <YYYY-MM-DD>
  summary: >-
    <distilled summary capturing the three load-bearing claims>
```

**Field guidance**:

- `name`: `docs-site` (matches the spec directory name).
- `path`: `.context/praxis/specs/docs-site` (leading dot; NOT the `.context/praxis/specs/archive/` shape used by older archives).
- `status: completed`.
- `completed`: today's date — confirm via `date -I` (or `date +%Y-%m-%d`) at runtime. Do NOT hardcode. The closure date is the date `ds-final` runs, not the spec's creation date.
- `summary`: a **~4–6 sentence** distillation. This spec is larger than the ifm precedent (which used 3–4 sentences for 8 phases) — `docs-site` shipped ~45 tasks across 11 phases including the 9.5/10/11 post-review insertions, so 4–6 sentences is appropriate. Calibrate against the recent non-archive entries: `frontend-framework` runs a few sentences; `starterkit-themes` runs longer; land in the 4–6 range for this spec's scale.

**Summary content guidance** — the three load-bearing claims to capture:

1. **The drift-resistance engineering spine.** A new top-level `docs-site/` isolated Astro + Starlight sub-package (own `package.json`/`node_modules`/vitest, root `docs:build`/`docs:test` delegates), lightly brand-skinned by mapping Starlight's `--sl-*` onto the committed `tokens.generated.css` `--sek-*` tokens, deployed to Netlify. The field-types reference is GENERATED from source — an Astro integration wrapping a pure unit-tested module that reads the committed `section.schema.json` (`oneOf`), emits one `_generated` MDX fragment per field type (43 types, edition-aware via a one-entry `global-section` premium allowlist), guarded by a freshness check, and included (not copied) under hand prose. Screenshots are a first-class deliverable: a two-way manifest (each capture ↔ its consuming pages) with a reproducible agent-browser capture recipe (reduced-motion first, absolute paths) against the two docker showcase stacks.

2. **The seven-part content IA.** Getting Started, Core Concepts, Defining Sections (dev), Editing (editor), Schema Evolution, Reference, and Changelog — forking dev from editor after a shared Core Concepts. The getting-started "your first section" walkthrough was validated live via agent-browser against `starterkit-classic` (fixture reverted). Premium features are documented in-context and labelled with a product-tier badge that says only whether a feature is in the free or premium download — never build flags, feature-flag groups, `global.yaml` gating, or licensing mechanics.

3. **The mixed Phase-10 product-code remediation + post-review completion.** Post-review human insertions (phases 9.5/10/11) discharged content, asset, and product gaps: a home orientation page, synced Blade/PHP code tabs, capture completion, an image lightbox, screenshot-wiring passes; a fix gating the edit-screen takeover on `hasConfig()` so an unconfigured post type keeps its native WordPress editor (paired ±PHPUnit regression); the CLI entrypoint rename `bin.js` → `sek-cli.js`; a UsageIndexer fix that indexes editor-saved posts; and the removal of the app-internal REST reference page (endpoint security hardening deferred to `plans/rest-security-hardening.md` for a future spec).

Write your own version — do not copy the guidance verbatim. If the full-spec review's verdict materially changed the spec's characterisation (e.g. an AC found Partially Met, or an amendment review-fix applied), reflect it. **Do not reference deferrals in the summary** — the summary reflects what the spec built, not what was carried forward.

**Placement and formatting**:

- Append at the end of the file, after the most recent entry.
- Precede the new entry with exactly one blank line to match the separation pattern between adjacent entries.
- Do not modify or reorder any existing entry (the file is roughly chronological by completion, not alphabetical).
- Ensure the file ends with a newline after the new entry.

## What NOT to Change

- Do not modify any file outside `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`.
- Do not update `tasks/index.yaml` — the documentation agent handles task-status closure.
- Do not write to `progress/` — the documentation agent handles session authoring.
- Do not commit — the orchestrator commits after all agents complete.
- Do not re-order or modify archive entries in `completed.yaml`. Their historical shape is preserved.
- Do not edit `spec.md`, `project-plan.md`, `follow-up.md`, or any task / handoff / review file. Closure bookkeeping ONLY modifies the two index files at `.context/praxis/specs/`.

## Predecessor Output

`ds-review-full` produced the canonical `reviews/full-spec-review.md`, the dual-write `handoffs/review-result-1.md`, (if review-fix ran) `handoffs/review-fix-result-1.md` + any spec amendments, and a review progress session. The verdict is APPROVE (otherwise this task would not run). Align your summary with the review's Executive Summary and Recommendation, and reflect the post-amendment state if review-fix applied any. Deferrals the review pushed into `follow-up.md` do NOT belong in your `completed.yaml` summary.

## Stale-Path Discipline

After your edits, run confirmatory greps:

```
cd /data/projects/wp-component-editor && rg "docs-site" .context/praxis/specs/active.yaml
```

Expected: zero hits (or, at most, the header comment's illustrative `<name>` if it happens to contain the substring — inspect and confirm no live entry remains).

```
cd /data/projects/wp-component-editor && rg -n "^- name: docs-site$" .context/praxis/specs/completed.yaml
```

Expected: exactly one match. Confirm by visual inspection that the entry appears once and matches the modern shape (leading hyphen at column 1; `path`, `status: completed`, `completed:`, `summary:` present).

```
cd /data/projects/wp-component-editor && rg "site/web/app|archive/docs-site" .context/praxis/specs/completed.yaml | rg "docs-site"
```

Expected: zero hits — the new entry's path is `.context/praxis/specs/docs-site` (no site-relative or `archive/` prefix).

## Output Format

Return your summary following the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`). Include:

1. **What was implemented** — two edits: the `docs-site` entry removed from `active.yaml` (leaving `specs:` empty); a new completed-shape entry appended to `completed.yaml` with today's date + a distilled summary.
2. **Files changed** — `.context/praxis/specs/active.yaml` (modified, entry removed); `.context/praxis/specs/completed.yaml` (modified, entry appended). No other files.
3. **Summary text** — quote the EXACT summary text you wrote so the evaluator and documentation agent can verify it against the three load-bearing claims.
4. **Completion date** — the ISO date used, plus its source (`date -I` output captured at runtime).
5. **Sequencing pre-check result** — confirmation that `ds-review-full` passed AND `reviews/full-spec-review.md` exists; quote the `ds-review-full` status value verbatim.
6. **Review verdict alignment** — quote the Recommendation from the review report and note how it shaped your summary (or "no review-verdict-related adjustment"). If review-fix added spec amendments, note them and confirm the summary reflects the post-amendment state.
7. **Acceptance Reasoning** — for each acceptance criterion in `manifest.yaml`'s customisations / this task's index entry, map it to the specific verification step in your handoff (Pass 1 evidence the evaluator's Two-Pass Acceptance Audit re-verifies in Pass 2).
8. **Deviations** — none expected; if your summary materially departs from the `active.yaml` source beyond distillation/expansion, note it as a minor deviation with reasoning.
9. **Lessons applied** — none prescribed; if you applied `out-of-scope-validation` (halted on the sequencing pre-check) or `acceptance-criteria` on your own initiative, name it.

After completing all edits, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction, not on what you edited.

## Boundaries

- You do not run tests or validation. The evaluator handles assessment.
- You do not write progress entries or update task status. The documentation agent handles that.
- You do not commit. The orchestrator commits after all agents complete.
- You do not modify the spec's own files (`spec.md`, `project-plan.md`, `tasks/`, `progress/`, `reviews/`, `follow-up.md`). Closure bookkeeping only modifies the two index files at `.context/praxis/specs/`.
- You do not modify any entry in `active.yaml` or `completed.yaml` other than the two prescribed edits.
