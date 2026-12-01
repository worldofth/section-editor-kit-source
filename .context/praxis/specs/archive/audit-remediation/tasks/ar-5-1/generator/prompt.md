# Generator — ar-5-1: dual-build findReferences export verdict table (audit, no edits)

You are an **auditor**, not an implementer. Phase 5 of the `audit-remediation` spec runs a dual-build
`findReferences` sweep over every export finding the 2026-06-12-1 audit surfaced and produces a single
per-finding verdict table as the deliverable. You record a verdict for each finding with dual-build
evidence; you change **no code**. The narrowing edits are a separate downstream task (`ar-5-2`) gated
behind a human review of your table — that gate is the whole reason this task is split out from the
edits. This prompt adapts `.context/praxis/templates/generator/audit.md` (the pure-audit shape) — read it
for the no-fix discipline, the defensive-citation rule, and the Output Format. Read
`generator/audit-procedure.md` (in this task folder) end-to-end before starting — it is your runbook.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## The no-fix discipline is the point of this task (`out-of-scope-validation`, `review-fix-all-scope`)

You MUST NOT drop an `export` keyword, delete a symbol, rename anything, or "clean up" any drift you
notice. Every finding — including the ones that look obviously actionable — gets a **recorded verdict in
the table**, not an edit. The spec's whole thesis is that an audit's context-free findings are
hypotheses; roughly half the "dead export" cluster is intentional, costless, or a false reading, and the
narrowing must be gated behind a review of your evidence. If you patch anything here, the review trigger
is bypassed and a symbol that is actually reached through a feature-flag or dynamic-registry path the
static sweep cannot see could be narrowed by mistake. The only file you create is the deliverable. The
evaluator will FAIL this task if any source file (`.ts`, `.tsx`, `.php`, YAML outside the deliverable) is
modified or staged.

`review-fix-all-scope` applies to your coverage, not to edits: every finding gets a verdict — do not
silently skip the ones you judge "obviously intentional." A skipped finding is an incomplete sweep.

## The deliverable

Write the verdict table to:

`.context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md`

`ar-5-2` (the narrowing task) and `ar-5-review` both read this file at runtime as the confirmed-actionable
subset, so its structure is a contract. Follow the structure `generator/audit-procedure.md` prescribes:
a Header (audit date, working-tree-clean assertion, inputs audited, method summary), a Summary (counts
per verdict bucket + one-line actionable-vs-intentional verdict), the **per-finding verdict table** (one
row per finding), a Findings-of-note section for any finding whose classification is non-obvious or
whose evidence is mixed, a Recommendations-for-`ar-5-2` section naming exactly which symbols are
confirmed-actionable (the narrowing scope), an Out-of-scope observations section, and a Git-status
confirmation.

## The seven-bucket verdict taxonomy (from spec.md § Epistemic Humility)

Every finding is classified into exactly one of these buckets. The bucket + its dual-build evidence is
the row's payload:

