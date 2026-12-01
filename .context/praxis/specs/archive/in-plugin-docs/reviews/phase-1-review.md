# Code Review: in-plugin-docs - Phase 1: Doc-link substrate

## Summary

Phase 1 built the reusable doc-link substrate that every later content phase deep-links through: a single changeable base-URL constant (`SEK_DOCS_BASE_URL`), a `function_exists`-wrapped `sek_docs_url()` helper with an in-body `sek_docs_url` filter, a namespaced `\SEK\DocsLinks` static registry of 14 path-string methods plus `fieldTypeAnchor()`, and a `SEK_VERSION` / `SEK_PRO_REQUIRES_SEK_VERSION` `1.0.0` → `1.1.0` lockstep bump that turns the premium plugin's existing priority-10/20 `version_compare` gate into the existence guard for the new helper. The work is PHP-only (one implementation task, `ipd-1-1`, committed at `d58a8f9f`): no `.ts`/`.tsx`, no `dist/`, no build config, no composer dependency change, and no user-facing strings.

The implementation is precise, faithful to the spec's prescriptive shape, and unusually well-verified. The generator did not trust the frozen slug list — it re-read the live `astro.config.mjs` and, for the `fieldTypeAnchor` anchor scheme, ran a real `docs-site` build and grepped the emitted HTML. The evaluator independently re-ran both PHPUnit suites and independently re-verified the anchor disposition rather than taking it on trust. Every greppable acceptance criterion (zero hardcoded docs URLs, `dist/` unchanged, version lockstep) has been independently re-confirmed by this review.

One Medium finding: the documentation step wrote a rich partial-evidence narrative for assumptions A1 and A4 into `session-001.md` and `documentation-result-1.md`, but did not carry that evidence into spec.md's Assumption Validation Log table — rows A1 and A4 still read `Pending | - | - | -`, so a reader of the contract (spec.md) alone sees no trace of the grounding this phase produced. One Low finding on a self-report count discrepancy. No High or Critical findings.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `section-editor-kit/section-editor-kit.php` | +8/-1 (`SEK_VERSION` `1.0.0`→`1.1.0`; new `SEK_DOCS_BASE_URL` define) | PASS |
| `section-editor-kit/includes/helpers.php` | +20 (`sek_docs_url()` helper, `function_exists`-wrapped, in-body filter, `ltrim`) | PASS |
| `section-editor-kit/includes/DocsLinks.php` | +135 (new; 14 registry methods + `fieldTypeAnchor()`) | PASS |
| `section-editor-kit-pro/section-editor-kit-pro.php` | +3/-3 (`SEK_PRO_REQUIRES_SEK_VERSION` bump + two header lines; gate untouched) | PASS |
| `section-editor-kit/tests/DocsLinksTest.php` | +118 (new; 19 test methods) | PASS |
| `section-editor-kit-pro/tests/VersionGateTest.php` | +31 (new; 2 test methods pinning both constants) | PASS |
| `in-plugin-docs/` handoffs, indexes, session-001.md | +artefacts | PASS |
| `in-plugin-docs/spec.md` | 0 (AVL table not updated) | WARN — see M1 |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | PHP-only substrate; no TypeScript surface touched |
| Lint | N/A | PHP-only substrate |
| Tests | PASS | `make test` both suites green. Free: 569 tests / 1805 assertions (1 pre-existing unrelated skip). Premium: 262 tests / 1349 assertions. Independently re-run by the evaluator with `--testdox`, which confirmed the two new classes were actually discovered (19 in `DocsLinksTest`, 2 in `VersionGateTest`), not merely swept into the aggregate dot count. Numbers matched the generator's claim exactly. This review did not re-provision the Docker stacks to re-run a third time, relying on the evaluator's independent corroboration plus this review's own independent static re-verification of every greppable acceptance criterion below. |
| Build | N/A | No bundle rebuild; `dist/` unchanged (independently verified — see Appendix A) |

## What's Good

