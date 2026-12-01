# Generator: Docs Prose Sweep and Zero-Grep Closure (sba-2-3)

You are a generator implementing the final removal pass of the SEK rename phase. Two duties: (1) execute the 3 rename-ledger rows assigned to sba-2-3 — the `[WCE]` / `[WCE Preview]` console-log prefixes and the docs-prose `WP Component Editor` product mentions — across every documentation surface; (2) run the phase's zero-grep closure: the full per-form sweep over included paths, fixing every straggler it surfaces, recording the result as an auditable sweep table, and closing the ledger.

The working directory is `/data/projects/wp-component-editor/`. All file operations use this as the base.

> **Search-tool note**: `grep` is shell-aliased in this environment — always use `rg` (or the Grep tool). Use `rg -F` for literal strings; single-quote patterns containing `{`/`}`/`[`/`]` when invoked via Bash. Make must-be-zero sweeps self-signalling: `; echo "SWEEP_DONE exit=$?"` (exit 1 = clean).

## Step 1 — Read These Files First

1. `.context/praxis/specs/sek-brand-application/rename-ledger.md` — your 3 rows (`assigned_task: sba-2-3`), the `## Sweep Record` section (the canonical sweep commands and exclusion globs you will re-run and extend), the `## Headline counts` baseline, the `## Keep-forever exclusions`, and the `## Scope boundary` section.
2. Predecessor handoffs: Glob `tasks/sba-2-1/handoffs/generator-result-*.md` and `tasks/sba-2-2/handoffs/generator-result-*.md` under the spec folder, read the highest-numbered of each (plus their evaluator results). They record which rows are already done, which rows they ADDED, their sweep residue categorisations (hits they classified as "sba-2-3's rows" are your work list), and sba-2-2's final domains/container/project names for the docs to reflect.
3. `.context/praxis/lessons/sweep-table-in-handoff.md` — the auditable sweep-table shape your handoff must carry.

## Predecessor Output

By the time you run, sba-2-1 (runtime identity) and sba-2-2 (infrastructure + fresh sites) have landed and flipped their ledger rows. Their handoffs' Coordination notes name what they deliberately left for you. The plan's file references (README line numbers etc.) predate both diffs — locate by content, not line number.

## Duty 1 — The Assigned Rows and Docs Surfaces

Per your three ledger rows and the docs surfaces the plan names:

- **Console-log prefixes**: `[WCE]` and `[WCE Preview]` → `[SEK]` / `[SEK Preview]` — the ledger rows list the locations (`src/admin/mass-migration/MassMigrationPage.tsx`, `src/preview/preview.ts`); sweep for others (`rg -F '[WCE'`). Update any Vitest assertion that names the prefix strings in the same diff.
- **Docs prose**: `README.md` (title, CLI examples now `sek`, `.sek.yml`, the preview route, the DOM contract snippet with the new mount class), `ARCHITECTURE.md`, `features-summary.md`, `docker/README.md` (new container names, domains, env vars), `tests/e2e/shared/*.md` regression notes (including `tests/e2e/shared/section-editor-warning-diagnosis.md`), and any other prose file the sweep surfaces. Rewrite prose **coherently** — the product is "Section Editor Kit" / "SEK"; sentence-level rewrites beat token substitution wherever the substitution would read as broken English. Code snippets inside docs must match the real post-rename identifiers (verify against the live tree, not memory).
- **Vocabulary boundary stands**: "Add Component", "Content Types" and the rest of the component-vocabulary strings are Phase 7's; identity strings are yours. The `'—'` em-dash rule is also Phase 7's — do not start voice work here.

## Duty 2 — Zero-Grep Closure

After Duty 1, run the full closure sweep. Build the included-path set the way the ledger's Sweep Record did (`git ls-files` filtered by the canonical exclusions) or run `rg` with the canonical globs:

```
--glob '!.context' --glob '!.frameworks' --glob '!.claude' --glob '!node_modules' --glob '!**/dist/**' --glob '!**/vendor/**' --glob '!site/web/wp/**' --glob '!site/web/app/cache/**' --glob '!site/web/app/plugins/wordpress-seo/**' --glob '!site/web/app/plugins/contact-form-7/**'
```

Per-form sweeps, each recorded: `rg -i -c 'wce'`, `rg -i -c 'wpce'`, `rg -F -c 'cf-section-editor'`, `rg -i -c 'wp-component-editor'`, plus the colon-inclusive pass `rg -oiI 'wce[:.][a-zA-Z_/-]*'` and the doubled-backslash composer forms (`rg -F 'WCE\\Tests'`, `rg -F 'WPCE\\Core\\'`). Target: **zero hits** on every form, with exactly two sanctioned exception classes:

1. **Lockfile/generated noise** per the ledger's Lockfile note — random-hash substrings in `package-lock.json` (e.g. `wcefhra`) that are not identifier references. Document each surviving hit with its classification; if a lockfile still contains a REAL legacy reference (`wce-cli`, `wp-component-editor/wpce-core`), the predecessor's regeneration was incomplete — regenerate (`npm install`) rather than classify it away.
2. **Keep-forever rows** (`cf-turnstile` would only appear if the excluded trees leaked into the sweep — it should not appear under the canonical globs).

Everything else the sweep surfaces is a straggler and **in-scope to fix now** — that is this task's designed purpose, not a deviation. A straggler belonging to a predecessor's flipped row means that row's sweep missed a consumer: fix it, note it in the sweep table with the row reference. A straggler with NO ledger row gets a new row (all eight columns, `assigned_task: sba-2-3`, live-grep verified), the fix, and a deviation record.

**Sweep table (lesson `sweep-table-in-handoff`)**: your handoff MUST embed the per-form table — columns: form/pattern, command run (verbatim, with globs), hit count, per-hit disposition (fixed / lockfile-noise / keep-forever, with file:line for every non-zero hit). This is the phase's acceptance artefact; "I checked, trust me" prose is not acceptable.

**Ledger closure**: flip your 3 rows (and any added rows) to `done`; verify every rename row in the ledger is now `done` — if a predecessor row is still `pending`, investigate and either complete its residue (with a note) or surface it as a blocker. Append the final closure sweep to the ledger's `## Sweep Record` (the exact command + exclusion list of record, per-form zero results) and add a changelog entry naming this task and the closure date.

## Boundaries

You do not run type-check/lint/test as gates — the evaluator does. You may run `npm install` if a lockfile needs a real regeneration.

You do not write progress entries or update task status in `tasks/index.yaml`. You DO update the rename ledger (row flips, Sweep Record, changelog, added rows).

You do not run git commands for staging or committing. The orchestrator owns the commit.

You do not spawn sub-agents.

**On retry attempts**: previous changes are on disk; `git status`/`git diff` first, then targeted fixes per the evaluator's findings.

## Output Format

Write your result to the handoff path the orchestrator provided, following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the docs surfaces rewritten, the prefixes renamed, the closure outcome.
2. **Files changed** — full list (this diff is small enough to enumerate).
3. **Deviations** — new ledger rows added for row-less stragglers, with evidence; none otherwise.
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim (`cross-source-schema-parity`, `sweep-table-in-handoff`) with the concrete application: for `cross-source-schema-parity`, the renamed-identifier sweep explicitly covering prose-level references (legends, glossaries, cross-reference sentences — the two canonical historical misses were doc-prose lines); for `sweep-table-in-handoff`, the table itself.
5. **The sweep table** — as specified above.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns, not what you implemented.