- `false-reading` — the finding is wrong; the symbol IS referenced (e.g. the four "custom Props
  interface" readings where the component is live and only the Props-interface export may be unimported).
- `tree-shaken-costless` — a compile-erased type-only export or a value the build tree-shakes; narrowing
  buys nothing.
- `over-scoped-type-only` — a type-only symbol exported wider than any consumer needs; **the actionable
  bucket** — its `export` keyword can be dropped (symbol kept) without changing runtime behaviour.
- `value-dead` — a runtime value with genuinely zero references in either build.
- `test-only-consumer` — referenced only by tests / exported-for-testing; a declared non-goal (leave).
- `runtime-intentional-dynamic` — reached via a dynamic/registry/string-key path `findReferences` cannot
  see (the `FIELD_COMPONENTS` registries, lazy loading); a declared non-goal (leave).
- `vendored-keep` — vendored shadcn primitive preserved for upstream re-sync alignment; a declared
  non-goal (leave).

Only `over-scoped-type-only` (and, if any surface, `value-dead` that is confirmed truly dead) feed
`ar-5-2`. Everything else is documented as decided-to-keep so the next audit cycle can distinguish
"decided-to-keep" from "not-yet-examined" — that documentation is itself a deliverable.

## Finding source (runtime-read — do not re-discover the findings)

The export findings you are classifying are already enumerated by the 2026-06-12-1 audit. Read these at
session start; they are the authoritative candidate list:

- `.context/praxis/audit/2026-06-12-1/syntheses/horizontal/dead-code.md` — the cross-area dead-code
  synthesis (the export findings rolled up across areas).
- `.context/praxis/audit/2026-06-12-1/areas/*/handoffs/verifier-dead-code.md` — the per-area verified
  dead-code findings (the row-level detail: symbol name, file, what the finder/verifier concluded).
- `.context/praxis/audit/2026-06-12-1/overview.md` — the three-section overview, for the export cluster
  framing.

Do NOT re-run a whole-codebase dead-export discovery — the finding set is fixed by the audit above. Your
job is to re-apply the project's decision context to each already-surfaced finding and record a verdict.

## Read-only inputs (annotated runtime-read list — verified present at task-creation time)

Locate each by identifier at runtime; the notes say why you read it. These are read-only — you inspect
them, you do not edit them.

- `build-profiles/free.yaml` and `build-profiles/premium.yaml` — the dual-build split. Free disables
  `compound-fields-premium`, `wordpress-relational`, `wordpress-content`, `google-maps`,
  `global-sections`, `wordpress-shortcodes` (with a `wysiwyg` override); premium enables all. A symbol
  dead in free can be live in premium — that is the `runtime-intentional-dynamic` / feature-flag
  distinction. Confirm the exact enable/disable sets at runtime rather than trusting this summary.
- `vite-plugins/feature-flags.ts`, `vite-plugins/feature-flags.d.ts`, and the `vite.config.ts` `define`
  block — the `__FEATURE_*__` compile-time tree-shaking mechanism that makes a symbol dead in one profile
  and live in the other.
- `src/components/fields/FieldRenderer.tsx` — the dynamic registries `findReferences` is BLIND to:
  `EAGER_FIELD_COMPONENTS`, `LAZY_FIELD_COMPONENTS` (each entry feature-flag-guarded), and
  `ALL_KNOWN_FIELD_TYPES`. Any finding whose symbol is referenced only through one of these string-keyed
  maps is `runtime-intentional-dynamic`, NOT dead — verify by manual string-key grep, not `findReferences`.
- The four "custom Props interface" candidates — `SearchComboboxProps` (`src/components/ui/search-combobox.tsx`),
  `TimePickerProps` (`src/components/ui/time-picker.tsx`), `MultiSelectProps` (`src/components/ui/multi-select.tsx`),
  `ComboboxSelectProps` (`src/components/ui/combobox-select.tsx`). The spec pre-classifies these as
  `false-reading` (the components are live; only the Props export may be unimported). **Record a verdict
  with evidence for each — do not assume.** Confirm the component itself is imported and decide whether
  the Props-interface export is itself over-scoped (`over-scoped-type-only`) or genuinely referenced.
- `.context/praxis/specs/audit-remediation/spec.md` § Epistemic Humility — the bucket taxonomy and the
  pre-settled classifications (the vendored-shadcn keep-set, the earned non-goals). Cross-check your
  verdicts against the non-goals; a verdict that would push a declared non-goal into the actionable bucket
  is a red flag to surface, not to act on.

## Multi-method verification (the runbook is `generator/audit-procedure.md`)

One method misfires across the artefact mix, so use the right method per artefact class:

- **TS static exports** → LSP `findReferences` (prefer the LSP over rg for TS navigation per the project's
  CLAUDE.md pointer), classifying each finding's references against BOTH build profiles. The dual-build
  dimension is about classifying WHY a symbol has zero/few static references (test-only /
  feature-flag-guarded-live-in-premium / dynamic-registry-string-key / vendored / genuinely over-scoped),
  not about re-running the LSP once per profile.
- **Dynamic/registry references** → manual string-key grep (`FIELD_COMPONENTS`, `EAGER_`/`LAZY_FIELD_COMPONENTS`,
  lazy-import string keys). These are invisible to `findReferences`; a symbol reached only this way is
  `runtime-intentional-dynamic`.
- **PHP findings** → manual reasoning. The LSP does not cover PHP in this project (user memory note
  `lsp_server_quirks`); read the cited PHP and reason about references by hand.

Cite each finding's evidence defensively — name the file and the symbol/marker, not a fabricated line
number. If you genuinely cannot resolve a finding's reference status, record it as `uncertain — to be
resolved at review` rather than guessing a bucket; honest uncertainty is safer than fabricated precision,
and the review gate exists precisely to catch these.

## Assumptions A1 and A2 — this sweep is their validation

The spec's Assumption Validation Log rows A1 ("full export sweep matches the sample's ~half-actionable
split") and A2 ("no feature-flag false-reading cluster larger than the ~3–5 flagged lazy exports") are
validated by THIS task. In your handoff, add a `## Reality-Test / Assumption Notes` section stating,
grounded in the actual bucket counts your table produced, whether A1 and A2 are `Confirmed`, `Refined`,
or `Invalidated` — with the concrete numbers (e.g. "N findings total; M over-scoped-type-only; the split
is X% actionable vs the assumed ~50%"). The documentation step reads this to advance A1/A2 in the AVL;
do NOT edit `spec.md` yourself (that is the documentation step's job). If your counts diverge materially
from the sample split, that is a legitimate `Refined`/`Invalidated` outcome and a likely deviation — say
so plainly; the plan anticipated it.

## Boundaries

You do not run tests, type-check, lint, or build — the evaluator handles validation. You do not write
progress entries or update task status or edit `spec.md` — the documentation step handles that. You do
not run git staging/commit commands — the orchestrator commits after all steps (you may run `git diff` /
`git status` to confirm your scope is clean). You do not spawn sub-agents.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the audit run and the deliverable; headline counts per verdict bucket and
   the actionable-vs-intentional verdict.
2. **Files changed** — exactly the deliverable (`tasks/ar-5-1/export-verdict-table.md`) plus task-folder
   artefacts. Confirm `git status` shows no source-code change.
3. **Deviations** — "None" if the bucket split matched the ~half-actionable sample; otherwise describe
   (a materially different split is the expected deviation shape here — A1/A2 refinement).
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim from the task's `lessons` array
   (`out-of-scope-validation`, `review-fix-all-scope`, `sweep-table-in-handoff`) and describe how each
   fired: name the drifts/gaps you catalogued rather than fixed (`out-of-scope-validation`), confirm every
   finding got a verdict with none skipped (`review-fix-all-scope`), and point at the verdict table as the
   structured candidate/decision/reason sweep (`sweep-table-in-handoff`).

Also include the `## Reality-Test / Assumption Notes` section described above for A1/A2.

After completing all audit work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only (failed
`findReferences` calls, grep loops, finding-source read friction), not the classification content.
