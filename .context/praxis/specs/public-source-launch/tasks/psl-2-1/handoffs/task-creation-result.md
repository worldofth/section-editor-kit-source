# Task Creation Result: psl-2-1

## Task overview

psl-2-1 opens Phase 2 (Prefix rename). It writes the contract the five rename slices and the completeness gate read: `scripts/prefix-rename/mapping.yaml` (every old form, its new form, class and owning slice), `allowlist.yaml` (every out-of-scope family with a reason), `reconciliation.md` (every distinct form in the domain with exactly one disposition), and `npm run check:prefix`, a data-driven sweep with `--slice`, `--include-docs` and `--root`. It renames nothing. Its baseline count is what each slice drives to zero.

## Template catalogue patterns referenced

The generator adapts `generator/node-build-script.md` for its checker shape (paired-gate conventions, `git ls-files` enumeration, args-array subprocesses), combined with the conventions `scripts/check-free-source.mjs` set in psl-1-6: 0/1/2 exit codes, `--root`, tokens assembled from parts in tests, and a self-scan. The evaluator adapts `evaluator/prompt.md` and borrows Sw1 and Sw5 from `evaluator/sweep-verification.md`, re-aimed at auditing a mapping rather than a finished sweep. Documentation uses `documentation/standard.md` on haiku.

## Validations rationale

`[type-check, lint, test, check-prefix]`. The new test file is type-checked (`tsconfig.node.json` includes `scripts/*.test.ts`) and linted (`eslint.config.js` covers `**/*.{ts,tsx}`). Both were added at task creation with the maker's approval. `check-prefix` is created by this task as `npm run check:prefix --`, so slices can append `--slice`. The full sweep exits 1 here by design.

## Prompt design choices

The load-bearing finding at authoring was that the plan's enumeration command anchors on `\b`, which cannot match `sek` after `_`. Run over the domain, it missed 321 `_sek_data` occurrences, plus `admin_post_sek_*`, `toplevel_page_sek-*` and `__sekPreviewCleanup`. The prompt prescribes a boundary-free, case-insensitive enumeration and a checker test that proves an underscore-prefixed form is caught.

Three design rules were fixed at authoring so the slices agree. A slice renames every occurrence of its rows, prose included, so `--slice` reaching zero means the class is gone. Overlapping old forms resolve to the longest row. `--slice` is repeatable, so each slice re-proves the earlier ones. The `[SEK]` log prefix is allowlisted as brand text (maker decision). JavaScript tooling names that spell `SEK_` (`SEK_CORE_ARTIFACT_SRC` and others) must be dispositioned explicitly, because the spec's sweep lists `SEK_`.

## Concerns and risks

The reconciliation is large (about 994 distinct strings, many of them paths and noise), so the generator may be tempted to dispose of whole families by pattern. The evaluator's independent enumeration diff and its spot-check of named groups are the guard. Hyphen forms are shared with the allowlisted CSS namespace, so handle and slug rows must be exact literals. The slice ownership rule moves readme mentions of code identifiers from psl-2-6 into the owning slices. That departs from the plan's wording but follows its principle that every slice renames its class in every consumer.

## Template catalogue observations

The completeness contract (enumerate, reconcile, land the dispositions in a committed file, gate on the committed data) is now the third instance of the shape in this project, after the sek-brand-application ledger and `check:free-source`. The phase review may weigh whether `node-build-script.md` should carry a "data-driven sweep gate" subsection.

## Revisions after review

Round 1 (`task-creation-review-1.md`, full: 12 H, 12 M, 12 L across the phase; the maker said fix all) changed this task in seven ways:
- **Namespace declarations.** The backslash-free root declarations get regex rows and a test (H1).
- **Wording and examples.** The builder wording is corrected (H8), and the absent allowlist families take `example: none` (H9).
- **Mapping schema.** Out-of-scope forms that contain a sweep token get an allowlist rule (M1). `old` is always literal, with a separate `pattern` for regex rows (M2). Slice ids are derived from the mapping (M3). No `new` may contain an old form, asserted by a test (M4).
- **Domain.** The trees outside the plan's list (`plans/`, `cli/`, `vite-plugins/`, `playground/`, `site/config/`) are enumerated and decided (M8).
- **Mapping header.** It now states there is no `status` field and no Sweep Record (M10).
- **Checker tests.** Unread-class probes were added (M11).
- **Smaller fixes.** The commit type is `chore` (L2), and docs-site hits print with their prefix (L11). The evaluator gained matching checks, and `psl-2-6` rows stay out of theme files.

Round 2 (`task-creation-review-2.md`, delta: 4 H, 2 M, 3 L across the phase) changed two things here:
- The checker must export `DOMAIN_ROOTS` and `EXCLUDED_PATHS`, named in `notes.check-prefix`, because every later evaluator reads its sweep roots from them (R2-M1).
- The independent sweeps exclude `scripts/prefix-rename/` through a git pathspec (R2-M2).
