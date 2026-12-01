# Code Review: string-registry-and-php-floor - Phase 6: Harden + verify

## Summary

Phase 6 is a single-task phase (`srf-6-1`) that converts the string-registry reshape's manual, per-phase `.pot` diff discipline into a permanent runnable invariant. It adds a `check-pot` Makefile target that regenerates both plugins' `.pot` files into a throwaway temp directory through the *same* extraction recipe `make-pot` uses and byte-diffs them against the committed baselines, failing loudly on drift without ever writing the committed files. The shared recipe was factored into a new script (`site/web/app/plugins/section-editor-kit/bin/generate-pot.sh`) that both `make-pot` and `check-pot` invoke identically — a true single source, the strongest form of the `schema-generation-invariant` lesson. The task also confirmed, with no code change, that the canonical `make test` gate already runs both the free and premium PHPUnit suites unconditionally by default (`premium-suite-default-test`), and wired `check-pot` into `commands.json` plus an optional `package.json` npm delegation.

This is the last implementation phase before Phase 999 (full-spec review + closure). Its distinctive correctness surface is not a reshape (there is none) but the **integrity of the guard itself**. I ran the guard's behavioural verification live against the running premium stack rather than trusting the handoff: it passes clean, fails on a drift probe naming the stale plugin, never writes the committed baseline, and shares `make-pot`'s recipe. The `.pot` msgid sets are net-zero against the Phase 2 baseline across the entire Phases 3–5 reshape. Scope is exactly contained. No findings survived verification.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `Makefile` | +30/-8 | PASS — `make-pot` refactored to call `bin/generate-pot.sh`; new `check-pot` target regenerates to `mktemp -d`, diffs per-plugin (independent `STALE` tracking, no short-circuit), `trap ... EXIT` cleanup, graceful pro-not-mounted skip. `test` target byte-unchanged. |
| `site/web/app/plugins/section-editor-kit/bin/generate-pot.sh` | +38 (new) | PASS — single source of the extraction invocation (`--ignore-domain --exclude=dist --skip-audit`) + `POT-Creation-Date` normalisation; `set -euo pipefail`, arg-count guard, abs/rel out-path handling, `mkdir -p`. Executable bit set (100755). |
| `.context/praxis/config/commands.json` | +1/-1 | PASS — `"check-pot": "make check-pot"` added to `validation` block; valid JSON. |
| `package.json` | +1 | PASS — optional `"check:pot": "make check-pot"` delegation; pure passthrough, no reimplementation. |

No `Strings.php`, `DocsLinks.php`, `ArrayRegistry`, registry call site, test file, or committed `.pot` was touched. `git diff -- '*.pot'` is empty.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TypeScript touched (Makefile/JSON/shell only) |
| Lint | N/A | No TypeScript touched |
| Tests (`php-test` = `make test`) | PASS | Free suite: 606 tests, 3188 assertions, 1 pre-existing/unrelated skip; premium suite: 281 tests, 1538 assertions; both markers present, aggregate exit 0. No test outcome moved (task adds no PHP source). |
| Build | N/A | No TypeScript touched |
| Browser | N/A | No user-facing UI surface |
| `check-pot` (clean tree) | PASS | exit 0; both plugins reported up to date |
| `check-pot` (drift probe) | PASS | exit non-zero (`make` reports Error 1 → exit 2); named the stale free `.pot`, left pro report intact, printed remediation; committed `.pot` byte-unchanged; green again after probe removal |

All runs performed live against the running premium stack (`SITE=premium`, all containers up), not inferred from the handoff.

## What's Good

