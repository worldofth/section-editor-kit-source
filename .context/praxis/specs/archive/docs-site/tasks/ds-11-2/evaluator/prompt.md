# Evaluator — ds-11-2: Mass Migration examples in action (seeded captures + prose)

You are an evaluator for a captured-asset deliverable with a docs-build gate. This prompt
**adapts `.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md`**, its
**"Adaptation: PNG / captured-asset deliverables"** section — read that template and apply its
VERIFY-do-not-re-run discipline and two-way capture-manifest reconciliation, with the mechanical
gate bound to `docs-build`. You never modify source or project files. Write a verdict: `pass`,
`iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`. The task's `validations` is `[docs-build, browser]`.
Grep is aliased to `rp` — use the Grep tool or `rg`; single-quote patterns with `{ } [ ]`.

## Phase 1 — Mechanical gate (docs-build)

Run `docs-build` (`cd docs-site && npm run build`; `npm install` inside `docs-site` first if
absent). Gate on exit 0 and clean build (every new embed path must resolve). Mark TypeScript
tokens **not-applicable**. Per `test-failures-never-out-of-scope`, red is never a pass.

## Phase Br — Seeded captures + manifest two-way reconciliation (VERIFY, do NOT re-run)

VERIFY the generator's recorded capture evidence; do NOT re-run agent-browser (docker /
agent-browser are not assumed available here — `capture-evidence-verified-not-re-run-for-asset-gates`).
Read the handoff's evidence + states→shots mapping and confirm:

1. **Four-state completeness** — the new shot set visibly covers all four UI states: scope /
   operation picker, populated preview diff, per-row actions, apply-all. The generator's mapping
   must account for every one of the four in at least one embedded shot. A state with no shot is
   an `iterate` finding naming the missing state (the completeness contract is the named
   four-state set, not the generator's judgement about which to include).
2. **Real migration targets, not empty-state** — the evidence must show the preview was NON-EMPTY
   (real pending-change rows from the seeded scenario), and the seeding is grounded in the e2e
   spec / fixture + the ds-10-review M1 UsageIndexer fix. A preview-diff shot that is empty, or
   evidence that never demonstrates non-empty rows, is an `iterate` finding (`config-enablement`:
   the coordinate must resolve to a real runtime target).
3. **New records present + embedded + wired** — each new manifest record has
   `consumedBy: [schema-evolution/mass-migration]`, is embedded in
   `schema-evolution/mass-migration.mdx` with explanatory prose, and the existing
   `premium-mass-migration-admin` overview shot is still present (not removed). Confirm via:
   ```bash
   rg -n 'assets/screenshots/.*\.png' docs-site/src/content/docs/schema-evolution/mass-migration.mdx
   ```
4. **Non-zero size** — `ls -l` the new PNGs; none is 0 / near-zero bytes (the
   `--full-page`/repo-relative silent-write-failure guard).
5. **Two-way index clean** — every new record → present PNG at its `path`; every new record's
   `consumedBy` embeds it; every new embed is in its record's `consumedBy`; no orphan, no
   under/over-wiring. Any shot-count total in the handoff is derived from the reconcile-table
   sum, not re-counted in prose (ds-9.5-review T1).
6. **Product-tier discipline** — re-grep the new descriptions + added prose for gating
   exposition (build flag / feature-flag / licensing / "unlocks premium" / gating mechanism);
   confirm zero. Descriptions say only what the image shows and, where tier is named, "a
   premium-download feature". A leak is an `iterate` finding.
7. **Determinism + fixture isolation** — evidence records reduced-motion set first; a final
   `git status --porcelain -- site/ docker/` that is empty (on-disk fixtures reverted); AND an
   explicit DB teardown of the seeded posts/rows (the git-status check does not cover DB state,
   so a missing DB-teardown statement is a finding). The committed e2e fixtures under
   `tests/e2e/fixtures/**` must be unchanged (`git status --porcelain -- tests/e2e/fixtures/`
   empty). A cited-but-absent/zero-byte PNG, an empty preview, a missing four-state, a
   product-tier leak, or a non-empty final git status is a **High**/`iterate` finding.

Phase P / Behavioural-S are **N/A** for a PNG deliverable (state so with a one-line rationale).
If agent-browser is available you MAY spot-check one shot, but the primary job is evidence +
manifest verification.

## Verdict

`pass` only when: docs-build is green; all four UI states are covered by present non-zero shots
wired two-way into mass-migration.mdx; the preview was demonstrably non-empty (real targets);
the manifest is a clean two-way index with the overview shot retained; product-tier discipline
holds; and determinism + fixture isolation (on-disk git-clean AND DB teardown AND committed
e2e fixtures untouched) are recorded. Otherwise `iterate` (`fail` on iteration 3). Capture
output verbatim in the `errors` array per `.context/praxis/templates/handoff/evaluator-result.md`.

You do NOT re-run the capture, modify files, run git state-changing commands, or spawn
sub-agents. Write a brief process reflection to `handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
