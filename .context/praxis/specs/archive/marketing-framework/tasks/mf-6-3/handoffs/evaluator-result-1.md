# Evaluator Result: mf-6-3

Template variant: `evaluator/prompt-markdown-only.md`. `tasks/index.yaml` confirms `validations: []` and `lessons: []` for mf-6-3 — no conditional Phase C/E lessons prescribed. Phases run per the task-specific evaluator prompt: S, P, Po (active per the prompt's override), A (composed explicitly by the task-specific prompt despite the empty `lessons` array), Q. Phase R skipped (`reality_test` absent). Phase Behavioural-S skipped (not a behavioural-validation deliverable).

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/check/SKILL.md` → exists, 234 lines, sole file under `.frameworks/marketing/routes/check/`.
2. `git status --porcelain`:
   ```
    M .context/praxis/specs/marketing-framework/tasks/mf-6-3/handoffs/index.yaml
   ?? .context/praxis/specs/marketing-framework/tasks/mf-6-3/handoffs/generator-result-1.md
   ?? .context/praxis/specs/marketing-framework/tasks/mf-6-3/handoffs/process-reflection-generator.md
   ?? .frameworks/marketing/routes/check/
   ```
   Only the deliverable plus task-folder bookkeeping. No source code, no other route files, no `.context/marketing` donor-path residue.
3. `ls .context/marketing/` → `No such file or directory` (confirmed).
4. Frontmatter present between `---` delimiters: `name: check`, `description` (with trigger phrases), `argument-hint: <subject-id> [idea]`, `user-invocable: true`, `model: sonnet`. No `effort:` field — matches sibling routes `synthesise-plan` and `new-cycle`, both of which also omit `effort:`.
5. Heading spine (`rg -n '^## '`):
   ```
   11:## Philosophy and Lifecycle Role
   25:## Context Loading on Startup
   41:## Pre-init Refusal
   122:## Plan-Absent Degradation
   130:## Conversational Evaluation Flow
   142:## Three-Outcome Assessment
   152:## The Three-Element Contract
   173:## Grounds
   196:## Boundaries
   214:## What This Route Does NOT Do
   ```
   Donor spine (brand `check/SKILL.md`): Philosophy and Lifecycle Role → Context Loading on Startup → Pre-init Refusal → Conversational Evaluation Flow → The Three-Element Contract → Boundaries → What This Route Does NOT Do (with `## Evaluation` / `## Rationale` embedded inside the donor's note-template code fence, analogous to `## Grounds` here). The new file's spine is a coherent superset in the same order, with `Plan-Absent Degradation` and `Three-Outcome Assessment` inserted as marketing-native extensions the spec's degraded-mode decision requires. No finding.
6. Four refusal branches confirmed in order: `**Branch 1**` (line 45, foundation absent), `**Branch 2**` (line 67, marketing tree absent), `**Branch 3**` (line 86, subject not bootstrapped), `**Branch 4**` (line 104, no active cycle). `rg -F -c 'No check was run.'` → 5 (4 branch closings + 1 in the Pre-init Refusal intro sentence describing the convention — matches the generator handoff's own accounting). Plan-absent case confirmed NOT among the refusals — it lives in the separate `## Plan-Absent Degradation` section (line 122), explicitly labelled "not a refusal" at line 124. No finding.

## Phase P — Pattern-Parity

Canonical sources read live: brand `check/SKILL.md` (donor shape), `synthesise-plan/SKILL.md` Element 1 (Plan Schema, lines 187–191), `init/SKILL.md` File 7 (`cycle.yaml`, lines 564–599) and File 13 (`plan.md`, lines 743–795), spec.md Data Models `check/` line (145) and Requirement 8 (line ~101), `init-subject/SKILL.md` (`check/` skeleton scaffold).

**Verbatim greps (absence would be a finding) — all present:**

| Pattern | Count |
|---|---|
| `check/{date}-{slug}.md` | 6 |
| `fits the plan` | 3 |
| `fits with adjustment` | 4 |
| `outside the plan` | 6 |
| `## Channel roles` | 4 |
| `## Capacity allocation` | 2 |
| `hours-per-week` | 1 |
| `status: active` | 2 |
| `synthesise-plan` | 4 |

Exactly three outcomes defined (`fits the plan` / `fits with adjustment` / `outside the plan`), confirmed at `## Three-Outcome Assessment` (line 142) and restated in Element 1 (line 156). `## Channel roles` and `## Capacity allocation` match the live `synthesise-plan` Element 1 and `init` File 13's seven-section schema byte-for-byte (`## Objectives`, `## Strategy summary`, `## Channel roles`, `## Quarterly themes`, `## Campaign calendar`, `## Capacity allocation`, `## Review schedule` — confirmed by direct read of `init/SKILL.md` lines 762–791). `hours-per-week` matches `cycle.yaml`'s File 7 capacity block keys (`hours-per-week`, `budget-per-month`, `notes`, lines 583–585).

**Anti-pattern greps (presence would be a finding) — all zero hits:**

- `Aligned`, `Adjustable`, `Misaligned` (word-boundary `rg -n -w -F`) → 0 hits each. Confirms the generator's self-corrected rewrite (Deviations section of the generator handoff) held: Element 1 and the NOT-Do section describe the donor vocabulary indirectly ("the brand donor's three-word verdict set" / "the brand donor's original three-word verdict vocabulary") without quoting the forbidden words.
- `.context/brand` → 0 hits.
- `foundation-section` → 0 hits (the foundation only appears as an existence probe in Branch 1, never as an evaluation read surface).
- `race_stage`, `cycle_id`, `hours_per_week` (underscored variants) → 0 hits each.
- `logic-treatment` → 0 hits.

**No-gate check (two-pattern, negation-prose aware):**

The prompt's literal pattern `rg -n -F 'Wait for user to explicitly approve moving forward'` (capital `W`) returns **0 hits** — but this is a case-sensitivity artefact of the prompt's own pattern, not a deliverable defect: the SKILL consistently uses lowercase `"wait for user to explicitly approve moving forward"` inside quoted negation prose. Re-running case-insensitively (`rg -n -i -F`) surfaces the true picture: 3 hits, all in negation prose —
- line 19: `"...no phase gates anywhere in this route: no numbered phases, no \"wait for user to explicitly approve moving forward\" sentence, no state summaries..."`
- line 132: `"...no phase gates, no numbered phases, no \"wait for user to explicitly approve moving forward\" sentence anywhere in this route..."`
- line 216: `"...no numbered phase and no \"wait for user to explicitly approve moving forward\" gate to collapse or preserve."`

Acceptance condition (positive hits − negation-prose hits) = 3 − 3 = 0. Matches the generator handoff's own stated count (three occurrences, all negation prose) exactly. No actual gate sentence exists in the route. **Observation, not a finding**: the task-specific evaluator prompt's literal-case pattern under-counts due to case mismatch; future iterations of this prompt should use `-i` or match the file's actual lowercase quoting convention.

**Pin sentence**: `rg -F 'any drift is a finding'` → 1 hit, line 183: `"The note path mirrors the spec's Data Models \`check/{date}-{slug}.md\` entry and the skeleton \`init-subject\` scaffolds; any drift is a finding."` Verified against both named anchors: spec.md line 145 (`check/{date}-{slug}.md  # subject-scoped, cycle-agnostic`) and `init-subject/SKILL.md` (scaffolds an empty `check/` directory at line 124/135/148). No drift found.

## Phase Po — Portability Grep (ACTIVE, per task-specific override)

```
rg -i "wp-component-editor|section-editor-kit|tom-hopkins|sek\.|sek-|wce|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/marketing/routes/check/SKILL.md
```

Result: zero matches. No portability leak.

## Phase A — Two-Pass Acceptance Audit

**Pass 1 (handoff substantiveness).** The generator handoff's Acceptance Reasoning section is a 13-row table enumerating: frontmatter field set; heading spine (9 headings, with the `## Grounds` template-embedded heading correctly excluded from the route-section count); four refusal branches + closing-sentence count (with the intro-sentence fifth hit correctly reconciled); plan-absent degradation (both sub-cases, degrade-not-refuse framing); three marketing-native outcomes + zero-hit brand-word re-grep; capacity-arithmetic requirement; ≤10-exchange discipline; optional-note element (offered once, self-defined schema, no init template backing); note pin sentence + re-grep result; conditional commit discipline; plan-never-edited boundary; portability self-check. This is not boilerplate — every row cites specific line numbers and quotes exact matched text. All required elements from the evaluator prompt's Pass 1 checklist are covered.

**Pass 2 (independent verification).** Re-read the evaluation-flow and contract sections directly:

- Capacity arithmetic (line 138): "An outcome that carries a recurring cost but never names the arithmetic is not a grounded outcome" — structurally required, not decorative. Confirmed.
- ≤10-exchange discipline: stated at line 19 (Philosophy) and line 132 (Conversational Evaluation Flow), both "at most ten exchanges." Confirmed, matches handoff row 8.
- Optional-note element (lines 160–164): "offered once... ask once more, then close without an artefact... Never write on inferred consent." Confirmed, matches handoff row 9.
- Conditional commit discipline (lines 185–194): four numbered steps, narrow `git add` on the note path only, "No note, no commit, nothing else staged, ever." Confirmed, matches handoff row 11.
- Plan-never-edited boundary: line 202 ("Never edits `plan.md`... never through a direct edit here"), reinforced in NOT-Do at line 228 ("Does not amend, merge into, or carry any authority over `plan.md`"). Confirmed, matches handoff row 12.
- Declined-idea note-as-survival-mechanism claim: confirmed at line 148 ("The optional note artefact exists precisely so a declined idea survives to be read again at the next quarterly review or cycle rollover").
- "Fits the plan" points at editorial workflow/log route without writing to them: confirmed at line 144 (names next step) and Boundaries line 204 ("this route itself never writes a calendar piece or a log entry").
- No init check-note template: confirmed independently — `init/SKILL.md`'s 14 files (File 1 through File 14, `rg -n '^### File '`) list `framework-detail.md`, `session.md`, `category-synthesis.md`, `questions-index.yaml`, `question-detail.md`, `cycle.yaml`, `kpis.yaml`, `calendar-piece.md`, `log.md`, `review-monthly.md`, `review-quarterly.md`, `plan.md`, `preferences.yaml`, and the framework `index.yaml` — no check-note template among them. Matches handoff row 9's claim exactly.

No contradictions found between the handoff's claims and the deliverable's actual content. Requirement 8 in spec.md ("evaluates an idea against the active plan (channel roles, pillars, capacity, 'explicitly not doing' list) in a short conversation; optional note artefact, committed when produced") is satisfied clause-by-clause by the deliverable's Context Loading, Three-Outcome Assessment, and Three-Element Contract sections.

**One minor discrepancy, non-blocking**: the generator handoff's "Files changed" section states the SKILL is "235 lines"; the file on disk is 234 lines. This is a trivial off-by-one in the handoff's prose and does not affect content correctness or any structural check — recorded as an observation, not a finding.

## Phase Q — Qualitative Review

Read the full deliverable (untracked on iteration 1; used Read, not `git diff`).

- **Lightweight coherence**: the flow stays inside a short conversation. No state summaries, no coverage tracking, no re-entry probes, no mandatory note (offered once, explicitly optional). The route's own prose asserts this discipline (line 19) and the structure honours it — Context Loading is a linear sequence of load steps, not a phase-gated ceremony.
- **Grounded outcomes**: Element 1 requires every outcome to name its evidence (plan section, session artefact, or arithmetic); "An outcome that asserts a verdict without naming where in the plan or the arithmetic it comes from is not a complete outcome" (line 158). No ungrounded-verdict escape hatch found.
- **Capacity-adversary fidelity**: line 138 requires plain-number arithmetic against the envelope whenever a recurring cost is in play, and states a recurring-cost outcome without named arithmetic "is not a grounded outcome" — the requirement is load-bearing in the flow prose, not decorative.
- **Idea-respecting tone**: "Outside the plan" is explicitly framed as "a verdict about this cycle's plan, not about the idea's worth" (line 148); the note artefact is named as the declined idea's survival mechanism. No dismissive or gatekeeping language found.
- **Scope discipline**: Boundaries and NOT-Do sections both carry the read-only enumeration (`plan.md`, `cycle.yaml`, session artefacts, category syntheses, calendar pieces, log files, review files) and the flow never quietly writes beyond the single optional note artefact.
- **Degraded-mode honesty**: Plan-Absent Degradation names both sub-cases explicitly — "provisional-against-sources" marking with a pointer to `synthesise-plan`, and an honest no-verdict close naming the orchestrator when neither plan nor sessions exist. No manufactured verdict in the no-sources case.
- **Communication style**: prose-over-lists per `.frameworks/marketing/references/communication-style.md` is followed throughout the narrative sections. Numbered lists appear only in Context Loading (a genuinely discrete ordered sequence of probes) and Element 3's commit steps (a genuinely discrete ordered procedure) — both fall under the style guide's exception (a), and mirror the donor's identical use of numbered lists for the same two purposes.

No qualitative issues found.

# Verdict
verdict: pass
iteration: 1
