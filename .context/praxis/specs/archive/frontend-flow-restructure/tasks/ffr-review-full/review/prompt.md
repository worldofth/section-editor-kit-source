# Review — ffr-review-full: Full-Spec Review of `frontend-flow-restructure`

You are conducting the holistic full-spec review of the `frontend-flow-restructure` spec before closure. This prompt adapts `.context/praxis/templates/review/full-spec-review.md` — read that template in full and follow its methodology, its Context Loading Procedure, its nine holistic analysis dimensions, its standard analysis dimensions, its severity scheme, and especially its **three-section spine** and Output Format scaffold. This prompt adds only the spec-specific focus areas and four replayable appendices; it does not restate the base methodology.

Spec path: `.context/praxis/specs/frontend-flow-restructure/`. Spec name: `frontend-flow-restructure`. Working directory: `/data/projects/wp-component-editor/`.

## What this spec did (orientation, not a substitute for reading the artefacts)

Nine implemented phases restructured the frontend framework's render-and-explore pipeline. The pipeline became three stages — `content-hierarchy` → `wireframe` → `design`, non-enforced and bidirectional. The render primitive migrated from a plain-Vite static-HTML playground to an **Astro** build-then-serve project, constrained to the static plain-`class` / `<slot>` subset, so pages reference sections reference elements through swappable, re-pointable slots. **Altitude** (`pages/` / `sections/` / `elements/`) became a first-class folder dimension. The pin schema migrated from a flat four-file directory to a **graph node** with two new keys (`child-references`, `render-link`) held byte-symmetric across six parity sources. Both governing specs (`frontend-framework`, `frontend-quality-floor-and-budgets`) were reopened from `implemented` and reconciled. The Blade port is out of scope by design.

Phase-by-phase: Phase 1 stood up Astro and reworked the gate scripts (`generate-playground-nav.mjs`, `design-floor.mjs`, `design-motion.mjs`) and their Vitest specs, closed at a GO human-decision gate. Phase 2 authored and live-validated the composition/altitude model. Phase 3 migrated the pin schema across all six sources. Phase 4 authored the `content-hierarchy` route. Phase 5 rewrote `wireframe` as a rendered grayscale-variant route. Phase 6 reworked `design`. Phase 7 reworked `init`. Phase 8 made `library` graph-aware and touched up `sitemap`. Phase 9 updated both flow diagrams, reconciled both governing specs, and wrote the Closure Disposition.

This is a documentation/route/diagram-authoring spec at the surface, but Phase 1 touched **real build tooling** (Astro install, three `.mjs` gate scripts, their `.test.ts` specs). Do not treat the whole spec as markdown-only — the mechanical gate at HEAD is load-bearing (Appendix A).

## Output format — the three-section spine is non-negotiable

Produce the report per full-spec-review.md's Output Format: the pre-spine headers (`## Executive Summary`, `## Changes Overview`, `## What's Good`), then `## Section 1: Code Findings` (severity-categorised C/H/M/L, with the End-to-End Data Flow / Cross-Phase Consistency / Completeness / Component Boundary / Previous Review Integration / Spec Fidelity / Process Observations subsections the template prescribes), `## Section 2: Lesson Recommendations` (with `### Prescribed vs Applied Analysis` and `### Suggested Actions`), `## Section 3: Template Catalogue Recommendations` (with `### Task Design Assessment`, `### Manifest Summary`, `### Cross-Phase Template Usage`, `### Customisation Frequency`, `### Composition Diagram Accuracy`, `### Specific Recommendations`), then the four spec-specific appendices, then `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`. Do not collapse or reorder the spine; the appendices come AFTER Section 3 and BEFORE the Recommendation.

Save the report to `.context/praxis/specs/frontend-flow-restructure/reviews/full-spec-review.md`. This is a separate file from the nine phase reviews and must not overwrite them.

## Spec-specific focus areas (layer onto the holistic dimensions, do not replace them)

Bring these to the template's nine dimensions as you trace the spec end-to-end:

- **End-to-end data flow is the graph pin.** The spec's primary data object is the pin as a graph node. Trace it across phases: the composition/altitude model (Phase 2) → the two new schema keys `child-references` + `render-link` (Phase 3) → the routes that write pins into altitude-keyed `design/` folders (Phases 5/6) → the routes that read them (`library`, Phase 8) → the diagrams that depict them (Phase 9). Verify the `render-link` two-tree binding and the `child-references` triple `{ altitude, id, variant }` are described identically at every touchpoint, and that the altitude vocabulary (`page`/`section`/`element`, with `layout` retired) reads consistently in the folder names, the `meta.yaml` `altitude` scalar, and the `pin-id` scheme.
- **Cross-phase consistency of the altitude write-path.** Phases 4, 5, and 6 each created their altitude write directories "ad hoc, pre-Phase-7" until `init` (Phase 7) scaffolded them. Verify that the interim ad-hoc approach and the Phase-7 scaffold agree on the final shape (`pages/`/`sections/`/`elements/`, elements design-only), and that no route was left pointing at a retired `wireframes/`-flat or `library/`-flat location after Phase 7/8/9 reconciled them.
- **Completeness against the eight Acceptance Criteria.** spec.md's Closure Disposition walks all eight criteria with a closing phase/task cited per criterion, and claims all six AVL rows (A1–A6) Confirmed. Do not take the walk on trust — spot-verify each criterion against the shipped artefact it cites (Appendix B/C/D give you the mechanical re-checks for the load-bearing ones). Flag any criterion whose cited evidence does not actually substantiate it.
- **Previous-review integration.** Read all nine phase reviews. For any finding marked "address later", "non-blocking", or deferred to a later phase / to closure, verify it was actually addressed. The ffr-9-review review-fix (session-028) authored `generator/diagram-authoring.md` and reconciled a frontend-framework hedge — confirm those landed. Confirm the `[ffr-8-2]` routes.md coordination note is flipped `(closed: ffr-9-2)` and that no other `COORDINATION-NOTE (open)` survives across the spec's progress/tasks trees (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/frontend-flow-restructure/progress .context/praxis/specs/frontend-flow-restructure/tasks`).
- **Spec fidelity — the reopen trajectory.** This spec reopened two closed specs and voided the quality-floor spec's own no-reopen promise. Per `spec-trajectory-decisions-in-spec-durable-records` (weight 3), confirm that trajectory decision is recorded in the durable spec record (the Closure Disposition), not only in handoffs, and that the quality-floor spec's Problem Statement records the original premise as superseded history rather than asserting it as current truth.
- **Process observations across nine phases.** Aggregate the `process-reflection-*.md` files across all tasks. The recurring friction shapes to watch for: the Astro build-then-serve model forcing live-verification of served-root / hashed-asset / determinism surfaces (Phase 1), the pre-Phase-7 ad-hoc altitude directory creation recurring across Phases 4/5/6, and the frontmatter-override pattern recurring across the route rewrites (Phases 5/6/7). Note whether these were friction the prompts could have pre-empted, or expected consequences of a substrate migration.

## Appendix A — Full-Gate Run at HEAD

This spec reworked real build tooling in Phase 1, so the mechanical suite is a genuine regression backstop, not a docs-only formality. Run each command from `.context/praxis/config/commands.json` at HEAD and record PASS/FAIL with the exit code. Capture the exit code off the command directly via a logfile, never off a `| tail` pipe:

```
cd /data/projects/wp-component-editor/ && npm run type-check > /tmp/ffrfull-typecheck.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run lint > /tmp/ffrfull-lint.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run test -- > /tmp/ffrfull-test.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run build > /tmp/ffrfull-build.log 2>&1; echo "exit=$?"
```

Then Read each logfile. A non-zero exit is a finding (High if it traces to spec work; note it as a pre-existing baseline only if you can show via `git log`/`git blame` that the failure predates the spec's first commit — and per `test-failures-never-out-of-scope` a baseline failure is still surfaced, not silently passed). Pay particular attention to the three gate-script Vitest specs (`design-floor.test.ts`, `design-motion.test.ts`, and the nav generator's spec) — they are the direct Phase 1 deliverables and must be green. If any PHP/e2e gate is part of the standing surface and cheap to run, note whether it applies (this spec touched no PHP or Playwright source; a full PHP/e2e run is optional and its omission should be stated, not silently skipped).

Record the Changes Overview table (`git diff [first-spec-commit]~1..HEAD --name-only`) so the reviewer's file inventory is grounded in the actual diff.

## Appendix B — Six-Source Pin-Schema Parity Re-Grep

Independently — do NOT trust ffr-3-review's recorded pass — reproduce the byte-symmetric parity audit that is the spec's central data-model claim. The six parity sources are: both governing specs' Data Models sections (`.context/praxis/specs/frontend-framework/spec.md`, `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md`), both pin templates under `.frameworks/frontend/templates/`, and the `design` and `library` SKILLs under `.frameworks/frontend/routes/`.

