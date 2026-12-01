# Generator Prompt — bcf-final (Spec completion admin)

You are a generator implementing the final closure step of the brand-creation-framework spec. The full-spec review (bcf-review-full) has APPROVED. Your job is the mechanical bookkeeping that moves the spec from active to completed status: write a completion entry to `completed.yaml`, then remove the entry from `active.yaml`. No code changes. No SKILL edits. No brand-subject artefact edits.

Working directory: `/data/projects/wp-component-editor/`.

## Your Task

Two file edits, in order:

1. **Append a completion entry to `.context/praxis/specs/completed.yaml`** for `brand-creation-framework`, following the canonical recent-completion shape (name / path / status / completed / summary).
2. **Edit `.context/praxis/specs/active.yaml`** to remove the brand-creation-framework entry (the entire YAML map item under `specs:`, including its name, path, status, and summary fields).

The order matters: write the completion entry first, then remove from active. This way, if either step fails, the spec is still discoverable in at least one index.

## Step 1: Author the Completion Entry

### Read the canonical shape reference

Read `.context/praxis/specs/completed.yaml` and locate the most recent completion entry, which is `discovery-framework-v2` (last entry in the file, around line 360). Use its shape as the canonical reference:

```yaml
- name: discovery-framework-v2
  path: .context/praxis/specs/discovery-framework-v2
  status: completed
  completed: 2026-06-05
  summary: >-
    [multi-paragraph summary]
```

The brand-creation-framework entry uses the same five keys. The `path` field points at the spec directory (NOT the archive directory — only older specs were moved to `.context/praxis/specs/archive/`; recent completions stay in-place).

### Compose the summary block

Read these files to ground the summary in actual spec outcomes:

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Problem Statement, Architecture Overview, Acceptance Criteria, Assumption Validation Log
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — phase descriptions, complexity, dependencies
3. `.context/praxis/specs/brand-creation-framework/reviews/phase-1-review.md` through `phase-7-review.md` — per-phase outcomes
4. `.context/praxis/specs/brand-creation-framework/reviews/full-spec-review.md` — the closure review's verdict and any Phase 999-Specific Appendix outcomes
5. `.context/praxis/specs/brand-creation-framework/tasks/index.yaml` — `meta.deviation_tracking` (current_count, tasks_with_deviations) and phase status
6. `.context/praxis/specs/brand-creation-framework/progress/index.yaml` — total session count

