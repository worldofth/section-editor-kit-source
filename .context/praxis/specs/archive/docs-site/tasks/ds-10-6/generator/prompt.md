# Generator — ds-10-6: Rename the CLI entrypoint bin.js → sek-cli.js

You are a generator performing a mechanical rename refactor. This prompt **adapts
`.context/praxis/templates/generator/refactor.md`** — read it for the rename/removal
discipline (introduce the new, update every reference, verify no old reference remains) and
the deletion-list-as-authorisation-contract shape, applied here as a rename-reference list.
The old spelling `cli/bin.js` must not remain anywhere after the rename (except where it is
legitimately unrelated — see exclusions).

Working directory: `/data/projects/wp-component-editor/`.

## The rename

`git mv cli/bin.js cli/sek-cli.js`

`git mv` is a working-tree rename, not a commit — you may run it (the orchestrator still owns
the commit; do NOT `git add`/`git commit`). The file `bin.js` contains no self-referential
`bin.js` string, so its own contents need no edit — but confirm that by reading it after the
move.

## Reference set to update (recon-verified FLOOR — re-grep independently, do not trust it)

Per `enumerate-then-reconcile-for-completeness-contracts` (weight 3), the list below is the
enumeration floor; run your own repo-wide sweep and reconcile every hit:

```bash
rg -n 'bin\.js' --glob '!node_modules' --glob '!**/dist/**' --glob '!package-lock.json'
```

Known references to update (each → `sek-cli.js`):
- `package.json:23` — the `sek` script: `"sek": "node cli/bin.js"` → `"node cli/sek-cli.js"`.
- `cli/vite.config.js:21` — the Vite lib `entry: 'bin.js'` → `entry: 'sek-cli.js'`.
- `README.md:100` — the directory-tree comment line naming `bin.js` as the entry point.
- `cli/lib/strings.js:2` and `:16` — comments naming `bin.js` (optional but in scope — update
  for consistency).
- Docs pages (10 hits): `docs-site/src/content/docs/defining-sections/cli.mdx` lines
  13, 30, 43, 47, 50, 56, 89, 101 and `docs-site/src/content/docs/reference/cli.mdx` lines
  8, 91. Every `cli/bin.js` / `node cli/bin.js` / `node /path/to/sek/cli/bin.js` in the prose
  and code samples → the `sek-cli.js` form. Keep the invocation model these pages already
  document (inline `node cli/sek-cli.js <command>` from a theme; `npm run sek -- <command>`
  for help) — you are only renaming the file, not re-framing the invocation.

## Load-bearing EXCLUSIONS — do NOT touch these

- **The built artifact name is UNCHANGED.** `cli/vite.config.js` sets
  `fileName: () => 'sek.js'` (output to the plugin's `cli/` folder). The build output stays
  `sek.js`; only the SOURCE `entry` changes from `bin.js` to `sek-cli.js`. Do not rename the
  output.
- **`package-lock.json` hits are UNRELATED** — `package-lock.json:11897` (Lighthouse
  `smokehouse-bin.js`) and `:12408` (lz-string bin) are third-party and must NOT be edited.
- **`cli/package.json` has no `bin` field** and needs no change. `cli/tests/` import from
  `../../commands` / `../../lib`, not `bin.js` — unaffected; confirm with the sweep.

## The completeness loop (refactor verification)

After the rename + reference updates, run the zero-residue sweep and confirm the ONLY
`bin.js` hits remaining are the legitimate exclusions (package-lock third-party entries),
never `cli/bin.js`:

```bash
rg -n 'cli/bin\.js|bin\.js' --glob '!node_modules' --glob '!**/dist/**' --glob '!package-lock.json'
```

Exit code 1 (zero matches) on the `cli/bin.js` form is the success signal. Record the sweep
output in your handoff. Also confirm the new path resolves: `node cli/sek-cli.js --help`
prints the usage (from the theme/repo per the pages' invocation model).

## Gates

```bash
cd /data/projects/wp-component-editor/ && cd cli && npm test
cd /data/projects/wp-component-editor/ && cd docs-site && npm run build
```

`cli-test` confirms the renamed entry still wires the commands; `docs-build` confirms the CLI
pages still build. Both must be green (`test-failures-never-out-of-scope`) — never hand a red
gate forward.

## Boundaries

- Rename `cli/bin.js` → `cli/sek-cli.js` and update only the references enumerated above (plus
  any the independent sweep surfaces). Do not change the invocation model, the built artifact
  name, or the command logic. No behaviour change.
- Do NOT run `git add` / `git commit`. Do NOT spawn sub-agents. (`git mv` for the rename is
  fine.)

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`: the `git mv`, the full reconcile of
every reference updated (with the independent sweep output), the exclusions confirmed
untouched, the zero-residue `cli/bin.js` sweep result, and the cli-test + docs-build results.
Record any reference the independent sweep surfaced beyond the floor as a deviation
(`pre_approved: true`, `budget_counted: false`). Enumerate each prescribed lesson by id and
how it fired. Then write a process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
