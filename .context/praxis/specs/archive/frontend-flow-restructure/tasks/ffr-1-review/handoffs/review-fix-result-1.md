# Review Fix: Phase 1 (Astro Playground Foundation) — ffr-1-review

Settled decision: **REQUEST_CHANGES — fix all** (Astro go/no-go affirmed GO; every code finding fixed before Phase 2; both lessons approved; both template recommendations approved). Scope taken verbatim from `handoffs/human-decision-result-1.md`. No re-scoping was requested of the human.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: AVL row A1 still `Pending` after GO verdict | Medium | Fixed | `spec.md` A1 `Current Status` → `Confirmed`; `Validated When` records closure at the Phase 1 review go/no-go gate (ffr-1-review, 2026-08-17); `Outcome` cell records the GO verdict + the reviewer's independently-reproduced closure evidence (byte-identical determinism md5, live floor run, live motion determinism-escape `longestDurationMs: 1000`, all four motion surfaces). `git diff -- spec.md` confirmed a single clean, scoped one-row edit (A2–A6 untouched). |
| L1: non-canonical inline coordination marker | Low | Fixed | `scripts/generate-playground-nav.mjs:8` normalized `COORDINATION-NOTE (open, ffr-1-2):` → `COORDINATION-NOTE (open): [ffr-1-2] …`, deferred-to-Phase-7 routing text preserved. `rg 'COORDINATION-NOTE \(open\)' scripts/generate-playground-nav.mjs` now matches (2 hits — the normalized ffr-1-2 marker + the new L2 marker below). |
| L2: unstyled generated `dist/index.html` nav shell | Low | Fixed (deferral path — explicit ownership) | See "L2 disposition" below. |

## L2 disposition — which path I took and why

I took the **explicit-ownership deferral path** (the decision's sanctioned alternative), not the committed-static-stylesheet build path. Reasoning:

- The generated `dist/index.html` is served by `astro preview` from `dist/`, which is gitignored and wiped by every `astro build`. A committed stylesheet outside `dist/` is therefore not served; implementing "a committed static stylesheet the generator links" would require adding a **file-copy step to the generator** (read a committed CSS → write `dist/nav-shell.css` → link it), which changes the generator's write behaviour, needs test changes, and involves a visual/UX design decision about the minimal style.
- The nav generator is a **DRIFT-GUARD mirrored infra file** (`generate-playground-nav.mjs` is mirrored inline in `init/SKILL.md`). The review-fix prompt is explicit: *"Do not touch the init/SKILL.md DRIFT-GUARD mirrors… If a finding concerns the mirrors, route it forward as a coordination note, not an inline fix here."* Editing `renderIndexHtml` to add styling is exactly a mirror-coupled change → route forward.
- The MEMORY lesson *"review-fix lacks an eval phase — visual/UX fixes via review-fix can land assumed-correct and stay broken; prefer a standalone generator+evaluator+documentation task"* applies directly: L2 is a visual/UX fix. The review itself forward-routed L2 to Phase 7/8.

**Owner assigned: Phase 7 (ffr-7-1)** — it already re-scaffolds and re-mirrors this exact file, so folding a styled shell there avoids a redundant second mirror cycle. Phase 8 (support-routes/library) is named as the alternative owner if the styled index is reframed as a browse-surface decision. Recorded durably as a canonical, greppable `COORDINATION-NOTE (open): [ffr-7-1] …` marker in the `generate-playground-nav.mjs` header (co-located with the L1 marker, so a future source-tree `rg 'COORDINATION-NOTE \(open\)'` sweep by Phase 7 finds it). No unowned residual remains.

## Deferred Findings

None deferred silently. L2 is not "skipped" — it is fixed via explicit forward ownership (durable coordination note routed to ffr-7-1), per the decision's sanctioned path.

## Lesson Changes Applied

- **New lesson** `migration-deleted-fixture-implicit-ordering-edge` (category: process, weight: 2) — created `.context/praxis/lessons/migration-deleted-fixture-implicit-ordering-edge.md` (detail file, per `templates/lesson-detail.md`), then appended the index entry to `.context/praxis/lessons/index.yaml` and incremented `total_lessons` 72 → 73 (two-step write-then-register pattern). Content: a migration deleting a fixture a sibling's committed test reads creates an implicit ordering edge among siblings sharing a full-suite gate; preventive complement to the detective weight-5 lessons; evidence = ffr-1-1 deleted `playground/website/home/variant-a.html` → `design-motion.test.ts` red → ffr-1-2 blocked until ffr-1-4 landed despite parallel-eligible DAG; mitigation = sequence test-owning rework first / scope fixture-fix into migration / record the edge in the DAG.
- **Summary enrichment** `section-callsites-must-mirror-reconciliations-recursive-descent` (w5, no weight change) — appended a one-clause note to the `summary` field in `lessons/index.yaml`: the recurse-the-tree-don't-enumerate-the-shape discipline generalizes to any config-/structure-driven tree consumer (e.g. ffr-1-2's filesystem-tree nav scanner recursing the built `dist/` tree to arbitrary altitude depth), not only React/PHP section-instance descents. Kept to the summary per the approved scope; detail file unchanged.

