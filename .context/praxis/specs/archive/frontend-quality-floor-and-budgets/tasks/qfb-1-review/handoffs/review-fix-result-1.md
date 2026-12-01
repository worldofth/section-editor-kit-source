# Review-Fix Result — qfb-1-review (Phase 1: Compiled design-contract)

## Path: Inline Execution

All five code findings are small, contained corrections (one runtime script line-move, one
authored diagram, three documentation/wording nits) plus two metadata template edits — well
inside the inline threshold (≤5 files of code change, no test rewrites, no architectural
change). Scope was fixed by the human-decision handoff (Decision 1 = REQUEST_CHANGES "fix
all"; Decision 2 = no-op; Decision 3 = both template recommendations approved). No re-scoping
was performed.

## Findings remediated (Decision 1 — all severities)

### M1 — missing `tokens.json` mislabelled as staleness (exit 1) instead of computation failure (exit 2)
- **File**: `scripts/check-design-contract-freshness.js`
- **Fix**: Moved the `readFileSync(TOKENS_PATH)` recompute-source read from *outside* the
  try/catch to *inside* it, so an unrecoverable load failure (deleted/unreadable source) now
  falls through the existing `catch` → exit 2, rather than throwing uncaught → exit 1. Replaced
  the old placement entirely (no fallback left behind). A one-line explanatory comment records
  the exit-code intent.
- **Scope discipline**: Fixed **only** the design-contract checker, per the human decision's
  explicit instruction ("do not silently refactor the tokens checker unless required").
  `check-tokens-freshness.js` was left untouched — the M1 leak into it is the shipped precedent
  and out of this decision's scope.
- **Verified empirically**: with `tokens.json` moved aside, `node
  scripts/check-design-contract-freshness.js` → **exit 2**, "Design-contract computation
  failed." + ENOENT stack (was exit 1). Source restored byte-identical afterward. Clean-tree
  run still exits 0.

### M2 — dangling `architecture/frontend-quality-floor-flow.md` (referenced by 12 tasks, absent)
- **Resolution**: Authored the diagram at
  `.context/praxis/specs/frontend-quality-floor-and-budgets/architecture/frontend-quality-floor-flow.md`
  (chose "author" over "drop references" — the spec's Architecture Overview is a complete source
  and 12 tasks legitimately reference the spec-wide flow, so authoring makes their
  documentation-step diagram-evaluations meaningful rather than deleting 12 references).
- **Content**: a `type: flowchart` mermaid diagram (frontmatter per `templates/diagram.md`)
  capturing the full six-phase pipeline grounded verbatim in spec.md's Architecture Overview:
  brand sources → `generate:design-contract` → the dual-audience contract → freshness gate
  (exit-1/exit-2) → Phase 2 fan-out + flatten + detector floor → Phase 3 five-axis budget +
  pin `budget-profile` → Phase 4 motion manifest vs caps → Phase 5 adversarial pre-read →
  human commit → Phase 6 frontend→brand feedback. `tasks:` frontmatter lists the 12 referencing
  tasks; a Key Points section states the load-bearing invariants (spine, two exit codes,
  borrow-and-flatten, uniform floor / variable budgets, human owns the commit, brand authority).

### L1 — generator handoff prose miscount (23 → 24 rule-bearing components)
- **File**: `tasks/qfb-1-2/handoffs/generator-result-1.md` — corrected "23 rule-bearing
  components including `_global`" to "24" (matches `rules.components.length` and the 24 `###`
  headings in the rendered artefact).

### L2 — process-reflection code-fence inconsistency
- **Files**: `tasks/qfb-1-2/handoffs/process-reflection-generator.md` and
  `process-reflection-evaluator.md` — stripped the ` ```yaml ` … ` ``` ` wrapper so both are
  raw YAML, matching the majority norm (qfb-1-1's three reflections + qfb-1-2's documentation
  reflection). Both re-parse cleanly via `js-yaml`; `predecessor_reads` still surfaces (the
  `handoff-runtime-read` audit-grep discipline is preserved).

### L3 — spec.md A4 Outcome wording ("five" → "three top-level" frontmatter keys)
- **File**: `spec.md` — A4 AVL Outcome cell now reads "three top-level frontmatter keys emit
  (`colors`, `typography`, `rounded`)". Only the A4 cell's miscount was touched; the unrelated
  "five expressive axes" occurrences elsewhere in spec.md were deliberately left intact.

