# Evaluator — ds-10-6: Rename the CLI entrypoint bin.js → sek-cli.js

You are an evaluator for a mechanical rename refactor. This prompt **adapts
`.context/praxis/templates/evaluator/prompt.md`** — read it for the working-directory
discipline, error capture (verbatim), verdict rules, and its **Phase R —
Refactor-Completeness Verification** (this task used a rename discipline). You never modify
source or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`. The task's `validations` is `[cli-test, docs-build]`.
Grep is aliased to `rp` — use the Grep tool or `rg`; single-quote patterns with `{ } [ ]`;
use `rg -F` for literal dots if needed.

## Phase 1 — Mechanical gates

Run both, capturing output verbatim:

```bash
cd /data/projects/wp-component-editor/ && cd cli && npm test
cd /data/projects/wp-component-editor/ && cd docs-site && npm run build
```

`cli-test` must pass (the renamed entry still wires `add-section` / `add-type` / `edit-type`);
`docs-build` must exit 0 (the CLI pages still build). Mark type-check/lint/build (root)
**not-applicable**. Per `test-failures-never-out-of-scope`, a red gate is never a pass.

## Phase R — Refactor-completeness (rename residue sweep)

The rename is complete only when no `cli/bin.js` reference remains. Run:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'cli/bin\.js|bin\.js' --glob '!node_modules' --glob '!**/dist/**' --glob '!package-lock.json'
```

Confirm:
- Zero `cli/bin.js` hits anywhere.
- The file was moved: `cli/sek-cli.js` exists and `cli/bin.js` does not.
- Each enumerated reference now reads `sek-cli.js`: `package.json` `sek` script
  (`node cli/sek-cli.js`), `cli/vite.config.js` `entry: 'sek-cli.js'`, `README.md:100`, the
  two CLI doc pages (`defining-sections/cli.mdx`, `reference/cli.mdx`).
- **Exclusions untouched**: `cli/vite.config.js` still has `fileName: () => 'sek.js'` (the
  built artifact name is UNCHANGED); `package-lock.json`'s `smokehouse-bin.js` / lz-string
  hits are still present and were NOT edited (`git diff --stat` shows no package-lock change);
  `cli/package.json` unchanged. A change to the output name or package-lock is an `iterate`
  finding (over-reach).

Any surviving `cli/bin.js` reference is an incomplete refactor (`iterate`). Optionally confirm
`node cli/sek-cli.js --help` resolves.

## Phase Q — Qualitative

Run `git status` / `git diff`. Confirm the change is purely a rename + reference updates: no
command-logic change, no invocation-model rewrite in the CLI pages (the `npm run sek -- ` /
inline-`node` model is preserved), no behaviour change. A diff that also rewrote prose beyond
the `bin.js` → `sek-cli.js` token, or changed command behaviour, is out of scope — an
`iterate` finding.

## Verdict

`pass` only when: cli-test and docs-build are green, zero `cli/bin.js` residue, the file was
moved and every reference updated to `sek-cli.js`, the built artifact name `sek.js` and
package-lock are untouched, and the diff is a pure rename. Otherwise `iterate` (`fail` on
iteration 3). Capture output verbatim in the `errors` array per
`.context/praxis/templates/handoff/evaluator-result.md`.

You do NOT modify files, run git state-changing commands, or spawn sub-agents. Write a brief
process reflection to `handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