- **The guard genuinely guards.** Live-verified on the clean committed tree (exit 0, both plugins) and on a drift probe (a throwaway `__('sek-6-review drift probe', 'section-editor-kit')` under the free plugin) that produced a non-zero exit naming `section-editor-kit/languages/section-editor-kit.pot` as stale while leaving the pro report intact. This is the exact certification Phase 6 exists to produce.
- **The recipe is truly shared, not lockstep-duplicated.** Both `make-pot` and `check-pot` call `bin/generate-pot.sh` with identical parameter signatures. A future flag change happens in exactly one place. This is stronger than the `schema-generation-invariant` minimum bar (byte-identical flag strings with a lockstep comment) — it is architecturally impossible for the two invocations to diverge.
- **Regenerate-to-temp is correct.** `check-pot` regenerates into `$(mktemp -d)` and diffs; the committed baseline is never written in place. `git diff -- '*.pot'` was empty at every checkpoint, including immediately after the drift run. The `trap "rm -rf ..." EXIT` guarantees no temp leak.
- **Per-plugin independent staleness.** A single `STALE` accumulator (not a first-failure short-circuit) means one run reports both plugins' status — a genuinely better operator experience than aborting on the first stale file.
- **Both-suite gate confirmation is accurate.** Independently read `Makefile:101-117`: the free suite runs via a plain `&&` chain, then the premium suite runs unconditionally under default `SITE ?= premium` whenever `../section-editor-kit-pro/tests` exists (it does), with `WP_TESTS_LOAD_SEK_PRO=1` set by the recipe itself — not a user opt-in. The only skip is the graceful directory-not-found branch (fires only under `SITE=free`). No pro `phpunit.xml` was added; the `test` target is byte-unchanged in the diff. The generator's "already correct, no fix needed" claim is true, not a false pass over a real gate.
- **`.pot` net-zero across the whole reshape.** The committed free and pro `.pot` msgid *and* `msgid_plural` sets are byte-identical to the srf-2-2 Phase 2 baseline (commit `94cec64a`). No literal was mangled, dropped, or pulled out of a gettext call across Phases 3–5.
- **AVL discipline held.** A5 was reinforced but correctly left `Pending` (final disposition deferred to the full-spec review); A6's reinforcement was noted without a spurious status change; `git diff -- spec.md` is empty (no narrated-but-absent AVL edit).

---

## Section 1: Code Findings

Issues found in the code changes, categorised by severity and numbered sequentially.

### Critical (C)

None.

### High (H)

None. The four High-risk failure modes the phase brief flags were each disproven live: the guard does not false-pass (drift probe fails), does not false-fail (clean tree passes), does not write the baseline in place (`git diff -- '*.pot'` empty), and the both-suite gate is genuinely unconditional (no opt-in, no pro `phpunit.xml`, target unaltered).

### Medium (M)

None. The recipe is a genuinely shared single source (not two independently-authored invocations that could silently diverge), so the `schema-generation-invariant` Medium risk does not apply. No out-of-scope i18n polish was smuggled in (`git diff` on `Strings.php` is empty; no `/* translators: */` comment or placeholder reorder in the diff).

### Low (L)

**L1 — The srf-2-2 i18n-polish coordination note has fragmented across phases; consolidate the canonical remaining inventory at closure.** The open-note sweep surfaces the same srf-2-2 make-pot audit-warning carry-forward in two forms: the original **23-warning** form (15 free missing-`translators:`-comment, 7 free unordered-placeholder, 1 pro missing-`translators:`-comment) still carrying `(open)` in the Phase 2/4 session files (`session-005.md:70`, `session-012.md:85`, `session-013.md:99`), and a **narrowed pro-only** form (`versionGuardNotice` missing-`translators:`-comment) re-carried through the Phase 5/6 sessions (`session-016.md:40`, `session-017.md:61`, `session-018.md:55`, `session-019.md:56`). All are legitimately still `(open)` — the source fix is byte-changing (a `%s → %1$s` positional-placeholder rewrite changes the msgid and would desync the very baseline the guard now protects) and is owned by a future dedicated i18n-polish task that lies outside this spec's remaining scope (only Phase 999 closure remains). srf-6-1 re-carried the pro form faithfully, exactly as the phase brief instructed. The Low is not a defect in srf-6-1's work: it is a heads-up that the future i18n-polish task inherits a *fragmented* note whose narrowed pro-only tail does not restate the full free-side inventory. **Suggested handling:** at Phase 999 closure, emit one canonical `COORDINATION-NOTE (open):` that restates the complete remaining i18n-polish inventory (re-confirming which of the 15 free + 7 free warnings survive after the reshape, plus the 1 pro warning) so the eventual owner sees the whole scope in one place rather than reconstructing it from seven fragments. Disposition here is **(c) re-carry explicitly** — the note remains correctly open. No review-fix is required this phase.

### Process Observations

#### Common Friction Points

None. All three process reflections (generator, evaluator, documentation) report zero tool friction — every Read/Edit/Write/Bash call succeeded on the first attempt. The generator's single up-front parallel read of the `Makefile`, `scripts/check-schema-freshness.js`, `commands.json`, and both handoff templates gave enough context to author `check-pot` correctly on the first try, passing the clean-tree verification with no invocation/normalisation mismatch — the exact failure mode the task-creation handoff flagged as "the single realistic failure mode."

#### Effective Patterns

