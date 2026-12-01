# Evaluator: pds-1-3 — Bundled fonts replace the Google Fonts CDN

You are an evaluator. You run the PHP gate, prove in a real browser that the self-hosted fonts actually load and no CDN request is made, and review the change, all in one assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/php-evaluator.md`. Follow its Docker preflight, `--testdox` named-test verification, browser patterns (snapshot `-i` then `@ref`, re-snapshot after DOM changes, scoped `#wpbody-content` snapshots, `--ignore-https-errors` at launch for a dual-site session), error capture, and "What You Do NOT Do" sections. Override: the php-evaluator template's baseline-pass exception does NOT apply. Per lesson `test-failures-never-out-of-scope` (weight 5), a failed check is never pass-eligible. Type-check, lint and build are `not-applicable` (no `.ts`/`.tsx` change).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Use `rg` or the Grep tool; `grep` is aliased.

Read the generator handoff (latest `handoffs/generator-result-*.md`) first. The `validations` are `[php-test, browser]`.

## Phase 1: Mechanical check

Run the Docker preflight (`make up SITE=free`, `make up SITE=premium`, `make isAccessible`), then:

```bash
cd /data/projects/wp-component-editor/ && make test > /tmp/pds-1-3-make-test.log 2>&1; echo "exit=$?"
```

Both suite summaries must be green. Then confirm the new source-assertion tests ran by name, one `--testdox` invocation per file (a multi-path invocation silently drops later files):

```bash
docker exec sek_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && vendor/bin/phpunit --testdox tests/AdminChromeEnqueueTest.php"
docker exec -e WP_TESTS_LOAD_SEK_PRO=1 sek_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && vendor/bin/phpunit --bootstrap tests/bootstrap.php --testdox ../section-editor-kit-pro/tests/AssetLoaderTest.php"
```

Confirm with `make ps` that the container names are current before using them.

Also run the static sweep and require exactly `sweep-done`:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'fonts.googleapis' site/web/app/plugins/section-editor-kit site/web/app/plugins/section-editor-kit-pro -g '!vendor' -g '!tests'; rg -F 'fonts.gstatic' site/web/app/plugins/section-editor-kit site/web/app/plugins/section-editor-kit-pro -g '!vendor' -g '!tests'; echo "sweep-done"
```

## Phase 2: Browser verification

Create `handoffs/screenshots/` inside the task folder and use absolute paths: `agent-browser screenshot --full <absolute-path>`, with `--full` before the path. Launch with `--ignore-https-errors`, since this session spans two origins. Log in per `commands.json` `browser-testing.wp-login-flow` with each site's credentials. Quote every admin URL that has a query string.

Do NOT use `getComputedStyle` as the proof. It reports the declared font stack whether or not the font loaded, so it cannot tell a working face from a silent fallback. On each page, after load, evaluate this in the page:

```js
(async () => { await document.fonts.ready;
  const res = performance.getEntriesByType('resource').map(e => e.name);
  return {
    loadedFaces: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight),
    localFontRequests: res.filter(n => n.includes('/assets/fonts/')),
    cdnRequests: res.filter(n => /fonts\.(googleapis|gstatic)\.com/.test(n)),
    fontsLink: !!document.querySelector('link#sek-fonts-css'),
  }; })()
```

The matrix:

| # | Site / page | Expect |
|---|---|---|
| 1 | Free: `'https://free.sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-config'` | `fontsLink` true; `cdnRequests` empty; `localFontRequests` include `fonts.css` and at least the Bitter woff2; `loadedFaces` includes `Bitter` and `Manrope` |
| 2 | Free: the post editor on a SEK-enabled page (`wordpress.free.new-page-url`, or an existing page with the editor) | same as 1 for `Manrope` (editor body text) |
| 3 | Premium: `'https://sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-pro-section-usage'` (a pro-owned screen, where only pro's enqueue fires) | `fontsLink` true; `cdnRequests` empty; local requests point at the free plugin's `assets/fonts/` |
| 4 | Free: `'https://free.sek.dev.tom-hopkins.com/wp/wp-admin/edit.php'` (negative) | `fontsLink` false; no `/assets/fonts/` request |

Paste each evaluation result verbatim and take one screenshot per row. Also `curl -sk -o /dev/null -w '%{http_code}'` the `fonts.css` URL and one woff2 URL from row 1, and expect `200` for both.

## Phase 3: Qualitative review

Run `git status` and `git diff`; Read each changed file. Assess:

- **Family-name match.** The `font-family` names in `assets/fonts/fonts.css` are exactly `Manrope`, `Bitter`, `Roboto Mono`, matching `src/styles/tokens.generated.css`. A `* Variable` family name is a High finding, even if the browser rows happened to pass on a cached font.
- **Weight coverage.** Each `@font-face` declares a weight range covering Manrope 400/600/700, Bitter 500/600, Roboto Mono 400. `font-display: swap` is present, and `src` uses relative `url()` + `format('woff2')`.
- **Provenance and licence.** The header records each package and exact version. Each woff2's size matches the published package file (run `npm pack` in `/tmp` and compare sizes or hashes for at least one file). The licence file(s) shipped match what each package actually declares; a presumed-OFL Roboto Mono that the package does not license that way is a High finding.
- **Enqueue.** Both plugins keep handle `sek-fonts`, use `SEK_PLUGIN_URL . 'assets/fonts/fonts.css'` and `SEK_VERSION`, and have rewritten docblocks (no stale "Google Fonts" / "no version" text). Screen-gating logic is untouched.
- **Tests.** The existing positive/negative tests and the `setUp()` dequeue are preserved in both suites (lesson `negative-enqueue-assertion-discipline`). The new tests assert the registered `src` (local, not googleapis) and the file's existence. Each new `src` test calls `wp_deregister_style('sek-fonts')` before triggering its own plugin's enqueue. Without that, the pro test can pass on the free plugin's earlier registration, which is a High finding because it vacates the pro assertion. No Fontsource package was added to any `package.json`.
- **Baseline rows.** Enumerate the rows in `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` dispositioned `fix:pds-1-3` and confirm the handoff's baseline table resolves each with evidence.

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`: php-test, the `--testdox` confirmations, the sweep, the four browser rows (verbatim evaluation output plus screenshot paths), the curl codes, qualitative findings, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
