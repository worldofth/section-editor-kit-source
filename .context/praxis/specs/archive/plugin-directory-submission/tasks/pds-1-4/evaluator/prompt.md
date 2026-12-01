# Evaluator: pds-1-4 — PHP compliance sweep

You are an evaluator. You run the PHP and `.pot` gates, independently re-run Plugin Check, audit the sweep table against the frozen baseline, and review each security-relevant edit, all in one assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/php-evaluator.md`. Follow its Docker preflight, error capture, git-diff discipline and "What You Do NOT Do" sections, and use its PHP/WordPress Review Dimensions (sanitisation, escaping, nonces, capability, database access) as the core of Phase 3. Override: the template's baseline-pass exception does NOT apply. Per lesson `test-failures-never-out-of-scope` (weight 5), a failed check is never pass-eligible. Type-check, lint, build and browser are `not-applicable`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Use `rg` or the Grep tool; `grep` is aliased. `FREE/` = `site/web/app/plugins/section-editor-kit/`.

Read the generator handoff (latest `handoffs/generator-result-*.md`) and `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` first. The `validations` are `[php-test, check-pot]`.

## Phase 1: Mechanical checks (collect-all)

After the Docker preflight (`make up SITE=free`, `make up SITE=premium`, `make isAccessible`):

```bash
cd /data/projects/wp-component-editor/ && make test > /tmp/pds-1-4-test.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && make check-pot > /tmp/pds-1-4-pot.log 2>&1; echo "exit=$?"
```

Both suites must be green and `check-pot` must exit 0.

The guards shift source line references, so the generator was required to regenerate the `.pot` with `make make-pot`. Confirm the free `.pot` diff changes only `#:` reference lines:

```bash
cd /data/projects/wp-component-editor/ && git diff -U0 -- site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | rg -P '^[+-](?![+-]{2} )(?!#: )'; echo "pot-sweep-done"
```

This must print only `pot-sweep-done`. A changed `msgid`/`msgstr` line is a finding unless the handoff explains it. The pro `.pot` should be unchanged unless a bootstrap-global rename touched pro files.

## Phase 2: Bespoke checks (always run)

1. **Guard completeness**: `rg --files-without-match "defined\('ABSPATH'\)" site/web/app/plugins/section-editor-kit/includes packages/sek-core/src -g '*.php'; echo "sweep-done"` prints only `sweep-done`. (Do not use `rg -L`; it means follow-symlinks.) Spot-check placement in three files, including one sek-core file: the guard comes after `namespace`, and `declare(strict_types=1)` is still the first statement.
2. **error_log gone**: `rg -n 'error_log' site/web/app/plugins/section-editor-kit/includes site/web/app/plugins/section-editor-kit/section-editor-kit.php packages/sek-core/src; echo "sweep-done"` prints only `sweep-done`.
3. **Plugin Check re-run**: run every command line from `pcp-baseline.md` verbatim. Record the per-pass after counts and the `plugin_repo` error count, and compare them with the generator's claimed after-table. For each baseline row dispositioned `fix:pds-1-4` or `annotate:pds-1-4`, confirm it is absent from the fresh output or present only as a suppressed/annotated line. Any surviving pds-1-4 row is a finding. The exception is a row the sweep table marks `escalated`: that is acceptable only if the baseline dispositioned it `escalate:human`, or if it is a theme-facing function rename the generator correctly declined, and in either case the handoff's Deviations section records it. An `escalated` row with neither condition is a finding. A surviving row marked `skip` is acceptable only if the baseline lists it as type WARNING and the Reason names that type and why the code is acceptable; a `skip` on an ERROR row is a finding. Any new finding absent from the baseline must appear in the sweep table.
4. **Sweep-table completeness**: the handoff's table uses the header `| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |` verbatim and has a row for every baseline ID dispositioned to pds-1-2, pds-1-3, pds-1-4 or `escalate:human`. Enumerate those IDs from the baseline yourself and diff the sets. A missing ID is a finding.
5. **Annotation hygiene**: `rg -n 'phpcs:(ignore|disable)' site/web/app/plugins/section-editor-kit/includes site/web/app/plugins/section-editor-kit/section-editor-kit.php packages/sek-core/src`. Every hit is a line-scoped `phpcs:ignore` naming a sniff code that matches the baseline row's reported code, followed by ` -- <reason>` that states why the line is safe. There is no `phpcs:disable`.

## Phase 3: Qualitative review

Run `git status` and `git diff`; Read each changed file around each hunk. Assess:

- **Sanitisation is right for the shape**: `wp_unslash` before every sanitiser; `sanitize_key`/`sanitize_text_field`/`absint` chosen by the value's shape; nonces sanitised before `wp_verify_nonce`. **No double decode**: a remaining `urldecode()` on a `$_GET` value must be justified by a builder that double-encodes; read the builders (`urlencode($section['path'])` and its siblings in `AdminPages.php`) and judge the generator's decision.
- **Escaping at the point of output**: new `esc_html`/`esc_attr`/`esc_url` calls sit at the echo site; nothing was double-escaped; `Strings::get` itself was not changed to return escaped text.
- **Annotations are honest**: for each annotated raw JSON body read (`PostMeta`, `ConfigFormHandler`), confirm that the downstream sanitiser or validator the reason cites actually exists and runs on that value. An annotation whose reason is false is High.
- **`wp_json_encode` swaps**: the flags are preserved, and each call site handles a `false` return sensibly (or cannot receive one).
- **`wp_trigger_error`** in `emitCollisionWarning()`: correct signature (`__METHOD__` or the function name, then the message); the method stays `protected`; the test override in `AdminPagesTest` still works.
- **ArrayRegistry**: the `isDebug()` throw and the `return $key` sentinel are preserved; the docblock no longer says "logged".
- **Bootstrap globals**: if renamed, every reader across both plugins, the themes and the mu-plugins is updated (re-run the sweep), and the baseline showed a `plugin_repo` ERROR justifying it. If not renamed, the sweep table records the reported severity. A theme-facing function rename (or a wrapper alias or suppression standing in for one) is out of bounds and High if present. The correct shape is an `escalated` row, and the rest of the sweep still completes.
- **Scope containment**: no edits to readme/header metadata, `SEK_DOCS_BASE_URL`, `dist/`, fonts or the upsell; `pcp-baseline.md` unmodified (`git diff -- .context/praxis/specs/plugin-directory-submission/pcp-baseline.md` is empty).

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`: the two mechanical checks, the five bespoke checks with verbatim evidence (including your own before/after counts), qualitative findings with `file:line`, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