- **Pre-flight container-mount check.** The generator grepped `docker-compose.yml` before deciding where to place the shared script, discovering that only `site/` is bind-mounted into `php-cli` — so a repo-root `scripts/generate-pot.sh` would have been invisible inside the container. This prevented a wasted iteration and is why the script lives in the free plugin's `bin/`.
- **Independent evaluator reproduction.** The evaluator re-ran the passing path, the drift probe, and the byte-unchanged `.pot` check itself rather than trusting the generator's evidence, and cross-checked the byte-unchanged `test` target with a single `git diff -- Makefile`. My own independent re-run reproduced all of it.

#### Prompt Improvement Recommendations

One (see Section 3, Recommendation 1): the evaluator prompt's scope-containment wording did not name the factored shared script as an allowed deliverable, forcing the evaluator to write a reconciliation paragraph. Low priority.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**srf-6-1** — prescribed lessons: `schema-generation-invariant`, `premium-suite-default-test`.

- **`schema-generation-invariant` (weight 3, architecture)** — Prescribed as the load-bearing constraint. Self-reported as applied by factoring `.pot` generation + `POT-Creation-Date` normalisation into `bin/generate-pot.sh` invoked identically by both targets. **Code confirms it, and exceeds it:** the lesson's minimum bar is "byte-identical flag strings with a lockstep comment at both sites"; the implementation delivers a single shared script, so the two invocations *cannot* diverge. The clean-tree run producing byte-identical `.pot` on the first attempt is direct evidence the sharing is genuine, not coincidental. Effective — this is the discipline that prevents a false-passing guard.
- **`premium-suite-default-test` (weight 2, process)** — Prescribed as a *confirmation*, not a fix. Self-reported and code-confirmed: the `test` target already runs both suites unconditionally by default; no opt-in gate exists, no pro `phpunit.xml` was added, the target is byte-unchanged. Effective in preventive mode — it kept the generator from spuriously "fixing" already-correct code while still certifying the gate. My live `make test` run confirmed both suite markers and green aggregates.

No lesson was claimed-but-contradicted, and no non-prescribed lesson was violated.

### Suggested Actions

- **Summary sharpening (optional, low urgency) — `schema-generation-invariant`.** The lesson's summary enumerates its generator instances (`generate:schema` → JSON schemas; `generate:tokens` → tokens.json + CSS). srf-6-1 is a fourth, structurally distinct instance: a *shell* generator (`make-pot`/`check-pot` via `bin/generate-pot.sh`) whose committed artefact is a `.pot` file guarded by a Makefile freshness target rather than an npm `check:*` script. Consider appending this instance to the summary so the lesson's generator-agnostic scope reads across the toolchain boundary (Node scripts *and* Make/shell recipes), not only the npm `generate:*`/`check:*` family. No weight change — 3 is right.
- **No weight change — `premium-suite-default-test`.** Applied as pure confirmation with no defect found; weight 2 remains appropriate. Its value here was preventive (no spurious fix), which is exactly what a weight-2 process lesson should do.
- **No new lessons.** The phase surfaced no un-captured pattern. The regenerate-to-temp + diff + never-write-baseline shape is already fully covered by `schema-generation-invariant` and the existing `check:schema`/`check:tokens` precedents.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**srf-6-1** (has `task-creation-result.md`):

- **Prompt effectiveness** — High. The task-creation reasoning identified the single realistic failure mode (a naive `wp i18n make-pot --domain=<x>` invocation that false-passes forever because `self::DOMAIN` is a class constant `--domain=` cannot resolve) and built the generator prompt around "share `make-pot`'s exact invocation + normalisation." The generator produced exactly that, on the first attempt, with no discovery loop. The Mode-B shape (empty `context[]` + annotated runtime-read list, mirroring srf-2-2) was the correct choice — every file needed is a live canonical file better read at runtime than snapshotted.
- **Prompt issues** — One minor gap (below): the *evaluator* prompt's scope-containment clause did not anticipate the new shared script.
- **Template catalogue usage** — Correct across the board: `generator/general.md` (Mode-B), `evaluator/prompt.md` (retargeted middle phase from "verify the artefact" to "verify the guard"), `documentation/standard.md` (not `deviation.md`, correctly — this was well-specified guard wiring with no anticipated surprise, and none occurred).
- **Validations accuracy** — `[php-test]` was correct and complete. The real correctness signal (the `check-pot` behavioural verification) was correctly placed as a first-class evaluator phase rather than a `validations`-array entry, since no canonical command for it exists. The evaluator caught nothing to fix because there was nothing to fix — verified by my independent re-run.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| srf-6-1 | `templates/base/standard-pipeline.yaml` | 5 (Mode-B generator; `schema-generation-invariant` as load-bearing constraint; `premium-suite-default-test` as confirmation-not-fix; evaluator behavioural-verification phase; `documentation/standard.md`) | None structural — generator, evaluator, and documentation handoffs all followed their template shapes; the 5 customisations are prompt-content tuning, not structural overrides |

