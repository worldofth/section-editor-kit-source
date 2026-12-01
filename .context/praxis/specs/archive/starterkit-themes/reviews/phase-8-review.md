# Code Review: starterkit-themes - Phase 8: Live starter-kit deployment + showcase

## Summary

Phase 8 is the live-deployment capstone of the `starterkit-themes` spec, delivered across three
tasks:

- **skt-8-1** — renamed both themes (`fieldwork` → `starterkit`, `fieldwork-classic` →
  `starterkit-classic`) across product code, the Sage `composer.json`, PHP/Blade text-domain
  calls, the demo importer's constants + fixture, the importer's PHPUnit tests, `site/.gitignore`,
  and `package.json`'s `lint:config` script. Committed (a309c5e4). Pure identifier rename; no
  behaviour change.
- **skt-8-2** — stood up the no-build classic kit (`starterkit-classic`) on the FREE site
  (`free.sek.dev.tom-hopkins.com`), seeded via the demo importer, verified live. Committed
  (92d6d833); the site was LEFT RUNNING.
- **skt-8-3** — built + stood up the flagship Sage kit (`starterkit`) on the PREMIUM site
  (`sek.dev.tom-hopkins.com`), seeded, verified STYLED. Committed (dab9a842); the site was LEFT
  RUNNING.