## Template Catalogue Changes Applied

- **Rec 1** — Created new generator profile `.context/praxis/templates/generator/canonical-file-rework-against-predecessor.md`: a named customisation profile of `generator/general.md` codifying the recurring 4/4 cluster — empty `context[]`; annotated runtime-read list; a `## Predecessor Output` section pointing at the immediate predecessor's `generator-result` handoff; `documentation/deviation.md`; validations widened to `[type-check, lint, test]`. (Chose a sibling file over an in-`general.md` block because `general.md` is already very large and a distinct file earns a clean composition-diagram subsection + selection guidance.)
- **Rec 2** — Added a named optional step `## Bespoke runtime-integration check` to `.context/praxis/templates/evaluator/prompt.md` (between Phase 2 and Phase 3): reproduce the generator-named live command, gate on its documented success signal, confirm no side-effect residue; distinct from Phase 2's `browser`-gated flow; may apply even without `browser` in validations; carries a documented **Read-verify fallback** for when the live environment is unavailable (open the produced artefact, confirm claimed command/output/signal, state the check was Read-verified rather than executed — never a silent skip).

### Composition diagram sync

`templates/composition-diagram.md` updated (required for the new template file + the material evaluator addition):
- Added a `### `generator/canonical-file-rework-against-predecessor.md`` subsection (what-it-contains, Suited-for, Examples using the ffr-1-2/1-3/1-4 archetypes, Selection guidance contrasting general.md / config-file-edit.md / node-subprocess-wrapper.md).
- Added its one-line entry to the `## Template Reference` generator list.
- Appended an "As of the ffr-1-review update (Recommendation 2)" bullet to the `evaluator/prompt.md` subsection AND its Template Reference entry documenting the new `## Bespoke runtime-integration check` step.
- Verification: the new template file has both a subsection and a reference entry; every touched subsection points to an existing file.

## Validation

Runtime-source note: the only executable-tree change was **comment-only** (COORDINATION-NOTE lines in `generate-playground-nav.mjs`'s header; no `renderIndexHtml`/logic change). The full suite re-ran green, including `generate-playground-nav.test.ts`, so the nav gate is re-verified. No bespoke live run required (that applies to motion/floor executable changes; none here).

| Check | Command | Result |
|-------|---------|--------|
| Type-check | `npm run type-check` | PASS (exit 0) |
| Lint | `npm run lint` | PASS (exit 0) |
| Tests (full) | `npm run test` | PASS — 135 files / **2123/2123** (unchanged from the pre-change baseline) |

## Notes for downstream steps

- **git commit NOT run** — orchestrator owns committing.
- **tasks/index.yaml status NOT touched** and **no progress session registered** — the documentation step owns durable progress recording + task-status/A1-closure recording. (M1's A1 edit is landed in `spec.md` here per the decision; the documentation step records that it happened.)
- Files changed: `.context/praxis/specs/frontend-flow-restructure/spec.md`; `scripts/generate-playground-nav.mjs`; `.context/praxis/lessons/index.yaml`; `.context/praxis/lessons/migration-deleted-fixture-implicit-ordering-edge.md` (new); `.context/praxis/templates/generator/canonical-file-rework-against-predecessor.md` (new); `.context/praxis/templates/evaluator/prompt.md`; `.context/praxis/templates/composition-diagram.md`.
- **Re-review**: not recommended — remediation was mechanical (one AVL cell close, two greppable coordination markers, two metadata/lesson edits, two prompt-template additions with diagram sync); no runtime logic changed and the full suite stayed green.