### Pattern Observations

Single-task phase, so cross-task pattern analysis (customisation candidates, context-removal, optional-step, handoff-format across 2+ tasks) is not applicable. The one signal worth carrying forward is the evaluator-prompt scope wording below.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/evaluator/prompt.md` § the scope-containment / "diff touches ONLY" check (the clause a phase prompt fills with the allowed-files list).
- **Change**: When a task's prescribed lesson mandates *factoring* shared logic (e.g. `schema-generation-invariant`'s "single shared shell function / parameterised recipe"), the scope-containment allow-list must explicitly include the new factored artefact (the shared script/module) as an expected deliverable, not only the files being edited. Add a note: "if a lesson directs factoring, a new shared file is an allowed deliverable, not scope creep — do not flag it."
- **Evidence**: In `srf-6-1/handoffs/evaluator-result-1.md` (Qualitative Review item 4), the evaluator had to write a full paragraph reconciling the new `bin/generate-pot.sh` against the prompt's Phase-3-item-4 wording ("touches ONLY the Makefile... and optionally package.json"), which omitted the very script `schema-generation-invariant` mandates. The evaluator reached the right conclusion (no finding), but the wording forced avoidable reconciliation work and created a momentary apparent contradiction between two clauses of the same prompt.
- **Rationale**: A scope-containment clause that omits a lesson-mandated factored artefact invites a false scope-creep finding; naming the exception once removes the ambiguity for every future factoring task.

---

## Phase 6-Specific Analyses

### check-pot Behavioural Verification Table

The phase's signature artefact — the guard-integrity certification record. All rows verified live against the running premium stack (independent re-run, not handoff-trusted).

| Guard property | Result | Evidence (observed) |
|----------------|--------|---------------------|
| Passes clean (exit 0 on committed tree) | PASS | `make check-pot` on the clean committed tree → exit 0; both plugins reported "is up to date." |
| Fails on drift (non-zero + names stale `.pot`) | PASS | Added throwaway `__('sek-6-review drift probe', 'section-editor-kit')` under the free plugin → `make check-pot` exit 2 (Make's non-zero propagation of the script's `exit $STALE`); output `STALE: section-editor-kit/languages/section-editor-kit.pot does not match a fresh regeneration`; pro report left intact ("is up to date") — no first-failure short-circuit; remediation command printed. Probe deleted → re-run exit 0. |
| Regenerate-to-temp (committed `.pot` byte-unchanged) | PASS | `git diff --stat -- '*.pot'` empty at every checkpoint, including immediately after the drift run. Regeneration targets `$(mktemp -d)`; `trap "rm -rf" EXIT` cleans up. |
| Shares make-pot's recipe (factored, not duplicated) | PASS | Both targets invoke `bash bin/generate-pot.sh <plugin-dir> <domain> <out-file>`. `make-pot`: `... section-editor-kit languages/section-editor-kit.pot`. `check-pot`: `... section-editor-kit "$TMP_DIR/section-editor-kit.pot"`. The one invocation lives in `generate-pot.sh`: `wp i18n make-pot . "$OUT_PATH" --domain="$DOMAIN" --ignore-domain --exclude=dist --skip-audit` + `sed -i "s/^\"POT-Creation-Date:.*/\"POT-Creation-Date: 1970-01-01T00:00:00+00:00\\n\"/"`. True single source. |

### Both-Suite Gate Confirmation

`Makefile` `test` target (lines 108-117), free-then-premium recipe:

```
cd /var/www/html/web/app/plugins/section-editor-kit && \
echo "[make test] Running free-plugin suite..." && \
vendor/bin/phpunit && \
echo "[make test] Running premium-plugin suite..." && \
if [ -d "../section-editor-kit-pro/tests" ]; then \
    WP_TESTS_LOAD_SEK_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../section-editor-kit-pro/tests; \
else \
    echo "[make test] Premium test directory not found — skipping premium suite."; \
