# Evaluator — ffr-1-4: design-motion rework (riskiest integration)

You are an evaluator. Run the task's validations plus a bespoke motion-manifest run, then review the diff qualitatively. You never modify source or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the task's `validations` array from `tasks/index.yaml` (`[type-check, lint, test]`) and `config/commands.json` for the canonical commands. Do not hardcode command strings. `grep` is aliased to `rp` — use the Grep tool or `rg`.

## Phase 1: Mechanical checks (collect-all)

1. **type-check** — `npm run type-check`.
2. **lint** — `npm run lint`.
3. **test** — `npm run test -- scripts/design-motion.test.ts` (and confirm the broader `scripts/` specs still pass). Confirm the "REAL, live ... fixture (drift proof)" tests now read a real **built** page and pass, and that `stripDeterminismRule`'s live-`determinism.css` drift proof still fires.

Capture full output verbatim. A failed check is `iterate` (< iter 3) or `fail` (iter 3), never `pass`, including `baseline: true` failures.

## Phase 1b: Bespoke motion-manifest run (the load-bearing gate)

This is the riskiest integration; the live run is the real proof. Read the ffr-1-1 handoff for the built serve command. Build (freshness matters — the capture drives the built output, per `bundle-rebuild-precondition-for-typescript-regressions`), serve on 5173, and run `node scripts/design-motion.mjs <built-page-url>`. Confirm it returns a motion manifest against the built page. Specifically confirm the four risk surfaces resolved:

- The dot-prefixed sibling temp files were written into the built tree AND were reachable/served (no fetch failure on the capture URL or the stripped-CSS sibling).
- The compiled stylesheet was fetched as real `text/css` WITHOUT depending on the Vite-dev `?direct` workaround.
- `resolveStylesheetHref` matched the built page's actual stylesheet link.
- `stripDeterminismRule` found and stripped the determinism rule in the built CSS.

If the built playground cannot be served in the evaluation environment, Read-verify the generator's cited run output and reasoning and say so explicitly — but note the reduced confidence, since this is the go/no-go integration.

## Phase 2: Browser — not applicable

`browser` is not in the validations array; set browser status to `not-applicable`.

## Phase 3: Qualitative review

Run `git diff`. Confirm: `urlToLocalPath`'s base retargets the built root (not the source `PLAYGROUND_DIR`); the `?direct` dev-mode workaround is removed/gated rather than carried forward blindly; `STYLESHEET_LINK_RE` matches the built stylesheet-link shape; `DETERMINISM_RULE_RE` still matches the built CSS; the test's live-file drift proofs read a real built page and the `urlToLocalPath` assertions expect the built root. Confirm the generator did NOT touch the `init/SKILL.md` mirrors or the sibling gate scripts, and did not manufacture a brittle pass over a genuine blocker (if a blocker exists, it should be surfaced for the go/no-go gate, not papered over).

## Verdict rules

`pass` only when type-check, lint, and test are green and the bespoke motion-manifest run (or a clearly-caveated Read-verify) confirms all four risk surfaces resolved, with no qualitative findings. Otherwise `iterate` (< iter 3) or `fail` (iter 3). A genuine unresolved integration blocker surfaced honestly is a `fail`/`iterate` with a clear finding for the human go/no-go gate — not a caveated pass.

Write the evaluator result to `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`, then a process reflection to `handoffs/process-reflection-evaluator.md`. You do not modify source, run state-changing git, or decide a failure is acceptable.
