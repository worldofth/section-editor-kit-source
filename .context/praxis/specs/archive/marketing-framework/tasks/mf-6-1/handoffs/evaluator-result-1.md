# Evaluator Result: mf-6-1

Iteration: 1
Deliverable: `.frameworks/marketing/routes/new-cycle/SKILL.md` (markdown-only; `validations: []`)
Evaluator template: `.context/praxis/templates/evaluator/prompt-markdown-only.md`; phases run: S, P, Po, A, Q (per task-specific `evaluator/prompt.md`).

# Mechanical Results

status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed   # see Qualitative Feedback — one Phase A finding

No mechanical validations apply (`validations: []`); no `errors` section is produced.

# Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/new-cycle/SKILL.md` — present. Confirmed the only deliverable.
2. `git status`:
   ```
   On branch main
   Changes not staged for commit:
   	modified:   .context/praxis/specs/marketing-framework/tasks/mf-6-1/handoffs/index.yaml
   Untracked files:
   	.context/praxis/specs/marketing-framework/tasks/mf-6-1/handoffs/generator-result-1.md
   	.context/praxis/specs/marketing-framework/tasks/mf-6-1/handoffs/process-reflection-generator.md
   	.frameworks/marketing/routes/new-cycle/
   ```
   Only the deliverable plus task-folder bookkeeping. No source code, no other route files, no `routes.md` edits. PASS.
3. `ls .context/marketing/` → "No such file or directory". Context tree not scaffolded. PASS.
4. Frontmatter (lines 1-7): `name: new-cycle`, `description` (five trigger phrases byte-identical to `routes.md`'s catalogue entry: "start a new cycle", "roll over the cycle", "begin next cycle", "new marketing cycle", "close this cycle and start the next"), `argument-hint: <subject-id>`, `user-invocable: true`, `model: sonnet`. All present. PASS.
5. Heading spine: `Lifecycle Role → Argument Contract → Context Loading → Pre-Flight Gates → The Horizon Exchange → Rollover and Pre-Seed → Create the Cycle Skeleton → Commit Discipline → Verification and Success Report → Boundaries → What This Route Does NOT Do`. Compared against `init-subject/SKILL.md`'s spine (`Lifecycle Role → Argument Contract → Context Loading → Pre-Flight Gates → Step — Create the Subject Skeleton → Step — Verification and Success Report → Boundaries → What This Route Does NOT Do`): same opening four sections, same closing three sections, route-specific mechanics correctly inserted between gates and the report. PASS.
6. Five gates confirmed at lines 40 (Gate 1), 62 (Gate 2), 81 (Gate 3), 96 (Gate 4), 117 (Gate 5), in the declared order (1-4 before the horizon question, 5 after). `rg -F -c 'No cycle was created.'` returns 6 — one descriptive mention in the section intro (line 38: "closes with the sentence 'No cycle was created.'") plus one verbatim closing per gate (5) = 6, reconciles to ≥ 5. Explicit no-"no active cycle"-gate statement present verbatim at line 134: "There is no 'no active cycle' gate. The absence of any prior cycle is this route's normal cycle-one path, and the absence of an active cycle when closed priors exist is the normal post-close rollover path — neither condition refuses." Confirmed correct — no such gate exists in the file. PASS (no High finding).

# Phase P — Pattern-Parity

Verbatim greps (all present):
- `- {channel or pillar}: double-down | adjust | stop — {one-line rationale}` — 1 hit in the deliverable (line 152). Cross-checked against the live producer, `review/SKILL.md` — same grammar appears twice (lines 158, 190), byte-identical (em-dash included) to the deliverable and to init File 12 line 738 (`review-quarterly.md` template). Three-way match confirmed — no drift. This closes the producer-consumer seam mf-5-review left "reasoned, not exercised."
- `seeded-from` (5), `horizon-months` (1), `hours-per-week` (1), `budget-per-month` (1) — all ≥ 1.
- `grace-days: 3` (2), `grace-days: 7` (1), `grace-days: 14` (1) — all ≥ 1, byte-identical to init File 7's cadence block.
- `{YYYY}-h1` (2), `{YYYY}-h2` (2) — both ≥ 1.
- `status: active` (8), `status: closed` (2) — both ≥ 1.
- `completed:` (2), `kpis: []` (2), `reviews/quarterly/` (5) — all ≥ 1.

Direct comparison of the deliverable's `cycle.yaml` block (lines 170-201) against init File 7 (`.frameworks/marketing/routes/init/SKILL.md` lines 568-599): every key name, comment, and the cadence defaults are byte-identical; the only differences are the two runtime-value placeholders `{6-or-12}` (vs. File 7's illustrative `6`) and `{prior-cycle-id-or-none}` (vs. File 7's illustrative `none`), which is correct and expected since the deliverable instantiates a live value rather than restating the static template. `kpis.yaml` (lines 205-214) header comment is byte-identical to init File 8 (lines 608-611); `kpis: []` correctly replaces File 8's illustrative single-entry example rather than copying it in as stub content.

Cross-checked the deliverable's gate prose (Gates 1-3) against `log/SKILL.md`'s Pre-init Refusal Branches 1-3 (lines 42-99): same structural shape (named condition, rationale sentence adapted per-route, numbered recovery path, re-invoke command, closing assertion), appropriately substituted per route. Good pattern parity.

Anti-pattern greps (all 0 hits, as expected): `seeded_from`, `double_down`, `grace_days`, `horizon_months`, `situation-input`, `Aligned`, `Adjustable`, `Misaligned`, `.context/brand`, `logic-treatment`.

No-gate check: `rg -n -F 'Wait for user to explicitly approve moving forward'` → 0 hits (not even a negation-prose quote). Positive hits (0) minus negation-prose hits (0) = 0. PASS — no gate sentence present anywhere, and the SKILL doesn't even need to quote-and-negate it (line 273 states the absence in its own prose without quoting the forbidden sentence, satisfying Requirement 11's directional contract).