fi
```

The premium suite runs **unconditionally by default** under `SITE ?= premium`: the only condition on it is `[ -d "../section-editor-kit-pro/tests" ]` (present under the premium topology), and `WP_TESTS_LOAD_SEK_PRO=1` is set by the recipe itself, not by any user-supplied env var. No opt-in gate; no pro `phpunit.xml` was added; the target is byte-unchanged in the phase diff. Live `make test` aggregate: free = **606 tests, 3188 assertions, 1 pre-existing skip**; premium = **281 tests, 1538 assertions**; both markers present, exit 0. The `premium-suite-default-test` confirmation is accurate.

### Final `.pot` Net-Zero Result

Baseline commit: `94cec64a` (`[srf-2-2] Add make-pot tooling + commit .pot baselines`, Phase 2). Comparison is msgid-SET (and msgid_plural-SET), per-domain, against the current committed `.pot` — location/order churn from the Phases 3–5 reshape is expected and was committed; only a msgid-set change would be a defect.

| Domain | Baseline msgids | Current msgids | msgid SET diff | msgid_plural SET diff | Verdict |
|--------|----------------|----------------|----------------|----------------------|---------|
| `section-editor-kit` (free) | 115 | 115 | empty (exit 0) | empty (exit 0) | NET-ZERO |
| `section-editor-kit-pro` (pro) | 33 | 33 | empty (exit 0) | empty (exit 0) | NET-ZERO |

`diff <(git show 94cec64a:<pot> | rg '^msgid' | sort -u) <(rg '^msgid' <pot> | sort -u)` returned empty for both domains, for both `msgid` and `msgid_plural`. Across the entire Phases 3–5 reshape, no extracted literal was changed, dropped, mangled, or pulled out of a gettext call. This is the spec's closing extraction-integrity certification, and it holds.

### Assumption Validation Log Disposition

- **A5** ("Targeted render coverage — message family — is proportionate") — correctly left **Pending**. srf-6-1 added no render/output coverage (out of scope) and the documentation step explicitly declined to flip it, deferring the final disposition to `srf-review-full`. The both-suite gate confirmation does mean render coverage has been exercised across both plugins at every phase gate — reinforcing signal, not closure. No premature-closure finding.
- **A6 / A1** (make-pot extraction integrity, incl. `_n()` plurals) — reinforced: the freshness guard now makes that integrity *continuously* testable on every `check-pot` run. The documentation step noted this without a status change; a new row is not required. This is genuine added signal for the full-spec review.
- **spec.md audit**: `git diff -- spec.md` is empty — no AVL row was narrated-but-absent. The documentation handoff's AVL walk (all six rows, no change) matches the on-disk state.

### Open Coordination-Note Sweep Disposition

`rg 'COORDINATION-NOTE \(open\)'` across the spec's progress + tasks surfaces the single srf-2-2 i18n-polish carry-forward, in two forms (the 23-warning original in Phase 2/4 session files; the narrowed pro `versionGuardNotice` re-carry in Phase 5/6 session files). **Disposition: (c) re-carry explicitly.** The source fix is byte-changing and would desync the baseline the guard now protects; its owner is a future dedicated i18n-polish task outside this spec's remaining scope (only Phase 999 closure remains). srf-6-1 re-carried the pro form faithfully and did not spuriously flip it closed — correct. With both reshapes complete and the freshness guard in place, the note is a clean hand-off. The fragmentation of the note across phases is captured as **L1** above (consolidate the canonical remaining inventory at closure). No token is flipped by this review.

---

## Recommendation: APPROVE

Phase 6 delivers exactly what it was scoped to deliver, and it delivers it correctly. The `check-pot` guard is certified live on all four guard properties — passes clean, fails on drift (naming the stale plugin, no short-circuit), never writes the committed baseline, and shares `make-pot`'s recipe through a genuine single source. The both-suite `make test` gate is confirmed unconditional (606 + 281 tests green, no opt-in, no pro `phpunit.xml`, target unaltered). The `.pot` msgid sets are net-zero against the Phase 2 baseline across the entire reshape — the spec's closing extraction-integrity certification holds. Scope is exactly contained (Makefile, the factored script, `commands.json`, `package.json`; no source, test, or `.pot` touched), the AVL was handled without premature closure, and no out-of-scope i18n polish was smuggled in.

The only finding is **L1**, a non-blocking heads-up to consolidate the fragmented srf-2-2 i18n-polish coordination note at Phase 999 closure for the benefit of the future i18n-polish task — it requires no review-fix this phase and the note remains correctly open. The two Section 2/3 suggestions (broaden `schema-generation-invariant`'s summary to name the shell-generator instance; add a factoring-exception note to the evaluator prompt's scope-containment clause) are low-priority template/lesson polish for the catalogue owner, not blockers.

No Critical, High, or Medium findings. Approve, and proceed to the Phase 999 full-spec review.
