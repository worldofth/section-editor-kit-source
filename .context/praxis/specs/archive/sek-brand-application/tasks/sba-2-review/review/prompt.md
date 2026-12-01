# Phase 2 Review: Rename Execution (sba-2-review)

This prompt adapts `.context/praxis/templates/review/phase-review.md` for Phase 2 of the `sek-brand-application` spec. **Read that template in full first and follow it** — its three-section spine, pre-spine headers, severity scheme, sub-header enforcement, analysis dimensions, task-design/process/template-evolution methodology, and output scaffold all apply verbatim. This prompt adds only the phase-specific layer: what Phase 2 was, what to prioritise, and four phase-specific appendices that follow Section 3.

The spec directory is `.context/praxis/specs/sek-brand-application`; the spec name is `sek-brand-application`; the phase number is 2 ("Rename execution"). Save the report to `.context/praxis/specs/sek-brand-application/reviews/phase-2-review.md` (or `phase-2-re-review.md` if a previous phase-2 review report exists — check first, per the template's re-review procedure).

The working directory is `/data/projects/wp-component-editor/`. Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`. `grep` is shell-aliased — use `rg` (with `-F` for literals; single-quote patterns containing `{`/`}`/`[`/`]`; self-signal must-be-zero sweeps with `; echo "SWEEP_DONE exit=$?"`).

## What This Phase Was

Phase 2 executed the SEK rename against the Phase 1 ledger (`.context/praxis/specs/sek-brand-application/rename-ledger.md`, 122 rename rows at closure): sba-2-1 renamed the runtime identity (plugins, sek-core package, namespaces, constants, the free↔pro handshake, hooks, meta keys, REST, tables, nonces, slugs, handles, `.sek.yml`, mount class, JS globals, schema pipeline, tests in lockstep), sba-2-2 renamed the infrastructure (docker, domains, Makefile, worktree scripts, three-layer env vars, Playwright surface, mu-plugin, CLI, commands.json) and rebuilt both sites fresh, and sba-2-3 swept the docs prose and ran the zero-grep closure. The spec's Review Triggers section names this review explicitly: the phase is the highest-blast-radius work in the spec, and this is the gate before the strings/token phases build on the new identity.

This review's centre of gravity: **completeness you can prove** (the zero-grep closure re-verified independently, not read off the handoffs), **atomicity that held** (the handshake, the env-var layers, the PHP↔JS pairs — a partial rename in any of these is a latent runtime failure the suites may not exercise), and **honest gates** (every validation green for real, per `test-failures-never-out-of-scope`; the fresh installs actually fresh and actually under the new identity).

## Phase-Specific Review Priorities

Within the template's standard analysis dimensions, weight these:

- **Ledger fidelity**: the ledger was the authorisation contract. Spot-check both directions — rows marked `done` whose old form still greps somewhere included (incomplete), and renamed identifiers with no authorising row (unauthorised scope). The generators were permitted to ADD rows for discovered strata; verify each added row carries all eight columns with live-grep-verified locations and was recorded as a deviation.
- **Boundary discipline between the three tasks**: sba-2-1's pre-approved Makefile path split, the mu-plugin single-tracked-copy correction, the test-local `wceData`/`WCEDATA_*` assignment to sba-2-2 — confirm the splits landed as documented and nothing fell between the tasks.
- **Cross-source parity for renamed identifiers** (lesson `cross-source-schema-parity`, sub-discipline 4): prose-level references — legends, glossaries, cross-reference sentences in docs and diagrams — are the canonical historical miss; the code-and-data-row sweep passing does not prove them.
- **Test integrity**: renamed tests must assert what they asserted before under new names. Flag weakened or deleted assertions (`Avoid deleting or editing tests without understanding their purpose` is a spec-level rule).
- **Deviation audit-trail**: Phase 2 was budgeted 5–7 deviations; verify each recorded deviation has its task-level array entry AND the meta-counter increment (the known documentation-step miss), and that pre-approved entries (`Makefile split`) are `budget_counted: false`.

## Validation Runs

Run the full gate set per the template's Running Validation section, using `config/commands.json` (post-rename values): type-check, lint, test, build:free, build:premium, `make test` (Docker preflight: `make up SITE=free && make up SITE=premium` first), lint:config, lint:config:field-types (the one npm script whose arguments hardcode the renamed plugin directories), and `cd cli && npm test`. Record all in the Validation Results table. Do not dispatch Playwright yourself unless the sba-2-2 evaluator record is missing or dubious — its recorded dispatch is the phase's browser evidence; if you must re-dispatch, read project names from `playwright.config.ts` and use `--output test-results/sba-2-review/<project>`.

## Phase 2-Specific Analyses (appendices — after Section 3, before the Recommendation)

Render these four appendices under a single `## Phase 2-Specific Analyses` header. They operationalise the phase's acceptance criteria; they do not replace or compete with the spine.

### Appendix A — Zero-Grep Closure Re-Verification

Independently re-run the closure: the per-form sweeps (`rg -i 'wce'`, `rg -i 'wpce'`, `rg -F 'cf-section-editor'`, `rg -i 'wp-component-editor'`) with the ledger's canonical exclusion globs (Sweep Record section), PLUS the inventory-independent distinct-token enumeration that closed the Phase 1 review (lesson `enumerate-then-reconcile-for-completeness-contracts`): build the included-path file set via `git ls-files` filtered by the canonical exclusions, then `rg -oiI 'wce[a-zA-Z_-]*' $(cat included_files) | tr A-Z a-z | sort -u` (and the `wpce` variant, and the colon-inclusive `rg -oiI 'wce[:.][a-zA-Z_/-]*'` pass, and the doubled-backslash composer forms). Post-rename the expected result is an EMPTY enumeration apart from the ledger-documented lockfile random-hash noise — reconcile every surviving distinct token to a sanctioned disposition, row by row, in a table. Any unreconciled token is a High finding minimum. Record whether your counts match sba-2-3's sweep table (a mismatch is itself a finding). Also run the mirror-image collision check: `rg -i -n '\bsek\w*'` sampled across strata should now hit pervasively (sanity), and verify no accidental double-rename artefacts (`sek-sek`, `SEKSEK`, `seksek`).

### Appendix B — Ledger Closure Audit

Read the ledger end-state: every rename row `done`; the `## Sweep Record` carries the final closure entry (command + exclusions of record); changelog entries from all three tasks; added rows complete and deviation-recorded; the `## Task assignment summary` counts consistent with the final row set. Verify the two carried-forward review residuals (the inert `wce-section` blade class; the CLI/vitest temp-dir prefixes) were actually renamed by the tasks that carried them.

### Appendix C — Atomic-Group Verification

1. **Free↔pro handshake**: read the renamed pro plugin entry file line by line against `.context/praxis/lessons/wp-cross-plugin-hook-contract.md`: the 5/10/20 `plugins_loaded` hierarchy with position-naming inline comments; the deliberate duplicate `version_compare` at 10 and 20 with its comments; all six fallback-guard elements under new names; `Requires Plugins: section-editor-kit`; the custom version-header fields; the comment block reading as coherent prose. Confirm the registration action fires at 5 (free) and is consumed at 10 (pro) under the new hook name, and that the sek-core package/namespace/path-repo triangle is consistent across both composer.json files and `packages/sek-core/composer.json`.
2. **Three-layer env vars**: with the stack up, `docker exec <fpm-container> sh -c 'env | rg "^SEK_E2E"'` per site (read live container names from `make ps`; curl-fallback per the established pattern if docker exec is sandbox-blocked, noting the fallback); confirm `${VAR:-}` empty-default form in both compose files and `env[...]` lines in both pool confs; zero `WCE_E2E` keys anywhere in the three layers; `WP_TESTS_LOAD_SEK_PRO` renamed across its set with the pro suite still unconditionally run (compare `make test` counts).
3. **PHP↔JS pair spot-checks**: pick five pairs across the risk spectrum (mount class, `sek/v1` REST, the preview route + query vars, one `data-sek-*` attribute, the `sek:*` postMessage protocol) and verify both sides at HEAD name the same new identifier, with zero old-form residue on either side.

### Appendix D — Assumption Log Closure (A1 / A5)

Per-row audit-verdict table for the two Phase-2-scoped assumptions: A1 (single prefix, no collisions — validated by ledger execution + zero-grep + gates) and A5 (suites pass against fresh database). For each: does spec.md's row now carry a substantive Current Status / Validated When / Validation Method / Outcome grounded in the phase's actual evidence? A row still `Pending` after this phase's clean evidence is a Medium finding (the documentation steps own the edit; the fix is a spec.md edit, not code). A `Confirmed` row whose Validation Method is boilerplate is a finding at the same severity.

## Recommendation

Close with the template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` block. Calibration for this phase: unreconciled legacy tokens, a broken atomic group, or a red gate is REQUEST_CHANGES minimum (BLOCK if the handshake guard is structurally damaged — that is a broken-site class of defect); prose-level misses and audit-trail gaps are ordinary severity-categorised findings.