## Template Catalogue changes (Decision 3 — both approved, applied inline)

### Rec 1 (medium) — `evaluator/generative-artefact-pipeline-verification.md`
- **`INNER_GATE=none` parameterisation**: the `INNER_GATE` parameter description and the T2
  heading now define a named `INNER_GATE=none` contract for staleness-only pipelines (skips T2
  by contract, recorded as a parameter choice + noted in the verdict body) rather than the old
  ad-hoc "omit T2" phrasing.
- **T4 verbatim-transclusion audit**: added guidance that a many-entry (>~5) verbatim
  transclusion must be audited by a scripted source-array-vs-extracted-array presence + order
  diff (id/term **and** per-entry text, first-mismatch reported), not manual spot-checking —
  the qfb-1-2 evaluator's own recommendation.

### Rec 2 (low) — `create-tasks/SKILL.md` step 5 (diagram-path assignment)
- Added the rule that a `diagrams` array must reference **only files that already exist**; an
  unauthored diagram must be authored/stubbed at task-creation or left out — never referenced
  dangling. Explains the guaranteed-no-op failure mode M2 exhibited; "prefer an empty array
  over a nonexistent-file reference."

### `composition-diagram.md` updated in the same pass
Per the review-fix template's "update composition-diagram for any material template change":
the overlay's catalogue entry (both the detailed "What it contains" paragraph and the Template
Reference line) now reflect the `INNER_GATE=none` T2-skip contract and the T4 scripted
presence+order diff for many-entry verbatim transclusions. The `create-tasks/SKILL.md` change
is a route/skill file (not a `templates/` file) and needs no catalogue subsection.

## Decision 2 (Lessons) — no-op
Section 2 carried no lesson recommendations. `lessons/index.yaml` and detail files were not
touched. Confirmed there was nothing to apply.

## Regeneration & idempotence (schema-generation-invariant)
The committed `design-contract.md` was **not** hand-edited. M1 changed only the checker, so
regeneration is a no-op confirmation: `npm run generate:design-contract` (×2) left the artefact
byte-identical — sha256 `4ec828d1…b70050`, unchanged from the reviewer's Appendix A.1 checksum;
`git status` clean for the artefact. `npm run check:design-contract` → exit 0.

## Validation (all green)
| Gate | Result |
|------|--------|
| `npm run type-check` | exit 0 |
| `npm run lint` | exit 0 |
| `npm run test -- --run` | exit 0 — 132 files / 2080 tests passed |
| `npm run generate:design-contract` (idempotence) | byte-identical tree, checksum unchanged |
| `npm run check:design-contract` | exit 0, "design-contract.md is up to date" |
| M1 behavioural: missing `tokens.json` | exit 2 (was exit 1) |

No runtime `src/` change was made (the only script edit is the freshness checker, outside a
closure gate set), so the post-closure-audit residual-gate clause does not apply; the standard
three-gate set plus the pipeline's own generate/check gates were re-run and are green.

## Files changed
- `scripts/check-design-contract-freshness.js` (M1)
- `.context/praxis/specs/frontend-quality-floor-and-budgets/architecture/frontend-quality-floor-flow.md` (M2, new)
- `.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-1-2/handoffs/generator-result-1.md` (L1)
- `.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-1-2/handoffs/process-reflection-generator.md` (L2)
- `.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-1-2/handoffs/process-reflection-evaluator.md` (L2)
- `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` (L3)
- `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md` (Rec 1)
- `.frameworks/praxis/routes/create-tasks/SKILL.md` (Rec 2)
- `.context/praxis/templates/composition-diagram.md` (catalogue sync for Rec 1)

No `git add` / `git commit` performed — the orchestrator commits after all steps return.

## Recommendation
Remediation is non-trivial (a runtime exit-code fix + a newly authored spec-wide diagram +
two template edits). **Recommend a re-review** to confirm the M1 behavioural change, the
diagram's faithfulness to the Architecture Overview, and the template edits before Phase 1 is
marked passed. `task_status_intent → passed` on a clean re-review.