The summary should cover (modelling on the discovery-framework-v2 summary's shape and density):

- **What the spec built**: the framework architecture (sibling-to-discovery at `.frameworks/brand/` + `.context/brand/` + `.claude/skills/brand.md`), the 8 routes, the 24 frameworks across 3 categories (9 Verbal + 9 Visual + 6 System), the question corpus (~150 questions), the dual-format synthesis bundle (9 files), the Logic-vs-Treatment tagging at framework-close, the provenance-citations discipline
- **The architectural anchor**: one shared per-framework runner from day one (no category-conditional branching; AC1), based on the discovery v1→v2 lesson closed 2026-06-05
- **Phase-by-phase outcomes**: brief one- or two-sentence summary of each of the seven implementation phases, naming the deliverables and any significant findings
- **Behavioural validation outcomes**: Phase 7's three-scenario main-thread conversational validation (fresh subject / populated subject / synthesis output) per `conversational-skill-validation-discipline`, including which scenarios exercised which routes
- **Assumption Validation Log closure**: which of A1–A10 were Confirmed, Refined, Invalidated, or remain Pending with explicit deferral rationale (the AVL is the spec's substantive learning surface)
- **Quantitative deliverables**: count of routes (8), framework definitions (24), question corpora (24), session artefacts produced for wp-component-editor (read the actual count from `.context/brand/subjects/wp-component-editor/sessions/`), bundle files (9), total sessions in the progress index (read from progress/index.yaml's `total_sessions`), deviation count (read from `meta.deviation_tracking.current_count` and `tasks_with_deviations`)
- **Full-spec review outcome**: the verdict (APPROVE / APPROVE after REQUEST_CHANGES) and any Phase 999-Specific Appendix highlights (Dual-Write Sweep PASS, Brand-Subject Audit results, AC Closure Re-Affirmation verdicts, Portability Residue zero matches)
- **Lessons and template catalogue impact**: any lesson promotion / new lesson / template refinement landed across the spec (likely candidates: conversational-skill-validation-discipline weight promotion if approved; cross-source-schema-parity application instances)

The summary uses YAML's `>-` folded-block-scalar shape (newlines collapse to spaces; trailing newline stripped). Multi-paragraph content uses blank lines within the folded block. Aim for ~50–70 lines of folded prose, similar in density to the discovery-framework-v2 entry. Concrete + grounded > exhaustive.

### Resolve the completion date

Use the canonical project date: read the assistant's session-context current date marker. The spec is closing today, so `completed: <YYYY-MM-DD>` matches the date the bcf-review-full APPROVE verdict was recorded (read it from the bcf-review-full progress session). If unclear, default to today's date (`2026-06-06` per the conversation context if the orchestrator did not pass a different date).

### Write the entry

Edit `.context/praxis/specs/completed.yaml` to append the new entry after the last existing entry (the discovery-framework-v2 entry around line 360+). Preserve the file's structure: it is a flat YAML list at root level, no top-level `specs:` key. Each entry is a `- name: ...` map.

Verification after writing: `rg -F 'brand-creation-framework' .context/praxis/specs/completed.yaml` should return ≥ 1 match (the new entry's name line plus any path / summary occurrences).

## Step 2: Remove the Entry from active.yaml

Read `.context/praxis/specs/active.yaml`. Locate the `brand-creation-framework` entry under `specs:`:

```yaml
specs:
  - name: brand-creation-framework
    path: .context/praxis/specs/brand-creation-framework
    status: draft
    summary: >-
      [multi-line summary]
```

Edit the file to remove this entry entirely — name, path, status, summary, and the entire multi-line summary block. Leave the surrounding `specs:` key and any other entries intact.

Verification after editing: `rg -F 'brand-creation-framework' .context/praxis/specs/active.yaml` should return 0 matches.

If `active.yaml` now contains no entries under `specs:` (i.e., brand-creation-framework was the only active spec), leave the file with `specs: []` or with the `specs:` key followed by no list items — preserve the surrounding comments at the top of the file. Do NOT delete `active.yaml` itself.

## What You Do Not Do

- Do NOT edit any file under `.frameworks/brand/` — the framework deliverables are frozen.
- Do NOT edit any file under `.context/brand/` — the wp-component-editor subject artefacts are real published brand work.
- Do NOT edit `tasks/index.yaml`, `progress/index.yaml`, or any of the spec's session / review / handoff files — the documentation step handles those updates.
- Do NOT run `git add` or `git commit` — the orchestrator handles all commits after the pipeline completes.
- Do NOT move the spec directory to `.context/praxis/specs/archive/` — recent completions stay in-place per the convention (see the discovery-framework-v2 entry's `path` field pointing at `.context/praxis/specs/discovery-framework-v2`, not the archive).

## Output Format

After completing both file edits, write a brief generator-result handoff to `handoffs/generator-result.md` using the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include:

- **Files changed**: `.context/praxis/specs/completed.yaml` (one entry appended), `.context/praxis/specs/active.yaml` (one entry removed)
- **Verification commands run**: `rg -F 'brand-creation-framework' .context/praxis/specs/completed.yaml` returned N matches; `rg -F 'brand-creation-framework' .context/praxis/specs/active.yaml` returned 0 matches
- **Deviations**: empty (this is a mechanical admin task with no design latitude)
- **Lessons applied**: empty (no lessons prescribed for this task)

After writing the generator-result handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while composing the summary block (which spec outcomes were hard to consolidate, whether the discovery-framework-v2 reference shape mapped cleanly to brand-creation-framework's outcomes, any sources that required cross-referencing).
