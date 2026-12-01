# Review-Fix Result — srf-review-full (Full-Spec Review)

**Verdict routed in:** Decision 1 = REQUEST_CHANGES (fix ALL findings, no Low skipped);
Decisions 2 & 3 approved as-is.
**Outcome:** all three Low findings remediated (L1 + L2 by edit, L3 verified already-satisfied);
Decision 2 lesson broadening and all three Decision 3 template edits verified already-landed at
HEAD (applied by the Phase 2/5/6 review-fixes the full-spec review endorsed). Both mechanical
gates re-run green. **Re-review recommended** (PHP source + test touched via L2).

---

## Findings Addressed

| Finding | Severity | Disposition | What changed |
|---------|----------|-------------|--------------|
| **L1** — AVL row A5 still `Pending` in `spec.md` | Low | **Fixed (edit)** | `spec.md:50` A5 row → `Confirmed` (see below). |
| **L2** — getter `WP_DEBUG`-false branch never executed under test | Low | **Fixed (edit)** | `isDebug()` seam on the trait + covering test (see below). |
| **L3** — composer-alias `make-pot` timestamp non-normalisation | Low | **Already satisfied at HEAD** | Both `composer.json` aliases already pin the `1970-01-01` sentinel (see below). |

---

## L1 — A5 durable disposition (`spec.md`)

Rewrote the A5 Assumption Validation Log row (`spec.md:50`):
- **Current Status**: `Pending → Confirmed`.
- **Validated When**: `Phase 4 (srf-4-1, srf-4-2) + srf-review-full closure`.
- **Validation Method**: appended the closing proportionate-coverage audit (23 `Strings::get(`
  references across the four message-family test files at HEAD).
- **Outcome**: rewritten to the `Confirmed` disposition — the ~11 targeted composed-output
  assertions cover the one surface family the spec named as the coverage gap
  (permission/capability/security/error/notice, the 93 escaped-echo blank-UI hazard), with two
  backstops for the remaining ~125 surfaces: (a) the strict getter's loud-on-missing behaviour
  and (b) the `.pot` msgid-set net-zero. Confirmed (not Refined — the targeted approach held; no
  exception forced). Notes the residual getter-internal branch item (L2) as tracked separately,
  not reopening A5.

`git diff -- spec.md` A5 row now leads `| A5 | Targeted render coverage (message family) is
proportionate | Assumed (medium) | Confirmed | Phase 4 (srf-4-1, srf-4-2) + srf-review-full
closure | …`.

---

## L2 — getter test seam + covering test

**`packages/sek-core/src/Support/ArrayRegistry.php`**
- Extracted `protected static function isDebug(): bool { return defined('WP_DEBUG') && WP_DEBUG; }`.
- Changed the unknown-key branch from `if (defined('WP_DEBUG') && WP_DEBUG)` to
  `if (static::isDebug())`. Late static binding makes the predicate overridable per registry; the
  default reads `WP_DEBUG`, so **production behaviour is identical** — throw under debug, else
  `error_log` + return `$key` sentinel. The loud-on-missing contract is unchanged (not weakened).
- Trait class docblock updated to mention the `isDebug()` seam.

**`site/web/app/plugins/section-editor-kit/tests/Support/ArrayRegistryTest.php`**
- Added `ArrayRegistryNonDebugFixture` — uses the trait, overrides `isDebug()` → `false`.
- Added `test_unknown_key_logs_and_returns_key_sentinel_when_not_debug` — redirects `error_log`
  to a temp file, asserts `get('missingKey')` returns `'missingKey'` (the visible sentinel, never
  a silent empty string) **and** that the miss is logged (`Unknown registry key: missingKey`).
- Replaced the stale "verified by inspection only / PHP cannot redefine the constant" block
  comment with a note that the branch is now reached via the fixture's `isDebug()` override.

Both arms of the loud-on-missing behaviour now execute under test (the throwing arm via the
existing WP_DEBUG-true fixture; the log-and-sentinel arm via the new non-debug fixture).

---

## L3 — composer-alias timestamp (already satisfied at HEAD)

The review's L3 claim ("composer make-pot in both plugins is a bare `wp i18n make-pot … --skip-audit`
with no `sed` normalisation") is **stale**. At HEAD both plugin aliases already normalise:

- `site/web/app/plugins/section-editor-kit/composer.json:38`
- `site/web/app/plugins/section-editor-kit-pro/composer.json:32`

Both append `&& sed -i 's/^"POT-Creation-Date:.*/"POT-Creation-Date: 1970-01-01T00:00:00+00:00\n"/'`
— byte-identical (same sentinel, same replacement) to the shared `bin/generate-pot.sh:38` that
`make-pot`/`check-pot` use. Added at the Phase 2 review commit `0cccddaf` (originally flagged as
Phase 2 L1). A contributor regenerating via `composer make-pot` therefore already pins the same
`1970-01-01` header the guard's path uses. No edit made — an edit would be a no-op. (The unrelated
`themes/sage` `translate:pot` script is a different theme, out of scope for this spec.)

---

## Decision 2 — Lesson broadening (already landed at HEAD)

`schema-generation-invariant` (w3) summary already names the shell-generator instance. Verified:
- `lessons/index.yaml:129` summary already reads "the shell/Make instance `make-pot`/`check-pot`
  via `bin/generate-pot.sh` → committed `.pot` under a Makefile freshness target" and the srf-6-1
  toolchain-boundary generalisation ("spanning Node scripts AND Make/shell recipes").
- `lessons/schema-generation-invariant.md` carries the full "Fourth successful application —
  srf-6-1" paragraph and the "When it applies" shell/Make bullet.

Landed by srf-6-review (session-020). No weight change (3). The flagged-only "strict-getter
non-throwing branch" lesson candidate was **NOT authored**, per Decision 2 (index only on a
second instance).

---

## Decision 3 — Template catalogue (all three already landed at HEAD)

All verified in place (applied by the Phase 5/6 review-fixes the full-spec review endorsed):
1. `templates/generator/refactor.md:130-132` (Registry-Reshape Sub-Variant) — cites the
   predecessor handoff "**by lookup** — the latest `generator-result` entry in the predecessor's
   `handoffs/index.yaml`, or the highest-numbered `generator-result-*.md` from the iteration Glob
   … never a hardcoded … literal".
2. `templates/evaluator/prompt.md:45` (completeness-sweep) — notes a registry documenting its own
   `get()` in its docblock inflates the raw `Strings::get(` count above the call-site count by the
   number of docblock examples; the count is advisory, not an exact equality gate.
3. `templates/evaluator/prompt.md:924` (scope-containment allow-list) — "Factoring exception — a
   lesson-mandated shared artefact is an allowed deliverable, not scope creep", naming
   `bin/generate-pot.sh`.

**`templates/composition-diagram.md` sync**: reviewed, no changes needed — no template file was
added, renamed, or removed; all Decision 3 items are pre-existing in-place clause edits.

---

## Mechanical Gates (re-run after edits)

**`make test`** (both suites, stack already up under default `SITE=premium`) — **exit 0**:

| Suite | Result |
|-------|--------|
| Free (`section-editor-kit`) | `Tests: 607, Assertions: 3190, Skipped: 1` (was 606/3188 — new L2 test adds +1 test / +2 assertions; the 1 skip is pre-existing and unrelated) |
| Premium (`section-editor-kit-pro`, `WP_TESTS_LOAD_SEK_PRO=1`) | `OK (281 tests, 1538 assertions)` — unchanged |

**`make check-pot`** — **exit 0**. Both plugins "is up to date." `git diff -- '*.pot'` empty (the
L2 change touches no gettext literal). Guard shares `bin/generate-pot.sh` with `make-pot`.

---

## Constraints Honoured

- **Did NOT** touch `.context/praxis/specs/active.yaml` or `completed.yaml` — the
  `active → completed` migration remains `srf-final`'s job.
- **Did NOT** run `git commit` — the orchestrator commits.
- **Did NOT** regenerate or hand-edit any committed `.pot`.

---

## Recommendation

Re-review recommended (L2 touched PHP source + tests). Confirm: (1) getter production behaviour
unchanged and both loud-on-missing arms covered; (2) both suites green + `.pot` byte-unchanged;
(3) A5 row reads `Confirmed`. Then proceed to documentation, then `srf-final`.
