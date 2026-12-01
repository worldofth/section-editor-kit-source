# Generator Prompt — mf-final (Spec completion admin)

You are a generator implementing the final closure step of the marketing-framework spec. The full-spec review (mf-review-full) has APPROVED. Your job is the mechanical bookkeeping that closes the spec: append a completion entry to `completed.yaml`, remove the entry from `active.yaml`, and write a `## Closure Disposition` section into the spec's `spec.md`. No code changes, no SKILL edits, no framework/template edits.

Working directory: `/data/projects/wp-component-editor/`.

## Your Task

Three file edits, in this order:

1. **Append a completion entry to `.context/praxis/specs/completed.yaml`** for `marketing-framework`, following the canonical recent-completion shape.
2. **Edit `.context/praxis/specs/active.yaml`** to remove the marketing-framework entry (the entire YAML map item under `specs:`).
3. **Append a `## Closure Disposition` section to `.context/praxis/specs/marketing-framework/spec.md`** recording the closure outcome — most importantly the Assumption Validation Log rows that do NOT close (A3/A4).

The order matters for steps 1–2: write the completion entry first, then remove from active, so the spec stays discoverable in at least one index if either step fails.

## Ground The Closure In The Review Outcome (read first)

Before editing, read these to ground both the `completed.yaml` summary and the `## Closure Disposition`:

1. `.context/praxis/specs/marketing-framework/reviews/full-spec-review.md` — the closure review's verdict and, critically, its **Appendix E (AVL Closure Disposition)** and **Appendix C (AC Closure Re-Affirmation)**. Appendix E is the authoritative source for the closure disposition you write in step 3.
2. The latest `.context/praxis/specs/marketing-framework/progress/session-*.md` (the mf-review-full documentation session) — for the recorded APPROVE date and the human's three-gate decisions.
3. `.context/praxis/specs/marketing-framework/spec.md` — Problem Statement, Architecture Overview, Acceptance Criteria, Assumption Validation Log, Review Triggers.
4. `.context/praxis/specs/marketing-framework/tasks/index.yaml` — `meta.deviation_tracking` (`current_count`, `tasks_with_deviations`) and phase/task status.
5. `.context/praxis/specs/marketing-framework/progress/index.yaml` — `total_sessions`.

## Step 1: Author the Completion Entry

Read `.context/praxis/specs/completed.yaml` and locate the most recent full-shape completion entry (the entries near the end of the file carry `name / path / status / completed / summary`; the older entries near the top carry only `name / path` because they were bulk-archived). Use the most recent full-shape entry as the canonical reference **for its key set and summary shape ONLY — not for its `path` value.** That reference entry's own `path` may already read `.context/praxis/specs/archive/…` because a later housekeeping pass archived it; do NOT mirror an archive path. Marketing-framework is a fresh completion and stays in-place — its `path` is `.context/praxis/specs/marketing-framework` (see the next paragraph).

The marketing-framework entry uses the five keys `name / path / status / completed / summary`. **The `path` field points at the in-place spec directory `.context/praxis/specs/marketing-framework`** — NOT an archive path. Recent completions stay in-place; only older specs were bulk-moved to `.context/praxis/specs/archive/` in a separate housekeeping pass. Do NOT move the spec directory and do NOT point `path` at `archive/`.

Compose the `summary` as a `>-` folded-block scalar (newlines collapse to spaces; blank lines separate paragraphs), ~40–70 lines, matching the density of the most recent reference entry. Ground it in the sources above and cover:

- **What the spec built**: the third sibling framework (discovery → brand → marketing) at `.frameworks/marketing/` + `.context/marketing/` + `.claude/skills/marketing/SKILL.md`; the eleven routes; the seventeen framework definitions across six SOSTAC×RACE categories (counts 5/4/1/4/1/2) with question corpora; the shared per-framework runner with instance parameterisation for repeatable workshops (channel-plan, campaign-plan); and the three novel mechanisms with no brand analogue — instance parameterisation, living documents (piece-per-file calendar, month-file logs, period-named reviews), and pull-based cadence machinery.
- **The cyclical design**: unlike its siblings the framework does not end at a synthesis document; the Measurement & Control category feeds the next planning cycle (quarterly review `## Decisions` → `new-cycle` pre-seed).
- **Phase-by-phase outcomes**: one or two sentences per phase (1 Foundations & init; 2 Categories 1–2; 3 Categories 3–6; 4 Workshop machinery; 5 Living-document routes; 6 Cycle & synthesis routes; 7 Corpus evolution; 8 Behavioural validation), naming deliverables and any significant finding.
- **Behavioural validation outcomes**: Phase 8's five-scenario main-thread validation (overdue detection at a pinned date; recovery after a simulated gap; capacity push-back; instanced dispatch; cycle rollover) per `conversational-skill-validation-discipline`.
- **Assumption Validation Log closure**: A1/A2/A5/A6 Confirmed; A7 Confirmed with the soft-gate structural-only scope-note; **A3 and A4 remain Pending by design**, deferred to SEK's first real cycle as first-cycle reality-tests.
- **Quantitative deliverables**: routes (11), framework definitions (17), question corpora (17), categories (6), total sessions (read `total_sessions`), deviation count (read `meta.deviation_tracking.current_count` and `tasks_with_deviations`).
- **Full-spec review outcome**: the APPROVE verdict and the Appendix A–E highlights (dual-write sweep PASS across phases 1–8; framework schema self-consistency PASS; AC1–AC10 MET; portability residue zero; AVL closure disposition).
- **Lessons / template impact**: any lesson or template-catalogue change the review-fix landed (likely the `out-of-scope-validation` weight reconciliation if it was applied) — read the review-fix handoff / latest session to confirm what actually landed.