Pin sentences: `rg -F -c 'any drift is a finding'` returns 1 (line count), not the literal ≥ 2 the prompt's grep form implies — because `rg -c` counts matching *lines*, and both pin sentences in this deliverable are back-to-back on a single line (156). An occurrence count (`rg -oF ... | wc -l`) confirms 2 distinct occurrences. Read in context, both are present and correctly attributed: "This schema mirrors the cycle.yaml template in `.frameworks/marketing/routes/init/SKILL.md` (File 7) and the spec's Data Models cycle.yaml row; any drift is a finding." and "This grammar mirrors `.frameworks/marketing/routes/review/SKILL.md`'s Decisions element (the producer) and init File 12; any drift is a finding." Both name their sources correctly. This is a grep-semantics artefact (line-count vs. occurrence-count), not a deliverable defect — recorded as an observation for the prompt template, not a finding against the generator.

# Phase Po — Portability Grep (ACTIVE)

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|section-editor-kit|tom-hopkins|sek\.|sek-|wce|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/marketing/routes/new-cycle/SKILL.md
```
Result: zero matches (exit code 1). PASS — no portability leak.

# Phase A — Two-Pass Acceptance Audit

**Pass 1 (handoff substantiveness).** The generator handoff's Acceptance Reasoning table (17 rows) is substantive, not boilerplate — every row cites a specific line/section and a concrete on-disk fact. It covers: frontmatter field set; heading spine; five gates + closing sentence count; zero gate sentences (negation-prose count); the derivation table (both horizons, half-selection rule, routes.md byte-agreement); seed-cycle selection rule; filled-review filter keyed on `completed:`; surface-never-synthesise discipline; no-seed-file decision (zero `situation-input` hits); `seeded-from` semantics including the `none` edge; early-close confirmation; single prior-cycle edit; skeleton inventory; cadence defaults verbatim; commit-discipline element; both parity pins with re-grep results; portability self-check.

**Finding (Phase A).** One required enumeration element from the task prompt's Pass-1 list is missing from the Acceptance Reasoning table: an explicit row confirming **the absence of a "no active cycle" gate**. The task prompt requires the reasoning to enumerate this "at least" alongside the other 17 items. The generator's table has no row for it — it is mentioned only in the handoff's "What was implemented" narrative (paragraph 2: "There is deliberately no 'no active cycle' gate...") and correctly implemented in the deliverable itself (verified in Phase S item 6, line 134), but the Acceptance Reasoning section itself — the artefact this phase audits — omits it as an enumerated, independently-verifiable row. This is a completeness gap in the reasoning table, not a defect in the deliverable: the underlying claim is true and independently confirmed on-disk.

**Pass 2 (independent verification).** Every other row's claim was independently re-verified against the deliverable and confirmed true (see Phase S/P evidence above; no contradictions found). Walked spec.md Acceptance Criterion 7 clause-by-clause:
- "derives the cycle-id from horizon + start date" — confirmed via The Horizon Exchange's table (lines 138-144) and the `{YYYY}` / `{YYYY}-h1` / `{YYYY}-h2` derivation.
- "enforces at-most-one-active-cycle" — confirmed via Gate 4 (corrupted-state refusal), Gate 5 (collision refusal), the Lifecycle Role's explicit invariant statement (line 13), and the Commit Discipline's atomic-staging rationale (line 222, "the at-most-one-active-cycle invariant holds at the commit boundary").
- "pre-seeds the situation input from the closing cycle's quarterly reviews when a prior cycle exists" — confirmed via the Rollover and Pre-Seed section (lines 148-162).

No contradictions found on Criterion 7.

# Phase Q — Qualitative Review

Read the deliverable in full (untracked on iteration 1; used Read, not `git diff`).

- **Mechanical coherence**: confirmed. After the single horizon question, the flow (Rollover and Pre-Seed → Create the Cycle Skeleton → Commit Discipline) is deterministic; no judgment creep — the route never weighs which decisions matter or proposes objectives.
- **Surface-never-synthesise**: confirmed at line 154 ("Surface, never synthesise" paragraph) — explicit prohibition on editorialising, merging, ranking, or resolving contradictions; no aggregation language anywhere in the rollover prose.
- **Scope discipline**: Boundaries and What This Route Does NOT Do (lines 243-273) enumerate all excluded responsibilities (workshops, KPI entries, capacity envelope, review creation/close, logs/calendar, `plan.md`, cadence-status computation, subject-directory creation) and the flow prose does not quietly perform any of them.
- **Producer-consumer accuracy**: confirmed — the deliverable correctly scopes its Decisions read exclusively to `reviews/quarterly/*.md` (never `reviews/monthly/`), matching `review/SKILL.md`'s statement that the `## Decisions` section "exists only on the quarterly tier" and "the monthly tier has no `## Decisions` section." `rg -i 'monthly'` against the deliverable shows monthly is referenced only for directory scaffolding and cadence config, never for a Decisions read.
- **Invariant reasoning**: the at-most-one-active-cycle invariant holds at the commit boundary (skeleton write + prior close staged as one atomic commit, line 222); Gate 4's corrupted-state resolution is explicitly left to the user, not picked by the route.
- **No-pre-seed and early-close tone**: plain and shame-free — "say so plainly: no pre-seed occurred... That is the same shame-free posture the review route's gap recovery takes; a cycle that closed without a filled quarterly review is evidence about the plan, not a fault to apologise for" (line 158).
- **Communication style**: prose-over-lists largely honoured; the bolded lead-in-sentence pattern used throughout ("**Read the filled quarterly reviews only.**", "**Surface, never synthesise.**") mirrors the established convention already used in sibling routes `log/SKILL.md` and `review/SKILL.md` — not a deviation.

No additional Phase Q findings beyond the Phase A item above.

# Qualitative Feedback

feedback:
  - issue: "Generator handoff's Acceptance Reasoning table omits an explicit enumerated row for the deliberate absence of a 'no active cycle' gate."
    why: "The task's evaluator prompt requires the Acceptance Reasoning to enumerate this item alongside the other 17 required elements ('no active cycle' gate absence is named explicitly in the Pass-1 list). The underlying claim is true and independently verified on-disk (Phase S item 6, deliverable line 134), and is mentioned in the handoff's narrative prose, but the audited artefact — the Acceptance Reasoning table itself — has no dedicated row for it, so the enumeration is incomplete per the phase's own completeness contract."
    suggestion: "Add one row to the Acceptance Reasoning table, e.g. 'No \"no active cycle\" gate | Pre-Flight Gates section, line 134 | Explicit prose confirms this is the normal cycle-one and post-close rollover path; no sixth gate exists.' No change to the deliverable itself is required — this is a handoff-completeness fix only."
    files: ["/data/projects/wp-component-editor/.context/praxis/specs/marketing-framework/tasks/mf-6-1/handoffs/generator-result-1.md"]

# Verdict

verdict: iterate
iteration: 1

The deliverable itself (`new-cycle/SKILL.md`) passed every structural, pattern-parity, portability, and qualitative check with no findings against its content. The sole finding is a Phase A completeness gap in the generator's Acceptance Reasoning table (missing enumerated row for the "no active cycle" gate absence) — per the evaluator template's rule ("If Phase A surfaces findings, set verdict to iterate"), this is reported as an iterate rather than waived. The fix is a one-row addition to the next handoff's Acceptance Reasoning table; no change to the SKILL file is expected.