- **Verify-against-live-source discipline, executed twice over.** The generator re-read `astro.config.mjs` byte-for-byte rather than trusting the prompt's frozen 13-slug list, and settled the `fieldTypeAnchor` question empirically with a real Astro build + HTML grep rather than reasoning about rehype-slug's id generation from MDX source. The evaluator then re-ran the same build independently and cross-checked all 43 schema `type.const` values. This is exactly the `verify-framework-specifics-against-installed-source` and `spec-assumption-verification` discipline the phase prescribed, applied at both the generator and evaluator layers.
- **Two-level assumption verification baked into the code.** `DocsLinks.php`'s class docblock does not merely assert the slugs were verified once; it carries a runtime re-verification instruction ("the live file wins — re-verify before trusting a method's return value"), so a future agent re-checks live source rather than trusting a snapshot. The `fieldTypeAnchor()` docblock cites the exact evidence (file + build command) so the disposition need not be re-derived.
- **The version gate was bumped, not consolidated.** The `wp-cross-plugin-hook-contract` lesson held: only the constant value and two header lines moved; the deliberately-duplicated priority-10/20 `version_compare` predicate is byte-identical, "duplicate-by-design" comment block intact.
- **Test placement reasoned from source, not convenience.** The generator read `bootstrap.php` and the Makefile `test` target to establish that a `defined()`-guarded assertion in the free suite would silently skip forever, and placed the `SEK_PRO_REQUIRES_SEK_VERSION` pin in the premium suite where it always executes. This is the `test-failures-never-out-of-scope` discipline applied preventively (a permanently-skipped assertion is a green test that proves nothing).
- **Registry purity.** Every method returns a bare path string — no domain, no `sek_docs_url()` call inside the registry, no `__()`/`DOMAIN`. The class autoloads through the existing PSR-4 `SEK\ → includes/` map with zero composer.json change.
- **Restraint on scope.** The generator declined to pre-populate registry methods for the ~13 sidebar slugs no named content-phase target calls for (`getting-started/*`, `reference/cli`, `changelog`, etc.), correctly reading the registry's charter as "every target the plugin links to," not "every docs page that exists" — a sound `premature-abstraction`-adjacent call.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The four load-bearing High-risk areas the phase brief flagged were all checked and are sound:

- **Version-bump lockstep — MET.** `SEK_VERSION` (`section-editor-kit.php:23`) and `SEK_PRO_REQUIRES_SEK_VERSION` (`section-editor-kit-pro.php:26`) are both `1.1.0`; the premium header lines `SEK requires at least: 1.1.0` and `SEK tested up to: 1.1.0` (`section-editor-kit-pro.php:13-14`) match; `SEK_PRO_VERSION` correctly stays `1.0.0` (premium's own version should not move for this). Both constants are pinned by PHPUnit assertions (`DocsLinksTest::test_sek_version_is_1_1_0`; `VersionGateTest::test_sek_version_is_1_1_0` + `test_sek_pro_requires_sek_version_is_1_1_0`). No half-bump.
- **Duplicate `version_compare` preserved — MET.** The predicate is duplicated at priority 10 (`section-editor-kit-pro.php:66`, autoload-safety) and priority 20 (`:83`, deactivation), both untouched, "duplicate-by-design" comment block intact. Not consolidated.
- **Helper shape parity — MET.** `sek_docs_url()` mirrors `sek_text()`'s `function_exists` guard + in-body `apply_filters` shape and `ltrim($path, '/')`s the path. Tests assert both the no-double-slash behaviour (`DocsLinksTest:16-19`, `sek_docs_url('/foo')` → `http://localhost:4321/foo`) and the filter override (`:21-33`).
- **Registry purity + autoload — MET.** Path strings only; PSR-4 `SEK\ → includes/` map unchanged; no composer.json in the diff.

### Medium (M)

**M1 — spec.md Assumption Validation Log table not updated with the partial evidence this phase produced.** (`.context/praxis/specs/in-plugin-docs/spec.md:50` (A1), `:53` (A4))

The documentation step's audit (both `session-001.md:37-51` and `documentation-result-1.md:42-58`) correctly reasons that this phase yields **partial evidence** for A1 (the `DocsLinks` registry now exists and centralises every slug, all 14 verified against live source) and A4 (the version bump is applied and the existing gate confirmed in place, both suites green), while correctly declining to flip either **Status** to Confirmed — A1's provisional-until-rewrite premise is moot (the rewrite already landed) and A4's live self-deactivation proof is deferred to the agent-browser gate. That reasoning is sound.

The gap is that this evidence lives only in the session narrative. The spec.md AVL table — the contract future readers consult — still shows both rows as `Pending | - | - | -`: the `Validated When`, `Validation Method`, and `Outcome` columns are dashes. The phase brief calls this out explicitly ("An un-updated row for evidence this phase produced is a Medium finding"), and the template's assumption-log dimension is the same ("An unchanged 'Pending' row for a now-validated assumption is a finding — the spec is the contract, and future readers need to see which assumptions held").

The fix is a small edit to spec.md (not code): populate A1's and A4's `Validated When` / `Validation Method` / `Outcome` columns with the "Phase 1 (ipd-1-1) — partial" evidence already written verbatim in `session-001.md`, leaving both **Status** cells at `Pending` (the honest disposition). A2/A3/A5 correctly remain untouched (out of scope this phase). Route to review-fix.

### Low (L)

**L1 — generator handoff undercounts `DocsLinksTest` methods (18 stated vs 19 actual).** (`.context/praxis/specs/in-plugin-docs/tasks/ipd-1-1/handoffs/generator-result-1.md:15`)

The generator handoff describes `DocsLinksTest.php` as "18 test methods: 3 for `sek_docs_url()` ... 14 for the `DocsLinks` registry ... 1 for `SEK_VERSION`", but the file contains 19 methods (the `3 + 14 + 1` breakdown omits `test_field_type_anchor`, which is a 15th registry-related test). The evaluator's independent `--testdox` run reported the correct count (19), so the code and the gate are both fine — this is purely a self-report accuracy nit in the handoff prose. No action required beyond noting that the evaluator's independent count is the authoritative one; the discrepancy is recorded so a future reader reconciling the two handoffs does not mistake it for a missing test.

### Process Observations

#### Common Friction Points

Only one friction pattern appears across the three reflections, and it is single-task, not systemic within this one-task phase:

- **Docker stack not running before `make test` (generator reflection).** The generator hit `service "php-cli" is not running` because neither stack was up at task start, and had to `make up SITE=free && make up SITE=premium` before the test target would work (then `make down` both). The evaluator did not hit this (its template already prescribes a Docker preflight). The generator explicitly suggests a task-creation-time note, and flags that this will recur for **every** ipd task that runs `make test`, not just `ipd-1-1`. See Section 3, Recommendation 1.

#### Effective Patterns

- **Empirical settlement of a framework-specific unknown in a single build pass** (generator reflection): rather than guessing whether rehype-slug strips inline-code markup before slugifying `### \`map\``, the generator ran one clean `npm run build` and grepped the emitted ids. No retries.
- **Evaluator independence as a first-class habit** (evaluator reflection): the evaluator re-ran the docs build, re-parsed all 43 schema type consts via `python3`, and used `--testdox` to prove the new classes were actually discovered — corroboration rather than a trust call. This is the third-layer reconciliation (generator → evaluator → reviewer) working as intended.
- **All four PHP edits applied first-try** against the prompt's prescribed shapes, and the slug cross-check completed in one pass with no re-reads.

#### Prompt Improvement Recommendations

- Add a Docker-preflight line to the generator runtime-read/preamble for ipd tasks that run `make test` (see Section 3, Recommendation 1). Supported by the generator reflection's explicit suggestion and its "likely to recur for any ipd task" framing.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`ipd-1-1` prescribed three lessons in `tasks/index.yaml`: `spec-assumption-verification`, `verify-framework-specifics-against-installed-source`, `wp-cross-plugin-hook-contract`. The progress session additionally self-reports `premium-suite-default-test`, `test-failures-never-out-of-scope`, and `agent-git-discipline`.

- **`wp-cross-plugin-hook-contract`** — *prescribed, applied, code-confirmed.* Only the `SEK_PRO_REQUIRES_SEK_VERSION` value and the two header lines changed; the duplicated priority-10/20 `version_compare` predicate is byte-identical with its "duplicate-by-design" comment intact (`section-editor-kit-pro.php:40-89`). The self-report matches the diff exactly. Effective — this is precisely the consolidation trap the lesson exists to prevent, and it was avoided.
- **`verify-framework-specifics-against-installed-source`** — *prescribed, applied, code-confirmed.* All 14 slugs re-verified against live `astro.config.mjs`; the anchor scheme settled by a real build + HTML grep rather than MDX-source reasoning. This review independently re-ran the slug cross-check (Appendix A) and confirms every method matches. Highly effective.
- **`spec-assumption-verification`** — *prescribed, applied, code-confirmed.* Two-level: authoring-time verification plus a runtime re-verification instruction embedded in the `DocsLinks.php` docblock (`:11-14`). Confirmed in the diff. Effective. (Note: the same discipline's downstream expression — updating the spec.md AVL contract — is where M1 sits; the *verification* was done, but the *log-of-record* was not fully updated. This is a documentation-step gap, not a failure of this lesson's authoring-time application.)
- **`premium-suite-default-test`** — *self-reported, confirmed.* `make test` ran both suites unconditionally; the version-gate pin lives in the premium suite where it always executes. Confirmed by the evaluator's independent both-suite run.
- **`test-failures-never-out-of-scope`** — *self-reported, confirmed (preventive).* Not corrective (both suites green first run), but it shaped the rejection of a `defined()`-guard shape that would have made the assertion silently skip forever. Sound application.
- **`agent-git-discipline`** — *self-reported, confirmed.* No `git commit` by the generator; the orchestrator committed at `d58a8f9f`.

No discrepancies. No lesson was claimed-but-contradicted, and no non-prescribed lesson was clearly violated.

### Suggested Actions

- **No new lessons recommended.** The phase's patterns (verify-against-live-source, preserve duplicate-by-design gates, premium-suite test placement) are already captured by existing lessons that were prescribed and applied cleanly. The one process gap (M1) is a spec-hygiene miss already covered by the template's assumption-log dimension, not a novel pattern needing its own lesson.
- **No weight adjustments recommended from a single-task phase.** `verify-framework-specifics-against-installed-source` and `wp-cross-plugin-hook-contract` were both notably effective here; if the same effectiveness recurs in the content phases (2-5), a `+1` on `verify-framework-specifics-against-installed-source` would be defensible then. Recording the positive datapoint now; not acting on it yet (one task is insufficient evidence for a weight change).
- **No summary rewrites, deprecations, or merges** indicated.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`ipd-1-1` is the only task with a `task-creation-result.md` handoff.

- **Prompt effectiveness — high.** The generator produced exactly what the task-creation reasoning intended: literal helper/class shapes were given so the generator mirrored `sek_text` rather than re-deriving the filter/guard pattern, and every edit site was named by structural marker with an instruction to treat the live file as authoritative. All four edits applied first-try. The two anticipated deviations (anchor-scheme verification; version-constant test placement) landed exactly where the task author predicted, which is why `documentation/deviation.md` was pre-selected over `standard.md`.
- **Prompt issues — one minor, one none.** The only generator-side friction (Docker stack not up before `make test`) is traceable to the generator prompt not carrying the Docker-preflight step that the evaluator template already has. The `fieldTypeAnchor` risk was called out at length with an explicit "record your disposition" instruction, so the deviation was expected rather than a struggle.
- **Template catalogue usage — well-matched.** `generator/general.md` was the correct backbone for PHP utility/registry work; the "static context declined for canonical project files" pattern (runtime-read list instead of frozen snapshots) was applied deliberately and recorded in the manifest. The evaluator's PHP-only reduction (keep `php-test` + Docker preflight; strip type-check/lint/JS-test/build/browser; add bespoke `dist/`-unchanged + no-hardcoded-URL gates) was accurate.
- **Validations accuracy — correct and complete.** `validations: [php-test]` was the right single gate; the two bespoke evaluator gates (`dist/` unchanged; `localhost:4321` sweep excluding `tests/`) map directly to spec acceptance criteria and both passed. No gate was too strict, too loose, or missing.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ipd-1-1 | `templates/base/standard-pipeline.yaml` | 4 customisations (general.md adapted for PHP utility/registry; static context declined for canonical files; evaluator reduced to PHP-only + bespoke dist/URL gates; documentation/deviation.md over standard.md) | No structural deviations — all handoffs matched expected formats; generator/evaluator/documentation steps each produced the prescribed sections. |

### Pattern Observations

Single-task phase, so the "2+ tasks" thresholds for customisation/context-removal/optional-step/handoff-format candidates cannot be met by definition. Recording the one forward-looking signal:

- **Customisation candidates:** none reach the 2-task threshold yet. The "general.md adapted for PHP utility work + static-context-declined" pairing is worth watching across the remaining ipd tasks — if phases 2-5 repeat the same two customisations, a PHP-registrar generator variant becomes a candidate.
- **Context removal candidates:** none — no frozen context was staged (runtime-read list used instead), so there is nothing unused to remove.
- **Optional step candidates:** none skipped.
- **Handoff format candidates:** none — all handoffs parsed cleanly downstream.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/generator/general.md` § the runtime-read / environment-preamble guidance (or, more narrowly, the ipd content-phase task prompts as they are authored) — add a Docker-preflight bullet for any task whose `validations` include `php-test`.
- **Change**: Instruct the generator to confirm `make ps` shows `sek_premium_*` and `sek_free_*` running before `make test`, and to `make up SITE=free && make up SITE=premium` (then `make down` both afterward) if not. Mirror the preflight the evaluator template already prescribes.
- **Evidence**: `ipd-1-1` generator reflection reported `make test` failing with `service "php-cli" is not running` (count 1) and explicitly noted this "is likely to recur for any ipd task that runs make test, not just ipd-1-1." The evaluator, which has the preflight, did not hit it.
- **Rationale**: The asymmetry (evaluator has the preflight, generator does not) makes the generator rediscover Docker provisioning on every `php-test` task. Phases 2-5 all carry `php-test`, so this recurs five more times without the note.

**Recommendation 2** (priority: low)
- **Template / index**: the ipd task authoring flow — `manifest.yaml` records that "the advisory_template cited `coding/general.md`, which is a stale alias for `generator/general.md`."
- **Change**: Resolve the stale `coding/general.md` alias at its source so future task creation cites `generator/general.md` directly (the `tasks/index.yaml` `advisory_template` field is already correct at `generator/general.md`; the stale alias appears to originate upstream of the index).
- **Evidence**: `tasks/ipd-1-1/manifest.yaml:8` customisation note.
- **Rationale**: A stale template alias forces each task-creation step to re-resolve the real target; fixing it once removes the recurring lookup. Cosmetic, hence low.

---

## Phase 1-Specific Analyses

### Appendix A — Doc-Link Substrate Acceptance Closure

This appendix operationalises the spec's hard review trigger ("re-verify every registry slug against `astro.config.mjs`") and the substrate's greppable acceptance criteria as an explicit MET/UNMET closure. Every check below was **independently re-run by this review**, not taken from the generator's or evaluator's recorded passes.

#### Slug re-verification (review trigger) — MET

Independent re-grep of `docs-site/astro.config.mjs` `sidebar` slugs cross-checked against every `DocsLinks` method:

| Method | Returned slug | Present in live sidebar? |
|---|---|---|
| `sekYml()` | `defining-sections/sek-yml` | Y (`astro.config.mjs:39`) |
| `configEditor()` | `defining-sections/config-editor` | Y (`:46`) |
| `configAndYaml()` | `defining-sections/config-and-yaml` | Y (`:36`) |
| `fieldTypes()` | `defining-sections/field-types` | Y (`:37`) |
| `globalSectionsAuthoring()` | `defining-sections/global-sections-authoring` | Y (`:42`) |
| `fieldTypesCatalogue()` | `reference/field-types-catalogue` | Y (`:72`) |
| `configuration()` | `reference/configuration` | Y (`:71`) |
| `editingValues()` | `editing/editing-values` | Y (`:53`) |
| `historyAndClipboard()` | `editing/history-and-clipboard` | Y (`:54`) |
| `livePreview()` | `editing/live-preview` | Y (`:56`) |
| `lostValues()` | `editing/lost-values` | Y (`:55`) |
| `composingPages()` | `editing/composing-pages` | Y (`:52`) |
| `massMigration()` | `schema-evolution/mass-migration` | Y (`:65`) |
| `globalSections()` | `core-concepts/global-sections` | Y (`:30`) |
| `fieldTypeAnchor('map')` | `reference/field-types-catalogue/#map` | Y (catalogue page `:72`; `#map` fragment — see below) |

All 14 slugs plus the anchor base match the live sidebar exactly. No drift from the frozen list. (Note: `core-concepts/lost-values` also exists in the sidebar at `:29`, distinct from `editing/lost-values` at `:55`; `lostValues()` correctly returns the `editing/` one, which is the editor-facing target the content phases will link.)

#### `fieldTypeAnchor` disposition — honest and complete

The generator's disposition (per-type `#{type}` anchors on the catalogue page, verified against the built HTML) was recorded in `generator-result-1.md:42-49` and the `DocsLinks.php:115-130` docblock, and independently re-verified by the evaluator. This review independently confirmed the mechanism at the source: `docs-site/src/lib/field-reference/_generated/map.mdx:5` emits a literal `### \`map\`` H3, the field-types-catalogue page imports the 43 `_generated/*.mdx` partials (`reference/field-types-catalogue.mdx:6-...`), and there are exactly 43 partials — so Starlight's heading-slug pipeline assigns `id="map"` verbatim. The disposition is neither missing nor hand-waved: it names the scheme (per-type `#{type}`), cites the evidence (build + HTML grep, all 43 types), and correctly flags that the spec's post-rewrite review trigger still applies going forward. MET.

#### Zero hardcoded docs URLs — MET

Sweep command: `rg -n -F 'localhost:4321' site/web/app/plugins -g '!**/tests/**'`

Output: exactly one hit — `section-editor-kit/section-editor-kit.php:29` (the `SEK_DOCS_BASE_URL` definition). No stray occurrence in production PHP source. The literal legitimately appears in `tests/DocsLinksTest.php:13,18` as expected-return-value assertions (excluded from the sweep by design). MET.

#### Version constants both at `1.1.0` — MET

- `define('SEK_VERSION', '1.1.0');` — `section-editor-kit.php:23`
- `define('SEK_PRO_REQUIRES_SEK_VERSION', '1.1.0');` — `section-editor-kit-pro.php:26`
- Header `SEK requires at least: 1.1.0` — `section-editor-kit-pro.php:13`
- Header `SEK tested up to: 1.1.0` — `section-editor-kit-pro.php:14`
- Pinning assertions: `DocsLinksTest::test_sek_version_is_1_1_0` (free suite); `VersionGateTest::test_sek_version_is_1_1_0` + `test_sek_pro_requires_sek_version_is_1_1_0` (premium suite).

`SEK_PRO_VERSION` correctly remains `1.0.0` (`:25`) — premium's own version is not part of this bump. Full lockstep; no half-bump. MET.

#### `dist/` unchanged — MET

Command: `git diff --stat d58a8f9f~1..d58a8f9f -- '**/dist'` → empty output (exit 0). Phase name-status confirms the diff touches only `.php` files plus in-spec `.md`/`.yaml` handoffs and indexes: no `.ts`/`.tsx`, no `dist/`, no build config, no `composer.json`. MET.

#### Coordination-note sweep — clean

`rg -n 'COORDINATION-NOTE (open)' .context/praxis/specs/in-plugin-docs/{progress,tasks}` → no matches. The documentation reflection explicitly confirms "No coordination notes to carry forward." Nothing to disposition.

---

## Recommendation: APPROVE

Phase 1 is sound. The doc-link substrate is implemented exactly to the spec's prescriptive shape, every load-bearing High-risk area (version lockstep, duplicate-gate preservation, helper parity, registry purity) is MET, and every greppable acceptance criterion (slug ground-truth, zero hardcoded URLs, `dist/` unchanged, both suites green) has been independently re-verified by this review — not merely inherited from the generator's or evaluator's passes. The prescribed lessons were applied and code-confirmed, with no discrepancies. There are no Critical or High findings.

The single Medium (M1) is a spec-hygiene miss, not a code defect: the AVL table in spec.md does not carry the partial evidence for A1/A4 that the session file records in full. It is a two-row, evidence-columns-only edit to spec.md (Status stays `Pending` for both, which is the honest disposition) and does not block the phase. The Low (L1) is a self-report count nit already corrected by the evaluator's authoritative `--testdox` run.

Recommend **APPROVE**, with M1 routed to review-fix (or folded into the next spec.md touch) so the assumption log reflects the grounding this phase produced before the content phases build on it. The decision gate for the human is: accept APPROVE as-is, or elect REQUEST_CHANGES to have M1's spec.md AVL update landed first.
