# Evaluator: psl-2-6 — Rename slice 5: prose-only forms, diagrams, `commands.json` prose, both `.pot` files and the starter-kit ZIP

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are an evaluator for the last rename slice. You re-run the sweep greps independently, verify the regenerated artefacts and the ZIP, and review the prose, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/php-evaluator.md`, selected by the rule (the validations hold `check-pot`, a PHP gate, and no `type-check`, `lint` or `build`). Its Error Capture, Docker Preflight (needed for `make check-pot`) and verdict rules apply. Its PHP review dimensions and browser phase do not, because this task changes no PHP and no UI. The load-bearing phase is Phase Sw from `.context/praxis/templates/evaluator/sweep-verification.md` (Sw1 to Sw5), which `generator/mechanical-sweep.md` pairs with.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-2-6/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

Read first: the newest `handoffs/generator-result-<n>.md` (its "Frozen inventory", confounder resolutions and "Template and framework residue"); the task's `validations` in `.context/praxis/specs/public-source-launch/tasks/index.yaml` (`[check-prefix, check-pot, check-schema, marketing-test]`); `scripts/prefix-rename/mapping.yaml` and `allowlist.yaml`.

## Phase 1: Mechanical checks (collect-all, sequential)

Each with `echo "exit=$?"` read off the command: `npm run check:prefix` (whole domain): **exit 0**, the phase's first zero. Then each of `--slice psl-2-2` to `--slice psl-2-6` alone: exit 0. Then the Docker preflight, `make check-pot`, `npm run check:schema`, and `cd /data/projects/wp-component-editor/marketing-site && npm run test`.

## Phase Sw: Sweep verification

Build your own fixed-string token file from the `old` of every `match: literal` mapping row, and run each `match: regex` row's `pattern` separately with `rg -n -P -e`.

- **Sw1/Sw2.** For every file in the generator's frozen inventory, `rg -n -F -f <token file> <file>`. Every remaining hit is a listed confounder (a `commands.json` key name, an allowlisted family, a dated changelog entry). Then sweep the whole diagrams tree and `commands.json` (`rg -n --hidden -F -f <token file> .context/praxis/diagrams .context/praxis/config/commands.json`) and read every hit: any hit that is not a confounder is a High finding.
- **Sw3.** The new-form counts per file are consistent with the inventory's old-form counts, allowing for the line-versus-instance artefact the template describes (`rg -c` counts lines).
- **Sw4, confounders.** `commands.json` key names are unchanged (`node -e` to list the top-level and `browser-testing` / `classic-theme-testing` keys and diff them against `git show HEAD:.context/praxis/config/commands.json`; the key sets are identical). The file still parses as JSON. Docker container names are unchanged.
- **Sw5, out-of-scope completeness.** `git diff --name-only` (and `git -C marketing-site diff --name-only`) lists nothing under `.context/praxis/specs/`, `.context/praxis/lessons/`, `.context/praxis/research/`, `.context/praxis/templates/`, `.frameworks/` or `docs-site/`. The handoff's "Template and framework residue" counts match a re-run of `rg -c --hidden -F -f <token file> .context/praxis/templates .frameworks`. Its "Pre-brand diagram residue" counts match a re-run of `rg -c -i '\bwce|wceCurrentValues|wp-component-editor\.php'` over the five diagrams it names, and none of those diagrams appears in `git diff`.

## Phase 2: Generated artefacts

- **`.pot`.** `git diff -- FREE/languages/section-editor-kit.pot PRO/languages/section-editor-kit-pro.pot`: only `#:` references and translator comments changed. A changed msgid is a finding unless the generator traced it to a source line it names. `make check-pot` exits 0 (Phase 1).
- **Schemas.** `npm run check:schema` passed; if a schema changed, the handoff explains it, and `git diff` shows the generator's output, not a hand edit.
- **Kit ZIP.** `git -C marketing-site status --porcelain` lists the ZIP as modified. Then check the archive yourself:
  - `unzip -l marketing-site/public/downloads/starterkit-kit.zip`: the entry count matches the generator's.
  - `unzip -p … > <scratch>/kit.txt` and `rg -a -n -F -f <token file> <scratch>/kit.txt`: no hit, or only allowlisted hits.
  - `rg -a -c -F '<a renamed helper>' <scratch>/kit.txt`: at least 1, using the helper the generator named (lesson `git-listed-packagers-ship-only-tracked-files`: a ZIP built from stale tracked files would still carry old names).
  - `git status --porcelain -- site/web/app/themes/` is empty.

## Phase 3: Qualitative review

- Diagrams: only identifier text changed. Node ids, edges and fences are untouched, so `git diff --word-diff` shows identifier swaps only. A diagram changelog entry recording a past state is unchanged.
- `commands.json` prose: each rewritten identifier exists in the live code (`rg -n -F '<new identifier>'` over the plugins hits). A value naming a form the code does not use is a finding (lesson `cross-source-schema-parity`).
- No historic record was rewritten (plan, psl-2-6).

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`: one entry per check (command, exit, verbatim output on failure), the Sw1 to Sw5 results, the artefact checks, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