1. **Eight-key set, canonical order.** Confirm each source carries the full key set — `page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, `budget-profile`, `child-references`, `render-link` — via a per-key `rg -Fc '<key>'` sweep across the six sources. Locate the exact anchor blocks first (Read them) so a common-prose recurrence of a word like `page` is not mistaken for a schema-key hit; assert the key definitions read consistently, not merely that the substring appears.
2. **Three-way anchor split.** Confirm the split is described consistently: the five original keys anchor to `frontend-framework`, `budget-profile` anchors to `frontend-quality-floor-and-budgets`, and `child-references` + `render-link` anchor to `frontend-flow-restructure`.
3. **Underscored-variant anti-grep.** `rg -n "child_references|render_link" .context/praxis/specs/ .frameworks/frontend/` must return zero hits (the schema uses hyphenated keys; an underscored variant is drift).
4. **Altitude vocabulary.** Confirm `layout` is retired as an altitude value and `page`/`section`/`element` reads consistently across the folder names, the `meta.yaml` `altitude` scalar, the `pin-id` `{page}-{altitude}-{nn}` scheme, and the reference triple's `altitude` sub-field.

Record each check PASS/FAIL with the command shown so the audit is replayable. Drift across the six sources is a High (or Critical, if it breaks the join key) finding.

## Appendix C — Astro Visual-Gate Determinism Verification

The spec's load-bearing runtime claim is that the visual gate survives Astro's built-serving model with determinism intact byte-for-byte (AVL A1, A3). At closure, evidence-verification is the required floor; a live re-run is a nice-to-have.

1. **Evidence coherence.** Read the AVL rows A1, A2, A3, A6 in spec.md and the determinism evidence they cite (the ffr-1-1 / ffr-2-2 / ffr-5-1 handoffs' recorded md5 values). Confirm the recorded before/after md5 transitions are internally consistent with the claim each row makes (a determinism claim needs an md5 *equality* across two captures of the same unchanged variant; a propagation/swap claim needs an md5 *inequality* across the edit). A row whose cited md5 evidence contradicts its verdict is a finding.
2. **Optional live re-capture.** If cheap to do, run `npm run design:build` then `npm run design:preview`, capture a variant twice via `agent-browser` (absolute screenshot output paths — a repo-relative path fails silently), and confirm byte-identical md5. If you run it, record the commands and hashes; if you do not, say so plainly and rely on the evidence-coherence check — do not imply a live run happened when it did not. Stop any backgrounded preview server and confirm the port is closed by probing it (curl → connection refused), not by `pgrep`.

## Appendix D — Diagrams, Closure Disposition, and the Closure Boundary

1. **Diagram parse.** Re-run mermaid-cli on both flow diagrams and record the exit status:
   ```
   cd /data/projects/wp-component-editor/ && npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/frontend-framework-flow.md -o /tmp/ffrfull-fw.svg > /tmp/ffrfull-fw.log 2>&1; echo "exit=$?"
   cd /data/projects/wp-component-editor/ && npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/frontend-quality-floor-flow.md -o /tmp/ffrfull-floor.svg > /tmp/ffrfull-floor.log 2>&1; echo "exit=$?"
   ```
   A non-zero exit or parse error is a High finding. Confirm both diagrams tell the three-stage / altitude / Astro story with zero surviving Vite / raw-Tailwind / flat-library / four-file-`index.html`-pin residue in live (non-changelog) lines.
2. **Closure Disposition present and substantive.** `rg -n "^## Closure Disposition" .context/praxis/specs/frontend-flow-restructure/spec.md` returns a hit; the section records the reopen-both-closed-specs trajectory decision, the reconciliation, a criterion-by-criterion acceptance walk citing the closing phase/task per criterion, and the AVL cross-reference. A summary-only disposition missing the reopen/reconciliation arc is a High finding.
3. **Closure boundary — spec still active.** Confirm `frontend-flow-restructure` is STILL in `.context/praxis/specs/active.yaml` and NOT yet in `.context/praxis/specs/completed.yaml`. The `active → completed` migration is `ffr-final`'s job, to run AFTER this review passes. A premature migration is a finding. (This review does not itself close the spec.)
4. **Dual-Write retroactive sweep.** For every phase in `tasks/index.yaml`'s `meta.phases` array (1–9), confirm a canonical `reviews/phase-{N}-review.md` exists:
   ```
   cd /data/projects/wp-component-editor/ && for phase in 1 2 3 4 5 6 7 8 9; do test -f ".context/praxis/specs/frontend-flow-restructure/reviews/phase-${phase}-review.md" && echo "phase-${phase}: OK" || echo "phase-${phase}: MISSING"; done
   ```
   A missing canonical review whose content survives only in a per-task `handoffs/review-result-1.md` is typically a High finding (dual-write discipline applies retroactively). All nine were present at authoring time; verify they still are.

Record each check PASS/FAIL with the command shown.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and rationale, per the base template's decision criteria. APPROVE if the spec is coherent and complete and any remaining findings are minor and deferrable; REQUEST_CHANGES if inconsistencies or gaps should be resolved before the spec leaves `active.yaml`; BLOCK only for a fundamental problem that undermines the spec's goals (e.g., the six-source parity is actually broken, or a gate fails at HEAD because of spec work). Save the report to `.context/praxis/specs/frontend-flow-restructure/reviews/full-spec-review.md`.