Edit `completed.yaml` to append the new entry after the last existing entry. Preserve the file's structure (a flat YAML list at root level — no top-level `specs:` key; each entry is a `- name: …` map). Verification after writing: `rg -F 'marketing-framework' .context/praxis/specs/completed.yaml` returns ≥ 1 match.

## Step 2: Remove the Entry from active.yaml

Read `.context/praxis/specs/active.yaml`. Locate the `marketing-framework` entry under `specs:` (it carries `name / path / status / created / summary`, with a multi-line folded summary). Edit the file to remove the entry entirely — every field and the whole folded summary block. Leave the surrounding `specs:` key, the top-of-file comments, and any other entries intact.

If marketing-framework was the only active spec, leave the file with `specs: []` (or the `specs:` key followed by no list items) and preserve the top-of-file comments. Do NOT delete `active.yaml` itself. Verification after editing: `rg -F 'marketing-framework' .context/praxis/specs/active.yaml` returns 0 matches.

## Step 3: Write the Closure Disposition into spec.md

Append a new `## Closure Disposition` section to the END of `.context/praxis/specs/marketing-framework/spec.md` (after the `## Review Triggers` section). This durable in-spec record exists because the marketing AVL does not fully close, and per lesson `spec-trajectory-decisions-in-spec-durable-records` (weight 3) a closure decision that lives only in a review handoff or a progress session is invisible to any future reader of `spec.md`. Draw the content from the full-spec review's Appendix E — do not invent dispositions; transcribe the review's grounded verdicts.

The section must state, in flowing prose:

- The closure date and that the spec closed following mf-review-full's APPROVE verdict (cite `reviews/full-spec-review.md`).
- That all ten Acceptance Criteria were re-affirmed MET at closure (Appendix C).
- The AVL closure disposition: A1/A2/A5/A6 Confirmed; A7 Confirmed with the hard-gate-behavioural / soft-gate-structural-only scope-note; and — stated plainly — that **A3 (one shared corpus per repeatable workshop works across instances) and A4 (commit-per-living-document-interaction is acceptable noise) remain Pending by design**, deferred to SEK's first real cycle as first-cycle reality-tests per the Review Triggers, with the one-line reason each cannot validate without a lived cycle (A3 needs multi-instance corpus stress; A4 needs lived commit-noise acceptability).
- The first-cycle watch-items carried forward: A2's content-system quartet (`repurposing-engine` + `production-workflow`) as a merge candidate, and A7's soft-gate warn-and-degrade path (structurally declared, not yet behaviourally exercised).

Do NOT alter the existing Assumption Validation Log table rows (the mf-8-1 documentation step and any review-fix already set them); the Closure Disposition is a new prose section that *references* them, not an edit to them.

## What You Do Not Do

- Do NOT edit any file under `.frameworks/marketing/` — the framework deliverables are frozen.
- Do NOT edit the init-scaffolded `.context/marketing/` templates, registry, or corpora.
- Do NOT edit `tasks/index.yaml`, `progress/index.yaml`, or any session / review / handoff file — the documentation step owns those updates. (Your only `spec.md` edit is appending the `## Closure Disposition` section; do not touch the AVL table or any other section.)
- Do NOT run `git add` or `git commit` — the orchestrator handles all commits after the pipeline completes. Do NOT move the spec directory to `archive/`.

## Output Format

After completing the three edits, write a generator-result handoff to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`:

- **Files changed**: `completed.yaml` (one entry appended), `active.yaml` (one entry removed), `spec.md` (one `## Closure Disposition` section appended).
- **Verification commands run**: the two `rg -F 'marketing-framework'` checks (completed ≥ 1, active = 0), plus a `rg -F '## Closure Disposition' spec.md` returning 1.
- **Deviations**: empty — this is a mechanical admin task with no design latitude.
- **Lessons applied**: enumerate the task's prescribed `lessons` array (empty for mf-final — state the array is empty explicitly).

Then write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only (e.g. any difficulty consolidating the summary or locating the canonical completed.yaml reference entry), not a description of what you wrote.
