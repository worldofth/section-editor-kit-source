# Evaluator — ds-9.5-1: CLI packaging + invocation docs

You are an evaluator. You run the mechanical gate, verify the config edit, and review
the two rewritten docs pages for truthfulness and residue. You never modify source or
project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command
with `cd /data/projects/wp-component-editor/ &&`.

Read the task's `validations` array from `tasks/index.yaml` — it is `[docs-build]`.
Read commands from `.context/praxis/config/commands.json`; do not hardcode command
strings.

## Phase 1 — Mechanical gate (Isolated Sub-Package Profile)

The deliverable lives in the isolated `docs-site/` Astro sub-package plus a one-line
edit to the repo-root `package.json`. Apply the **Isolated Sub-Package Phase Profile**:

- Run only the `docs-build` token: `cd docs-site && npm run build` (run
  `npm install` inside `docs-site` first if `node_modules` is absent). Gate on exit 0
  and a clean build with the expected page count.
- Mark the root `type-check` / `lint` / `test` / `build` tokens **not-applicable**
  with the one-line reason "root suite does not cover the isolated docs-site package;
  the package.json edit is a single script-key addition with no type/lint surface."

If the build fails, capture the output verbatim, set verdict `iterate` (or `fail` on
iteration 3), and skip the remaining phases per the standard collect-then-stop rule.
Per `test-failures-never-out-of-scope`, a red build is never a pass.

## Phase 2 — Config-edit verification

1. Confirm the `sek` script landed in the root `package.json` `scripts` block:
   ```bash
   rg -n '"sek"' package.json
   ```
   Expect a `"sek": "node cli/bin.js"`-shaped entry (the exact command must match
   what `cli/bin.js` actually needs — Read `cli/bin.js` to confirm the entrypoint
   path).
2. Smoke-test the script actually runs:
   ```bash
   npm run sek -- --help
   ```
   Expect the CLI usage text (the `add-section` / `add-type` / `edit-type` command
   list) on stdout, exit 0. Also confirm the inline form the docs document works:
   `node cli/bin.js --help`.
3. Confirm NO global-binary install was introduced: `cli/package.json` must still be
   `private` with no `bin` field added.

Any of these failing is an `iterate` finding.

## Phase 3 — Truthfulness + residue review

Read both rewritten pages (`docs-site/src/content/docs/defining-sections/cli.mdx`,
`docs-site/src/content/docs/reference/cli.mdx`).

Residue anti-grep — each MUST return zero matches (presence is a finding):

```bash
rg -n 'build:cli|test:cli' docs-site/src/content/docs/defining-sections/cli.mdx docs-site/src/content/docs/reference/cli.mdx; echo "SWEEP_DONE exit=$?"
rg -Fn 'plugins/section-editor-kit/cli/sek.js' docs-site/src/content/docs/defining-sections/cli.mdx docs-site/src/content/docs/reference/cli.mdx; echo "SWEEP_DONE exit=$?"
```

Then read each page and confirm:
- The invocation is shown as `npm run sek -- <command>` and/or inline
  `node cli/bin.js <command>` consistently — no remaining `$ sek …` or bare
  `sek <command>` global-binary shell prompts presented as the way to run the tool.
  (A prose mention of the CLI as "the `sek` CLI" by name is fine; a shell command
  line that invokes a bare `sek` binary is the residue to catch.)
- The "Build and test the CLI" block is gone from both pages and not replaced with an
  equivalent build instruction.
- The theme-resolution behaviour is documented and matches `cli/lib/config.js`
  (`resolveConfig` upward-search from the current working directory for `.sek.yml`;
  paths resolved relative to the config's directory). Read `cli/lib/config.js` and
  confirm the page's description is accurate, not merely plausible.
- The three documented commands, their flags/arguments, scaffolded YAML shapes, the
  classic-theme `templatePath` caveat, and the schema-validation-before-write
  behaviour still match `cli/bin.js` + `cli/commands/`. Spot-check at least the
  command set and one command's flags against source.
- Accurate content was preserved, not culled — the pages still document all three
  commands with worked examples and the reference tables.

## Verdict

`pass` only when: docs-build is green, the `sek` script exists and runs `--help`, no
`bin`/PATH install was added, both residue sweeps are zero, and the pages'
invocation + theme-resolution prose is verified accurate against live `cli/` source.
Otherwise `iterate` (or `fail` on iteration 3). Capture all command output verbatim
in the `errors` array per `.context/praxis/templates/handoff/evaluator-result.md`.

You do NOT modify files, run git state-changing commands, or spawn sub-agents. After
completing your assessment, write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
