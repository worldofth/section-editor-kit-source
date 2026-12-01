# Evaluator Result: psl-2-6

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  check-prefix: passed
  check-pot: passed
  check-schema: passed
  marketing-test: passed
  overall: passed
verdict: pass
iteration: 1
```

## Phase 1: mechanical checks

| Command | Exit |
|---|---|
| `npm run check:prefix` (whole domain) | 0 (psl-2-2..psl-2-6: 0 hits each; `clean: 0 hits (1029 files scanned, 31 binary skipped)`) |
| `npm run check:prefix -- --slice psl-2-2` / `2-3` / `2-4` / `2-5` / `2-6` | 0 / 0 / 0 / 0 / 0 |
| Docker preflight (`docker ps`) | 8 `sek_*` containers up (premium and free php_fpm, php_cli, mysql, nginx), names unchanged |
| `make check-pot` | 0 (both `.pot` "up to date") |
| `npm run check:schema` | 0 ("Schemas are up to date.") |
| `cd marketing-site && npm run test` | 0 (6 files, 144 tests) |

## Phase Sw: sweep verification

Token file: 175 literal `old` forms, built from `mapping.yaml` (197 rows). The 22 regex rows were run separately with `rg -P`. `fn-sek` cannot compile under PCRE2 (variable-length lookbehind), the same limit the generator hit. The checker's own matcher covers `fn-sek`, and the whole-domain run exiting 0 is the proof.

- **Sw1/Sw2.** The two non-diagram inventory files have zero token hits. Sweeping the diagrams tree and `commands.json` gives exactly four literal hits, all frontmatter `reason:` history lines: `first-run-install-flow.md:11`, `release-pipeline.md:23`, `initial-load-sequence.md:18`, `live-update-cycle.md:20`. The regex rows add `commands.json:143` (the Docker `sek_<site>_<service>` container convention, allowlisted). Every hit is a listed confounder, so there is no High finding.
- **Sw3.** The per-file counts are consistent with the generator's span table. The diff is 18 insertions and 18 deletions across the four diagrams, and the word-diff shows identifier swaps only.
- **Sw4.** The `commands.json` key sets are identical to `HEAD` (143 keys each, compared recursively), and the file parses as JSON. Container names are unchanged, as the `docker ps` output above shows.
- **Sw5.**
  - `git diff --name-only` is limited to `commands.json`, the four diagrams, `operations/release-wporg-svn.md` and `kitchen-sink.spec.ts`. It also lists the task's own `handoffs/index.yaml` (pipeline bookkeeping). `git -C marketing-site diff --name-only` shows only the ZIP. Nothing is touched under `lessons/`, `research/`, `templates/`, `.frameworks/` or `docs-site/`.
  - The template and framework residue re-run matches the handoff line for line: 7, 3, 3, 1, 1, 1, 1, 1, 1, 1.
  - The pre-brand diagram residue matches the handoff (32, 14, 16, 4, 10), and none of those five diagrams is in `git diff`.

## Phase 2: generated artefacts

- **`.pot`.** The `git diff` over both files is empty. `make check-pot` regenerates them in the check and reports them up to date. No msgid changed.
- **Schemas.** `check:schema` passed and no schema file changed.
- **Kit ZIP.**
  - `git -C marketing-site status --porcelain` shows ` M public/downloads/starterkit-kit.zip`.
  - The entry count is 167, which matches the generator's.
  - Extracting the archive gives 1,201,349 bytes, which matches the generator's figure. The token sweep over the extracted text gives 0 hits.
  - Renamed helpers are present: `starterkit_classic_image` x10, `starterkit_classic_static_map` x4, `sekeditor_text` x172.
  - `git status --porcelain -- site/web/app/themes/` is empty.

## Phase 3: qualitative review

- **Diagrams.** The word-diff shows only identifier swaps inside node labels, edge labels and prose. Node ids, edges and fences are untouched. The history entries are unchanged, including psl-2-5's "`/sek-preview` is now `/sekeditor-preview`" reasons.
- **`commands.json` prose.** Every new identifier is one the generator searched in the live code, with hit counts. The one exception is `wp/v2/sekeditorp_global`, which is by design (the row's note says the path never existed). I did not re-run those code searches.
- **No historic record rewritten.** Specs, lessons and research are untouched.

## Feedback (non-blocking, Low)

```yaml
feedback:
  - issue: "commands.json line 173 still contains `slug/SEKEditor\\\\/sek_` after the rename. The bare `sek_` is the old function prefix inside a debug-log attribution filter."
    why: "The checker passes, but a reader filtering debug-log lines on `sek_` would miss the new `sekeditor_` function prefix."
    suggestion: "Consider changing this to `sekeditor_` in a later pass, or confirm that the `sek_` here is intentionally the old-prefix form."
    files: [".context/praxis/config/commands.json"]
```

## Verdict

`pass`, iteration 1.