This phase deliberately INVERTS the fixture-isolation discipline of Phases 5–7: the two standing
deployments ARE the deliverable, so no teardown was run. That inversion is correct here per the
task prompts, not a finding. Both deployments were independently confirmed still live at review
time (free: 32-min uptime; premium: 18-min uptime, both surviving the reviewer's `make test` run).

Phase 8 is NOT one of the spec's named Review Triggers ("after Phase 3", "after Phase 6", "3+
tasks deviate", "full-spec review at close", "user request"); it is treated here as a routine
phase-boundary review. Two trigger observations for the record: (1) the **"3+ tasks deviate"**
trigger independently applies in the numerical sense — all three Phase 8 tasks recorded deviations
(skt-8-1: 6, skt-8-2: 2, skt-8-3: 5) — but every one is `pre_approved: true, budget_counted:
false` (pre-approved design/infra or anticipated runtime discovery), so the deviation-budget signal
is 0 and the trigger is not substantively met; (2) the next AND FINAL spec-designated trigger is
the full-spec review (`skt-review-full`, Phase 999). Residue carried forward to that review is
enumerated in the Recommendation.

## Changes Overview

Only skt-8-1 produced a committed source/config diff (a309c5e4). skt-8-2 and skt-8-3 produced
NO committed source changes — their `.env` repoints and the premium Sage `public/build/`/`vendor/`/
`node_modules/` outputs are all local + gitignored; only their handoffs/progress/index files are
committed.

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/themes/{fieldwork→starterkit}/**` (git mv + content edits) | dir rename + headers/domains/prose | PASS |
| `site/web/app/themes/{fieldwork-classic→starterkit-classic}/**` (git mv + content edits) | dir rename + headers/domains/functions/handles | PASS |
| `.../fixtures/{fieldwork→starterkit}-showcase.json` (git mv) | filename + internal `source` slug echo | PASS |
| `.../includes/DemoImporter.php` | `SHOWCASE_PAGE_SLUG`/`FIXTURE_PATH` → `starterkit-showcase`; `SHOWCASE_PAGE_TITLE='Fieldwork'` kept (Class 1) | PASS |
| `.../tests/DemoImporterTest.php`, `DemoImporterClassicThemeTest.php` | theme-dir literals + slug assertions repointed | PASS |
| `site/.gitignore`, root `package.json` | negation lines + `lint:config` glob repointed | PASS |
| `docker/{free,premium}-site/.env` | `DB_NAME` → `*_showcase` (gitignored, not committed) | PASS (deployment-only) |

## Validation Results

Independently re-run by the reviewer against the running containers (`make test` uses `docker
compose exec` against the `wordpress_test` DB — no down/up, no disturbance to the standing showcase
sites; confirmed both sites' 4+4 containers still `Up` afterward).

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TS surface changed in this phase |
| Lint | N/A | No lint surface changed |
| Tests (`make test`, both suites) | PASS | Free: 544 tests / 1771 assertions / 1 skipped (pre-existing, unrelated). Premium: 257 tests / 1342 assertions / 0 failures. exit 0. Matches skt-8-1 evaluator counts exactly. |
| `lint:config` (rename-residue gate) | PASS | exit 0 — repointed `starterkit-classic/blocks` glob resolves; all block/post-type YAML lint clean |
| Build | N/A | No plugin bundle changed; premium Sage build verified live in Appendix C |

## What's Good

- **Rename discipline was exhaustive and auditable.** skt-8-1 ran an inventory-INDEPENDENT
  distinct-token sweep (`rg -oi 'fieldwork[a-z-]*' $(git ls-files) …`) as the exit criterion and
  reconciled every surviving occurrence row-by-row to a single disposition — the catalogue was the
  floor, not the ceiling. The sweep surfaced theme-self-referential identifiers a translation-domain
  sweep alone would have missed (npm package names, the Vite `base:` build-output path, a PHP
  version constant, `wp_enqueue_*` asset handles, three global-namespace PHP functions), each
  grep-confirmed unreferenced elsewhere before renaming.
- **Cross-source mutual consistency holds end-to-end** — theme dirs, both `style.css` Theme
  Name/Text Domain pairs, `composer.json` name (`sek/starterkit`), `SHOWCASE_PAGE_SLUG`/
  `FIXTURE_PATH`, the fixture filename + its internal `source` echo, and the importer tests all
  agree; both PHPUnit suites green is the cross-runner proof, not just a static grep.
- **`handoff-runtime-read` chained cleanly across two predecessors** — skt-8-3 read BOTH skt-8-1
  (landed slugs) and skt-8-2 (proven runbook) and re-confirmed against live source rather than
  trusting prose; the premium runbook mirrored a proven sequence rather than re-deriving it.
- **Documented Docker gotchas were correctly anticipated** — `wp db query` TLS failure (used
  `$wpdb` via `wp eval-file`), `wp-eval-bootstrap-globals` (re-instantiated `DemoImporter` with the
  bootstrap's constructor args), and credential non-echo all avoided cycle burn.
- **A4 static-map no-key parity holds live on BOTH engines** — reviewer curl confirms zero
  `maps.googleapis`/`google.maps` in either showcase page's HTML, corroborating the evaluators'
  network-log audits.

---

## Section 1: Code Findings

No Critical or High findings. Two Low findings, both informational / carry-forward.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — Two `style.css` files committed just below git's default 50% rename-similarity threshold;
default `git log --follow` on `starterkit-classic/style.css` does not chain to pre-rename history.**
`git mv` WAS genuinely used (skt-8-1 evaluator's pre-commit check saw R100 for every staged path),
but git recomputes similarity at commit time against the FINAL content, and the same-commit content
edits (Theme Name + Text Domain + description) to these tiny header-only files drop them below
threshold: `site/web/app/themes/starterkit-classic/style.css` commits as `D`+`A` (R049 at -M20%)
and `site/web/app/themes/starterkit/style.css` as `R060`. Consequence: a future reader running a
plain `git log --follow site/web/app/themes/starterkit-classic/style.css` sees the chain STOP at
the rename commit. History is fully **recoverable** — the old blob is intact and `git log --follow
-M20%` chains all the way back through skt-6-1 → skt-5-1 — so this is an audit-trail-accuracy nuance,
not a history-loss defect. The generator/evaluator "R100 for every renamed path / history preserved"
claim is true pre-commit but slightly overstated for the committed result. Disposition: informational;
carry the `-M20%`/`-C` recovery note to the full-spec review's git-history audit. (See Appendix B.)

**L2 — The live "screenshot-ready" showcase pages render literal raw-shortcode text.** Because the
fixture intentionally uses unregistered shortcode tags to demonstrate the `do_shortcode()`
raw-string fallback branch, the CTA section renders the literal string
`[sek_newsletter_signup source="starterkit-showcase"]…[/sek_newsletter_signup]` and the showreel
renders a literal `https://vimeo.com/000000000`. This is documented, intentional engine behaviour
(both generator and evaluator investigated and confirmed it on both sites) and correct as a
demonstration of the fallback. But the two sites are explicitly framed as "screenshot-ready" /
"marketing and stakeholder review" deliverables, and raw `[tag]…[/tag]` text visible in a
marketing capture is a cosmetic blemish. Disposition: expected behaviour, not a bug; flag for the
full-spec review / marketing-capture step to decide whether to register a form/oembed provider or
adjust the fixture before capture. No code change required in this phase.

### Process Observations

#### Common Friction Points

- **agent-browser screenshot flag/argument order** — hit in BOTH skt-8-2 and skt-8-3 process
  reflections: the first `agent-browser screenshot <path> --full-page` attempt parsed the path as a
  CSS selector and errored; the correct form is `--full`/`-f` BEFORE the path. Two independent
  agents rediscovered the same footgun — a systemic prompt/commands.json gap, not a task-specific
  slip.
- **`npm install` package-lock.json normalization drift** (skt-8-3) — running `npm install` to prep
  the Sage build regenerated two `"peer": true` metadata lines in the tracked `package-lock.json`;
  caught by a final `git status` sweep and reverted. Generic npm side-effect that could slip into a
  commit on a less careful task.
- **php-cli container has no node/npm** (skt-8-3) — anticipated by the task prompt ("confirm the
  mechanism at runtime"), resolved by building on the host over the bind-mount; now a settled fact
  for this repo's Docker topology.

#### Effective Patterns

- Predecessor `handoff-runtime-read` (skt-8-2 read skt-8-1; skt-8-3 read both) worked first-try with
  no shape churn — the free-site runbook was mirrored, not re-derived, on the premium site.
- The `docker cp` + `wp eval-file` importer re-instantiation and `$wpdb`-via-`wp eval` DB reads
  (both pinned in commands.json) worked first try on both sites — the gotcha documentation paid off.
- skt-8-1's git-mv orphan-target precheck (`git ls-files` + `ls` before the rename) prevented a
  silent nested-move.

#### Prompt Improvement Recommendations

- Add the exact agent-browser screenshot flag shape (`agent-browser screenshot --full <path>`, flag
  before path) to `config/commands.json`'s `browser-testing` section — supported by the skt-8-2 and
  skt-8-3 generator reflections (both hit the identical CSS-selector-parse error). Routed as Section 3
  Recommendation 2.
- Pre-state the "php-cli has no node/npm; build on host over the bind-mount" fact and a
  "check `git status` for package-lock.json normalization after `npm install`" reminder for future
  Sage-build tasks — supported by skt-8-3's reflection. Routed as Section 3 Recommendation 4.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **skt-8-1** — prescribed `[cross-source-schema-parity (w5), enumerate-then-reconcile-for-
  completeness-contracts (w3)]`. Both genuinely applied and confirmed by evidence: the
  inventory-independent distinct-token sweep + row-by-row reconciliation IS the exit criterion
  (enumerate-then-reconcile), and the const/fixture/test/config mutual-consistency check was proven
  by both PHPUnit suites green, not merely a static grep (cross-source-schema-parity, including its
  renamed-identifier doc-prose sub-discipline that drove the "zero spec-doc edits required"
  investigation). The reviewer's independent sweep + `make test` re-run corroborate. `agent-git-
  discipline` and `handoff-runtime-read` were applied as supporting disciplines and correctly left
  off the array (git commits owned by orchestrator; predecessor-read is plan-scoped to 8-2/8-3).
- **skt-8-2** — prescribed `[live-user-reproductions-belong-to-agent-browser-not-playwright (w4),
  handoff-runtime-read (w5)]`. Both applied: agent-browser was the sole browser gate (no Playwright
  spec authored), and skt-8-1's handoff was runtime-read then re-confirmed against live source.
- **skt-8-3** — prescribed `[live-user-reproductions-belong-to-agent-browser-not-playwright (w4),
  handoff-runtime-read (w5)]`. Both applied, with `handoff-runtime-read` exercised across TWO
  predecessors (skt-8-1 + skt-8-2) — a clean multi-predecessor demonstration. The Sage build's
  freshness was verified by live asset-hash-vs-manifest cross-check (the deterministic-build /
  bundle-freshness discipline), even though `bundle-rebuild-precondition` was not on the array.

No discrepancies: every prescribed lesson is confirmed by code/live evidence; no non-prescribed
lesson was violated.

### Suggested Actions

- **No new lessons required, and no weight changes.** The three prescribed lessons are all at their
  intended weights (5/3/4/5) and applied cleanly. `handoff-runtime-read` (w5) and
  `cross-source-schema-parity` (w5) are already fundamental; this phase is another confirming
  application, not a promotion trigger.
- **Do NOT mint a lesson for the git-rename-threshold nuance (L1).** It is a single-instance,
  repo-mechanical observation and the phase-review template already owns a "Git-History Preservation
  Audit — Pre-Commit vs Post-Commit Semantics" section. The right home is a small sharpening of that
  template section (Section 3 Recommendation 3), not a new praxis lesson.
- **Note for the full-spec review:** `enumerate-then-reconcile-for-completeness-contracts` has now
  been applied successfully as a rename-ledger exit criterion in skt-8-1 (in addition to its
  sek-brand-application origin) — a data point supporting its continued weight-3 standing, not a
  change.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **skt-8-1** (`base: standard-pipeline.yaml`; generator `general.md` + `mechanical-sweep.md`
  contract hybrid; evaluator `prompt.md` + Sweep-Verification + Git-History phases; docs
  `deviation.md`). **Prompt effectiveness:** high — the generator produced exactly the intended
  exhaustive rename with a reconcile table; the "spec-docs: zero edits required" outcome was a
  correctly-reasoned research finding, not a miss. **Prompt issues:** none material; the general.md
  backbone + mechanical-sweep sweep-contract combination fit the "source-touching sweep" shape well
  (mechanical-sweep.md alone excludes source-touching sweeps). **Validations accuracy:** correct and
  complete — `php-test` (both suites) was load-bearing (the test theme-dir literals would fail if
  the rename were inconsistent) and `lint-config` caught the repointed block glob; the added
  Sweep-Verification and Git-History audit phases were the right phase-specific gates.
- **skt-8-2** (`base: standard-pipeline.yaml`; generator DEPARTED from `general.md` to an
  ops/runbook shape; evaluator browser-only; docs `deviation.md`). **Prompt effectiveness:** high —
  the 10-step runbook executed first-try on nearly every step. **Prompt issues:** the generator's
  own reflection notes no catalogue template covers WordPress provisioning, so `general.md` was bent
  to fit. **Validations accuracy:** `[browser]` via agent-browser was correct and sufficient for a
  no-source deployment.
- **skt-8-3** (same shape as skt-8-2 + a Sage BUILD leg). **Prompt effectiveness:** high — mirrored
  skt-8-2's proven sequence and correctly handled the build differentiator. **Prompt issues:** the
  Makefile `composer-theme`/`npm` targets being pinned to `themes/sage` (not `starterkit`) was
  pre-flagged as "confirm at runtime"; the generator's reflection suggests promoting the php-cli
  no-node fact from "confirm" to "known". **Validations accuracy:** `[browser]` with a load-bearing
  styled/bundle-freshness check was correct for a built theme.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| skt-8-1 | templates/base/standard-pipeline.yaml | 11 (general.md + mechanical-sweep sweep-contract hybrid; git-mv authorization; frozen rename catalogue; two-class confounder carve-out; surgical spec-docs scope; evaluator Sweep + Git-History phases) | Generator combined two generator templates; evaluator added two phase-specific audit phases |
| skt-8-2 | templates/base/standard-pipeline.yaml | ~9 (general.md → ops/runbook departure; empty-context + runtime-read list; leaves-it-running; site↔kit assignment; browser-only evaluator) | Generator departed from general.md toward an uncodified provisioning-runbook shape |
| skt-8-3 | templates/base/standard-pipeline.yaml | ~9 (same runbook departure + a Sage BUILD leg; THEME_DIR-pinning note; host-build gotchas; styled/bundle-freshness evaluator) | Same runbook departure as skt-8-2, plus a build leg |

### Pattern Observations

- **Customisation candidate (2+ tasks):** the **provisioning-runbook generator shape** was
  hand-built in BOTH skt-8-2 and skt-8-3 by departing from `general.md`. Both manifests explicitly
  state "no catalogue template covers WordPress provisioning" and "the two tasks together justify
  proposing a `generator/provisioning-runbook.md` pattern at the phase review." This is the clearest
  template-evolution signal in the phase.
- **Context removal candidates:** none — both deployment tasks used empty context arrays with
  self-contained runtime-read lists, and every listed read was used.
- **Optional step candidates:** none — no pipeline step was skipped across the three tasks.
- **Handoff format candidates:** none — the generator→evaluator→documentation handoffs parsed
  cleanly; the multi-predecessor `handoff-runtime-read` (skt-8-3 reading two predecessors) worked as
  designed.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/provisioning-runbook.md` (new) — referenced from the generator
  catalogue index under its "generator template selection" guidance.
- **Change**: Codify the ops/runbook generator shape both deployment tasks hand-built: a numbered
  runbook (create fresh DB → repoint gitignored `.env` → recreate containers → install WP → activate
  plugins/theme → permalinks → run importer via `docker cp` + `wp eval-file` → verify DB via
  `$wpdb` → verify live via agent-browser → leave running), with the commands.json Docker gotchas
  (TLS `wp db query`, `wp-eval-bootstrap-globals`, container-name-via-`make ps`) and an explicit
  "standing deployment IS the deliverable; no teardown" clause. Include an optional BUILD-leg section
  (skt-8-3) covering "verify the Makefile theme target's `THEME_DIR` at runtime; build against the
  actual theme dir; php-cli has no node/npm — build on host over the bind-mount".
- **Evidence**: skt-8-2 and skt-8-3 manifests both departed from `general.md` and both explicitly
  proposed this template; skt-8-3's reflection asks to promote the host-build fact to "known".
- **Rationale**: two consecutive tasks bending the same generic template to the same custom shape is
  the codification threshold; a named template removes the per-task re-derivation and captures the
  build-leg risk that was the sharpest failure mode.

**Recommendation 2** (priority: low)
- **Template**: `config/commands.json` § `browser-testing`.
- **Change**: Add the exact agent-browser screenshot invocation shape —
  `agent-browser screenshot --full <ABSOLUTE_PATH>` (flag BEFORE the path; `--full`/`-f`, not
  `--full-page`; absolute path required) — alongside the existing `wp-login-flow` /
  `sek-preview-payload-capture` entries.
- **Evidence**: skt-8-2 and skt-8-3 generator reflections both hit the flag-after-path CSS-selector
  parse error and both recommended documenting it.
- **Rationale**: two independent agents rediscovering the same footgun with a confusing (non-usage)
  error message is a systemic gap a one-line commands.json entry closes.

**Recommendation 3** (priority: low)
- **Template**: `templates/review/phase-review.md` § `Git-History Preservation Audit — Pre-Commit vs
  Post-Commit Semantics` (and the mirror note in `templates/evaluator/prompt.md`).
- **Change**: Add a sub-note: when a renamed file is small and receives content edits in the SAME
  commit, its committed similarity can drop below git's default 50% rename threshold, so a plain
  `git diff -M`/`git log --follow` may show `D`+`A` even though `git mv` was used and the blob is
  intact. The audit should verify with a lowered threshold (`-M20%`) or copy detection (`-C`) before
  concluding history was lost, and should verify the POST-commit similarity rather than trusting the
  pre-commit staged `R100`.
- **Evidence**: skt-8-1's two `style.css` files committed at R049 / R060 (see L1 / Appendix B).
- **Rationale**: prevents a future review from mis-reading a below-threshold small-file rename as a
  history-losing `mv`+`git add`, and prevents overstating "R100 for every path".

**Recommendation 4** (priority: low)
- **Template**: `templates/generator/provisioning-runbook.md` § build-leg (folds into
  Recommendation 1 if adopted).
- **Change**: Pre-state "the php-cli container has no node/npm — run the theme's Vite build on the
  host; the `../../site:/var/www/html` bind-mount makes host output visible identically in the
  containers" and "after any `npm install`, sweep `git status` for incidental package-lock.json
  normalization drift and revert it".
- **Evidence**: skt-8-3 generator reflection (both suggestions raised there).
- **Rationale**: converts two settled-for-this-repo facts into prompt knowledge, saving a
  rediscovery cycle on future Sage-build tasks.

---

## Phase 8-Specific Analyses

### Appendix A — Rename-Completeness Audit

Re-ran the inventory-independent distinct-token sweep INDEPENDENTLY of the task evaluators
(`rg -oi 'fieldwork[a-z-]*' $(git ls-files) site/.gitignore`). Distinct case-insensitive forms and
their raw counts across ALL tracked files:

```
   1208 fieldwork          510 fieldwork-classic       144 fieldwork-vocabulary
     48 fieldwork-showcase   26 fieldwork-local          15 fieldwork-
      8 fieldwork-classic-    6 fieldwork-native          3 fieldwork-eval-check
      3 fieldwork-classic-local  3 fieldwork-classic-app  2 fieldwork-tree
      2 fieldwork-theme       2 fieldwork-showcase-       2 fieldwork-render
      2 fieldwork-classic-render  2 fieldwork-classic-app-css  2 fieldwork-capabilities-deck
```

The vast bulk of these live in **boundary-protected pipeline artefacts** — `tasks/**`,
`progress/**`, `reviews/**`, `handoffs/**`, the `vocabulary/fieldwork-vocabulary.md` doc (144 hits),
conventions, praxis lessons/templates, `.context/frontend/**`, and `playground/**` — none of which
this task's catalogue scopes. To isolate real residue I re-scoped the sweep to **product code +
config** (`site/web/app/themes/**`, `site/web/app/plugins/**`, `package.json`, `site/.gitignore`).
Every surviving hit is a documented **Class 1 (demo-company copy)** confounder:

| File | Hits | Class | Verified |
|------|------|-------|----------|
| `.../fixtures/starterkit-showcase.json` | 10 | 1 | intro/team `fieldwork.studio` emails, contact heading, placeId — demo copy |
| `.../includes/DemoImporter.php` | 8 | 1 | docblock, `SHOWCASE_PAGE_TITLE='Fieldwork'`, error-log, demo-image strings |
| `.../includes/Strings.php` | 3 | 1 | operator copy naming the "Fieldwork" showcase page |
| `.../demo-content/images/manifest.yaml` | 2 | 1 | header-comment demo mention |
| `.../themes/starterkit/style.css` | 1 | 1 | `"Fieldwork studio" demo` in description prose |
| `.../starterkit/.../blocks/find-us.blade.php` | 1 | 1 | `"Fieldwork" heading` demo-data-value doc comment |
| `.../starterkit-classic/blocks/find-us.php` | 1 | 1 | same demo-data-value doc comment |
| `.../tests/DemoImporterTest.php` | 1 | 1 | `'post_title' => 'Fieldwork'` matching `SHOWCASE_PAGE_TITLE` |

Confirmations:
- **Theme dirs**: `ls site/web/app/themes/` → `sage, starterkit, starterkit-classic,
  twentytwentyfive`. No `fieldwork*` directory remains. `package.json` and `site/.gitignore` → **zero**
  `fieldwork`.
- **Mutual consistency**: `Theme Name: Starterkit` / `Text Domain: starterkit`; `Theme Name:
  Starterkit Classic` / `Text Domain: starterkit-classic`; `composer.json` `"name": "sek/starterkit"`;
  `SHOWCASE_PAGE_SLUG = 'starterkit-showcase'`; `FIXTURE_PATH = …/starterkit-showcase.json`.
  `SHOWCASE_PAGE_TITLE = 'Fieldwork'` correctly kept (Class 1).
- **spec.md / project-plan.md**: all `fieldwork` occurrences resolve to Class 1 (demo-company
  "Fieldwork studio"/"Fieldwork showcase"/"Fieldwork demo content") or Class 2 (AVL rows A1 line 101
  "Live theme activation (fieldwork-classic)" and A8 line 108 "unreachable from fieldwork" — past-tense
  historical evidence, correctly LEFT UNCHANGED). A targeted grep for **forward-looking** slug/dir
  references (`themes/fieldwork|the fieldwork theme|activate fieldwork`) returns **ZERO**.
- **Historical integrity**: the AVL evidence was left unchanged (renaming it would falsify the
  Phase 6/5 record); the project-plan Phase 8 naming-decision paragraph still names BOTH `fieldwork`
  and `starterkit`; no `progress/` session or other task's `handoffs/` file was rewritten (the only
  `M` entries in the commit are the pipeline-mandated `progress/index.yaml` and the task's own
  `handoffs/index.yaml` registrations — the write-then-register convention, not a boundary breach).

**Appendix A verdict: PASS.** Zero unaccounted residue; every surviving `fieldwork*` in product
code/config/docs is a Class 1 or Class 2 confounder or a boundary-protected pipeline artefact.

### Appendix B — Git-History Preservation Audit (post-commit)

`git mv` was used (skt-8-1 evaluator's pre-commit `git diff --cached --name-status` saw R100 for all
123 staged paths). Post-commit, the skt-8-1 commit (a309c5e4) shows **120 R (rename) entries** with
no delete+add for any code file EXCEPT the two `style.css` files, whose in-same-commit header edits
dropped their committed similarity below git's default 50% threshold.

| Renamed path | Committed detection | `git log --follow` (default) | Verdict |
|--------------|---------------------|------------------------------|---------|
| `themes/starterkit/style.css` (Sage) | R060 | reaches d798694e (skt-5-1) | PASS |
| `themes/starterkit-classic/style.css` | D+A default / **R049 at -M20%** | stops at rename commit by default; **`--follow -M20%` chains skt-6-1 → skt-5-1 → b0dc95a1** | PASS (recoverable — see L1) |
| `.../fixtures/starterkit-showcase.json` | R098 | reaches f7c1027e (skt-7-1) | PASS |
| `themes/starterkit/**` (full tree) | R-entries | representative files chain back | PASS |
| `themes/starterkit-classic/**` (full tree) | R-entries | representative files chain back | PASS |

The old blob for `fieldwork-classic/style.css` exists intact in the pre-rename tree
(`git cat-file -t a309c5e4~1:…/fieldwork-classic/style.css` → `blob`); history is content-addressably
preserved and recoverable with a lowered rename threshold. This is a git rename-DETECTION artifact of
editing a tiny file in the rename commit, NOT a history-losing `mv`+`git add`. The skt-8-1 evaluator's
empty PRE-commit `git log --follow` (if noted) is expected pre-commit behaviour, not a finding.

**Appendix B verdict: PASS** for all renamed paths (history recoverable), with L1 flagging the
default-`--follow` under-detection on the two `style.css` files for audit-trail accuracy.

### Appendix C — Live-Deployment Verdict (per site)

Corroborated independently via reviewer curl against both live permalinks (the evaluators already ran
full agent-browser passes with committed screenshots; a curl spot-check is sufficient reviewer
corroboration and avoids disturbing the standing deliverable). `make ps` confirmed both sites' 4
containers `Up` after the reviewer's `make test` run.

| Site | DB | theme active | importer seeded | 12 sections render | styled | left running | A4 | Verdict |
|------|-----|-------------|-----------------|--------------------|--------|--------------|-----|---------|
| FREE (`free.sek.dev…`, starterkit-classic, no build) | `wordpress_free_showcase` | starterkit-classic | page id 4, `_sek_data` 7673 B, 0 residual `@@` | 12 `<section>`, HTTP 200, hero + find-us lat/lon present | pre-compiled `public/css/app.css` HTTP 200 | Up (32-min uptime) | 0 `maps.googleapis`/`google.maps` in HTML | **PASS** |
| PREMIUM (`sek.dev…`, starterkit Sage, built) | `wordpress_premium_showcase` | starterkit (+ free + pro plugins) | page id 4, `_sek_data` 7622 B, 0 residual `@@` | 14 `<section>` (12 content + Sage layout wrappers; evaluator confirmed 12 under `<main>`), HTTP 200 | live HTML references compiled `app-CxKT2VwT.css` / `app-l0sNRNKZ.js` matching `manifest.json` on disk — build landed | Up (18-min uptime) | 0 `maps.googleapis`/`google.maps` in HTML | **PASS** |

Note on the premium `<section>` count (14 vs 12): the Sage layout wraps additional non-content
`<section>` elements; the skt-8-3 evaluator independently confirmed exactly 12 content sections under
`<main>` via agent-browser. Not a finding. The raw-shortcode fallback visible on both pages is L2
(cosmetic, expected behaviour).

**Appendix C verdict: PASS** for both sites — DB repointed, correct theme (+ pro on premium) active,
importer seeded with non-empty `_sek_data` and zero residual `@@` tokens, all twelve sections render
(STYLED on premium — the Sage build landed and is wired to the live render), A4 no-key parity holds
live, both sites left running.

---

## Recommendation: APPROVE

Phase 8 is sound and complete. The rename is exhaustive and mutually consistent (both PHPUnit suites
green + `lint:config` green, re-run independently); both live deployments are standing, seeded,
rendering (STYLED on premium — the build landed), and A4-network-free, corroborated live; git history
is preserved and recoverable for every renamed path; the fixture-isolation inversion is by design;
and every recorded deviation is pre-approved/uncounted. There are no Critical, High, or Medium
findings — only two Low, both informational/carry-forward, neither blocking.

Per the base template's decision scheme this is an **APPROVE** (changes are sound; the two Low items
can be addressed later or by the full-spec review). No review-fix cycle is required; the Low findings
and template recommendations are carry-forwards, not merge blockers.

**Residue carried forward to the full-spec review (`skt-review-full`, Phase 999 — the next AND FINAL
spec-designated trigger):**

1. **Three open `COORDINATION-NOTE (open):` markers** remain, all legitimately still deferred
   (disposition (c) re-carry): `session-021` ×2 (skt-5-2 — plugin `src/hooks/useSvgSprite.tsx`
   icon-picker sprite-path 404 + picker/manifest overlap) and `session-023` ×1 (skt-5-4 — sage
   `kitchen-sink.blade.php` `ksSwitch` PHP-truthy-unsafe check). Their target surfaces (the free
   plugin's `useSvgSprite.tsx` and the sage dev/test theme's kitchen-sink fixture) lie outside every
   Phase 8 task's edit boundary, so none could be resolved this phase; Phase 8 introduced ZERO new
   open markers. They survive to the full-spec review's sweep exactly as the Phase 6/6.5 reviews
   re-carried them.
2. **L1** — the default `git log --follow` under-detection on the two `style.css` files (recover via
   `-M20%`/`-C`); relevant to the full-spec review's own git-history audit.
3. **L2** — the raw-shortcode text visible on the live "screenshot-ready" showcase pages; a
   marketing-capture decision (register a form/oembed provider or adjust the fixture) rather than a
   code fix.
4. **Section 3 template recommendations** — especially Recommendation 1 (`generator/provisioning-
   runbook.md`), which both deployment tasks explicitly proposed for adoption at this review.
