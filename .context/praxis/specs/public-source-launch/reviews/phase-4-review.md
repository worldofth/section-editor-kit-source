# Code Review: public-source-launch - Phase 4: Public source snapshot

## Summary

Phase 4 built the export tooling, gated it, wrote the public README and the publish chapter, and published the first public source snapshot. The snapshot is `worldofth/section-editor-kit-source` at commit `b036539528e4ecc9933be7c71c31263fa5fa4be5`, tree `a1efd7630436733c7617ae040e092fc11f6536bd`. Eight tasks ran: four as planned (psl-4-1 to psl-4-4) and four inserted mid-phase by maker decision (psl-4-1a, psl-4-2a, psl-4-2b, psl-4-2c). The eight commits are `2a03a11d`, `4298ff54`, `82b415f0`, `0755e0de`, `72fc9c98`, `e0470c7a`, `4b7104c3` and `c5afd82d`.

**Most of the machinery holds up when re-run independently:**

- All five gates are green today: type-check, lint, Vitest (137 files, 3611 tests), `check:prefix`, and `export:source --dry-run`.
- The published tree equals psl-4-4's rehearsal tree, and the published repo shows one Verified noreply commit with J2's settings.
- Every path that differs between the published clone and today's stage (18 of them) is explained by one record commit, `c5afd82d`.
- Every D12 exclusion is absent from the clone.
- The transforms are correct by content.
- I re-derived the `dist/` comparison myself, with a negative control. It is byte-equal over 36 files.
- 13 privacy mutants, 6 classification and transform mutants, 3 ignore-parity mutants and 3 dist-compare mutants all behaved as written down beforehand.

**C1 (Critical): the published snapshot contains the maker's account email address.** It is a personal webmail address, and it appears in 9 included files. These are archived praxis records whose "Decided by: human (...)" lines carry it.

- The privacy scan did not catch it, because the address is not one of its value sources. The export inventory recorded the maker's webmail address as "Not found anywhere" (`public-source-export-inventory.md` §8), so the privacy value list was built without it.
- The verifier's shape sweep had no webmail pattern either.
- I confirmed the hits with the export's own in-process scanner. I added the address as a scratch source in a scratch env file, which was deleted afterwards. The result was 9 files in the published clone and the same 9 in today's stage.
- The address is not written anywhere in this report.

**H1: D15's "a path added since the last run fails closed until classified" is not what the export does.** Most include rules are directory prefixes, so a new file under `scripts/`, `src/` or `.context/praxis/specs/` ships without anyone classifying it. A planted `scripts/package-pro-v2.mjs` is included silently. The chapter, the manifest header and `commands.json` all state the opposite.

**M1: A5's `Refined` status ("the list was complete for the include set") is contradicted by C1.**

Six Lows follow.

Recommendation: **BLOCK**. The human decides C1 first and alone.

## Changes Overview

The phase base is `242c855a` (task creation). The phase head is `c5afd82d`. The out-of-pipeline sweeps are all empty (exit 1):

- the monorepo: `git log --oneline 2a03a11d~1..HEAD | rg -v '\[psl-'`, and the same sweep over the spec-owned paths;
- `docs-site` and `marketing-site`: no commit since 2026-11-27. No Phase 4 task committed in either nested repo.

| File | Changes | Assessment |
|---|---|---|
| `scripts/export-source.mjs` | +2069 (new; psl-4-1, psl-4-2) | PASS for the code. The behaviour under H1 is a wording and design gap, not a code defect. |
| `scripts/export-source.test.ts` | +1432 (new) | PASS |
| `scripts/export-source.manifest.yaml` | +432 (new) | WARN: H1 (header claim), L3 (stale `key_source`) |
| `scripts/check-prefix-sweep.mjs` / `.test.ts` | +36/-6, +99/-6 | PASS (free-only skip; `release-source` in `DOMAIN_ROOTS` and `FREE_ONLY_OPTIONAL_ROOTS`) |
| `scripts/check-package-pro.mjs` / `.test.ts` | +16/-5, +30 | PASS (`readEnvValue` export; both files excluded from the export) |
| `scripts/prefix-rename/allowlist.yaml` | +6/-2 | PASS |
| `package.json`, `package-lock.json` | +6; +17/-17 | PASS (scoped `overrides`; flag-only lock hunks; `dist/` unchanged) |
| `src/integrations/yoast/index.test.ts` | +62/-25 | PASS (test-only; the bundle is byte-identical, `dist_equal: yes`) |
| `demo-content/images/gallery-03.jpg` (+ archive copy), both `manifest.yaml`, `includes/DemoImporter.php` | binary; +2/-2 ×2; +1/-1 | PASS (Picsum 1059; both copies have the same sha256) |
| `.claude/skills/agent-browser/*` (4 files) | +5 | PASS (Apache-2.0 §4(b) notices) |
| `release-source/README.md` | +139 | PASS |
| `release-source/THIRD-PARTY.md` | +264 | PASS |
| `operations/publish-source.md` | +319 | WARN: H1 (`:316`), L1 (`:155`) |
| `operations/accounts.md` | +48 | WARN: L2 |
| `operations/README.md` | +6/-4 | PASS (the table equals both frontmatters) |
| `.context/praxis/config/commands.json` | +6/-4 | WARN: H1 (the `notes["export-source"]` D15 clause) |
| `.context/praxis/diagrams/architecture/release-pipeline.md` | +24/-2 | WARN: L5 (render owed; one node label) |
| `.context/praxis/specs/public-source-launch/spec.md` | A2, A5, A6 rows | FAIL: M1 (A5) |
| `progress/session-031.md` | new | WARN: L4 |
| 9 archived records, unchanged by Phase 4 but published by it | n/a | FAIL: C1 |
| Spec records (`.context/praxis/specs/public-source-launch/`) | 116 files, +7931/-57 | PASS apart from M1 and L4 |

## Validation Results

The gates ran sequentially on 2026-12-01 at HEAD `c5afd82d` with a clean tree. Each exit code was read off its own command, and the logs are in the review scratchpad.

| Check | Status | Notes |
|---|---|---|
| Type-check | PASS | `npm run type-check` exit 0 |
| Lint | PASS | `npm run lint` exit 0 |
| Tests | PASS | `npm run test -- --run` exit 0. 137 files, 3611/3611. Equal to psl-4-2's recorded 137 / 3611. psl-4-3 and psl-4-4 added no tests. |
| check:prefix | PASS | exit 0, `clean: 0 hits (1040 files scanned, 31 binary skipped)`. The recorded counts were 1038 at psl-4-2 and 1039 at psl-4-3. Each +1 is a domain file committed by the next commit: `release-source/THIRD-PARTY.md` in `e0470c7a`, then `operations/publish-source.md` in `4b7104c3`. |
| export:source (validation token) | PASS | `npm run export:source -- --dry-run --keep-stage` exit 0. See the lines below. |
| Build | PASS | The gate's own `build_free: exit 0 (7.6s)` in a fresh clone. The monorepo build is not a separate validation in this phase. |

Every value line printed by today's dry run:

`files: 18453` · `tree: 8d127f22…2aa0d6` · `included: 18450` · `excluded: 3097` · `unclassified: 0` · `derived: completed.yaml, .gitignore, .claude/CLAUDE.md, .frameworks/README.md, LICENSE, README.md, THIRD-PARTY.md` · `dangling_targets: 37` · `dangling_refs: 2031` · `privacy:` all ten sources `=0` · `privacy_files: 18453` · `privacy_classes: md 13278, yaml 2966, png 1072, … sh 18 …` · `privacy_inflated: zip entries 185, png compressed chunks 0, woff2 streams 3, gzip streams 0` · `git_tree: 78a0c5b7a104e07fbcc489285265a905146ab822` · `tracked: 18453` · `executables: 10` · `ignore_parity: probes 26; all as expected` · `npm_ci: exit 0 (9.8s)` · `build_free: exit 0 (7.6s)` · `reference_zip_sha256: 5c5346f7…a61842; equals manifest: yes` · `dist_files: 36` · `dist_reference_files: 36` · `dist_equal: yes`.

**Today against psl-4-4's record**, which was taken at `4b7104c3`: files 18442, tree `a000d94b…`, git_tree `a1efd763…`, dangling 37 / 1989.

- **Files: +11**, all from `c5afd82d`: `session-032.md` plus the ten new `psl-4-4/handoffs/` files. The md class went up by 10 and the sh class by 1 (`rehearse-publish.sh`, not executable, so executables stay at 10).
- **Dangling refs: +42.** The new psl-4-4 records name excluded paths.
- **Tree and git_tree** moved by the same commit (see Appendix B row 6).
- **`excluded: 3097`** equals 3096 non-derived exclusions plus the monorepo `README.md`, and is unchanged since `c5afd82d`. That commit's three `operations/` edits are to excluded files.

---

## What's Good

- **The export is index-based and fails closed where it claims to:**
  - one `git checkout-index` per repository;
  - a blob-id and mode re-check of every staged file;
  - transforms located by content, failing on a missing or repeated anchor;
  - a hard-exclude guard for `.env`, `.log`, `vendor` and `node_modules`;
  - a stage path asserted to be outside the repo before and after creation.

  My mutants confirmed the anchor, the duplicate-entry and the hard-exclude refusals (T1, T2, C5).
- **The privacy scanner opens containers instead of trusting a byte scan.** My 13 planted cases each did what the header says: plain, case-folded, UTF-16BE, percent, base64@1, a deflated ZIP entry, PNG `zTXt`, gzip, a value in a path name (with the segment redacted), PDF fail-closed with exit 2, and the two stated unread classes (HTML entities, pixel data). No planted value was printed.
- **The published repo equals the rehearsal by identity-independent values:**
  - tree `a1efd763…` in the rehearsal, in Block D and in my anonymous clone;
  - one commit with no parent, an SSH `gpgsig` header, and GitHub `verified=true reason=valid`;
  - noreply author and committer.

  Lesson `rehearse-by-identity-independent-values` worked as intended. psl-4-4 also kept `pre_gate_commit: none`, so `e_head` did not move before Block E.
- **The reproducibility claim is checkable by an outsider.** My own download (one redirect, 200, sha256 equal), my own strip (`*.map`, `vite.svg`, `sprites/test-icons.svg`, the trailing `sourceMappingURL` line) and `diff -rq` over 36 files gave exit 0 once the empty directory left by my own deletion was removed. A one-byte change in a scratch copy was reported (`AddressField-IohS6fSv.js`).
- **The README traces cleanly:**
  - 23 unique relative links, all present in the clone;
  - 4 absolute links, all HTTP 200;
  - every `make` target, `npm` script, `.nvmrc` and Playwright project it names exists;
  - no em dash, and 0 of the rulebook's 19 banned terms;
  - no excluded path, private repo name, wp.org or Freemius detail.
- **Inserted siblings kept the phase honest.** psl-4-1a removed a six-month-old `--legacy-peer-deps` workaround with a scoped `overrides` entry (the `dist/` tree hash is equal under both lockfiles). psl-4-2c fixed a leaked real `setInterval` by test isolation only, so the bundle stayed byte-identical to 1.0.1.
- **The maker gate ran the Docker proof from an export clone, not the monorepo:**
  - PHPUnit 942 tests / 8403 assertions, 1 skipped (`free-stack-logs/make-test.log:42-43`, read on disk by this review);
  - `spot-check-free` 25 passed, 2 skipped;
  - the dev site restored.
- **Register discipline held under load.** Every inbound note to a Phase 4 task is closed or re-addressed with evidence, and the 12 psl-4-4 closures are counted by the state prefix.

---

## Section 1: Code Findings

### Critical (C)

**C1. The maker's account email address is public in snapshot `b0365395`, in 9 included files.** It is a personal webmail address, the address of the account this session runs under. The value is not written anywhere in this report or its handoff.

- **Where.** Each hit is a "Decided by: human (…)" or "reviewer: human/…" line in an archived praxis record:
  - `.context/praxis/specs/archive/wordpress-integrations/tasks/wpi-1-review/handoffs/human-decision-result-1.md:4`
  - `.context/praxis/specs/archive/wordpress-integrations/tasks/wpi-2-review/handoffs/human-decision-result-1.md:4`
  - `.context/praxis/specs/archive/brand-creation-framework/tasks/bcf-2-review/handoffs/human-decision-result-1.md:4`
  - `.context/praxis/specs/archive/automated-e2e-tests/tasks/e2e-7-review/handoffs/human-decision-result-1.md:3`
  - `.context/praxis/specs/archive/discovery-framework-v2/tasks/df2-1-review/handoffs/human-decision-result-1.md:4`
  - `.context/praxis/specs/archive/discovery-framework-v2/progress/session-002.md:37`
  - `.context/praxis/specs/archive/field-type-coverage-audit/tasks/ftc-8-review/handoffs/human-decision-result-1.md:5`
  - `.context/praxis/specs/archive/field-type-coverage-audit/tasks/ftc-8-review/handoffs/review-fix-result-1.md:5`
  - `.context/praxis/specs/archive/config-editor-fixes/tasks/cef-review-full/handoffs/human-decision-result-1.md:4`
- **How it was found.** A self-match-proof shape sweep over the anonymous clone of the published repo. The patterns are built from fragments at run time, with one planted dummy per pattern in a hidden control path, and every control hit. The sweep found webmail-shaped addresses in 16 files. An in-process classifier then printed counts only, never an address:
  - 7 of the 16 are third-party package-author addresses in `composer.json` and `composer.lock` files, plus one example address in the agent-browser skill. All are accepted.
  - 9 hold the maker's account address.
- **Confirmation.** I ran the export's own `privacyScanDirectory()` with the address and its local part as two scratch `EXPORT_PRIVACY_VALUES` items, held in a scratch env file that was deleted afterwards. The result was `EXPORT_PRIVACY_VALUES#1=9, #2=9` over the published clone (18442 files) and the same 9 paths over today's kept stage (18453 files). The local part occurs nowhere else.
- **Why the gates passed.** The scan knows only its listed values, and the maker's webmail address was not listed: inventory §8 records "Your gmail address | Not found anywhere". That claim was wrong. A likely cause is a search that skipped hidden directories, a pitfall the inventory itself names in its opening.
  - psl-4-4's verifier shape sweep (`verify/prompt.md:70-73`) had patterns for tokens, private keys and the maker's personal domain, but none for webmail.
  - The psl-4-3 evaluator's sweep had the same gap.
  - The scan behaved exactly as A5's Outcome says ("finds only the values it is given"). The defect is in the value list, which is a completeness contract built from an inventory's "not found".
- **Exposure.** The repo was pushed at 2026-12-01T13:37:26Z. It is public, but no site links to it yet: psl-5-2 adds those links.
- **Fix. A human decision, presented first and alone. The value is public, and no rewrite of the kept repo is in scope.** The options:
  1. **Accept** the address as public. Record the acceptance in `spec.md` (A5 Outcome) and add the address to the scan's list anyway, so later snapshots are checked against it deliberately.
  2. **Redact and re-snapshot** (task-creating, as fractional Phase 4.5):
     - replace the address in the 9 lines with a non-identifying form such as `human (maker)`;
     - the maker adds the address to `EXPORT_PRIVACY_VALUES` in the root `.env`, so the scan fails closed on it from then on;
     - publish a second snapshot through `publish-source.md` A to F. Its Block C takes the existing-working-copy branch, which no run has followed yet.

     The tip is then clean, but commit `b0365395` stays reachable in the repo's history.
  3. **Remove the published commit.** This is outside every chapter: deleting and recreating the repo, or lifting `main-protect` to replace `main`, conflicts with D11's "one initial snapshot plus one per re-export" and needs its own task and the maker's explicit go.

  GitHub may cache or index the commit whichever option is chosen.

### High (H)

**H1. "A newly tracked path fails closed" (spec D15) is claimed, but holds only for paths outside every rule.**

- **The claim.** Three places state it:
  - `operations/publish-source.md:316`: "A path added to the monorepo, or to either nested site, since the last run stops the export with `unclassified:` above zero until `scripts/export-source.manifest.yaml` classifies it";
  - `scripts/export-source.manifest.yaml:21-22`: "D15: a path added since the last run fails closed until it is classified here";
  - `.context/praxis/config/commands.json` `notes["export-source"]`: "(D15: new paths fail closed until classified)".
- **The behaviour.** The rules include `scripts/`, `src/`, `tests/`, `plans/`, `.claude/`, `.frameworks/`, `.context/discovery/`, `.context/praxis/research/`, `.context/praxis/specs/` and both sites as directory prefixes, with exact-path or narrow `except` carve-outs. So any new path under those prefixes is classified `include` automatically. My mutants against the real manifest (`classifyAll`, with expectations written first):
  - C1: a new top-level `newtop/new-file.md` gives `unclassified 1`, as claimed;
  - C3: a new `scripts/package-pro-v2.mjs` gives `include 1` and ships;
  - C2 and C4: a new file under `src/` or a new archived spec also ships silently.
- **Impact.** A new Pro-only script, a new personal discovery session or a new jobs-like plan under an included directory would reach the public repo at psl-6-5's re-export, or at the successor's, with no classification step. The privacy scan backstops only listed values (see C1). That is the review's own REQUEST_CHANGES case: a gate that passes a planted violation it claims to catch.
- **Fix. Choose one:**
  - **(A), recommended, chapter and wording only.**
    - Correct the three statements to say what the code does: an unclassified path fails closed; a path under an existing rule takes that rule's class.
    - In `publish-source.md` Block D step 2, after `add -A`, write `git -C "$wc" diff --cached --name-only --diff-filter=A` to `$tmp/added.txt`, then print its count and its first 200 lines.
    - Make the Pass require the maker to read every added path and stop (classify it `exclude` in the manifest, commit, restart at Block A) if any is not meant to be public.
    - Mirror the same listing in Block B, against the source working copy's `HEAD` tree when one exists.
  - **(B), script-level baseline.** In publish mode, diff the stage path set against the working copy's `HEAD` tree. Print `new_paths: <n>` and write the list to `build/export-source/new-paths.txt`, with a test, and have Block D's Pass require the list to be read.

  Either option also needs the `commands.json` note corrected. Neither changes the snapshot tree, because the tooling is excluded.

### Medium (M)

**M1. A5's `Refined` status is not supported once C1 is known.** `spec.md:96`, the A5 row, says "for the values the scan is given, the list was complete for the include set". The assumption under test is that the value list "covers every personal or secret value left in the include set" (`spec.md` What We're Assuming). C1 is a counterexample: a maker address that is absent from the list and present in 9 included files.

- **Fix.** Flip A5 to `Invalidated`, the lifecycle status for "evidence contradicts assumption, requires plan change". Keep `Validated When` at `Phase 4 (psl-4-4; counterexample at psl-4-review)`.
  - Validation Method gains this review's in-process re-scan: the account address as an added scratch source, 9 hits in the published clone and the same 9 in today's stage.
  - Outcome names:
    - the cause: inventory §8's "not found" narrowed the list, and no shape sweep covered webmail;
    - the C1 remedy the human chose;
    - the two existing limits, kept.

  If the human accepts the address as public (C1 option 1), `Refined` with the counterexample written into the Outcome is the honest alternative. Either way the row must name the counterexample.

### Low (L)

**L1. `operations/publish-source.md:155` still says "No branch of this block has run yet."** psl-4-4 ran Block C's first-run branch (`execute-result-1.md` Block C, second attempt). The frontmatter already says so (`unrun_blocks: [C]` because only the existing-working-copy branch is unrun).

- **Fix.** Replace the sentence with "The first-run branch ran at psl-4-4 (2026-12-01); the clone and existing-working-copy branches have not run yet." This follows lesson `runbook-corrections-follow-the-record`.

**L2. `operations/accounts.md` has three small reconciles.**

- **(a)** `:8` still says "the four-repo map", and its opening list of blocks omits J2. `operations/README.md` renamed the section "The repositories" at psl-4-3. Change it to "the repository map" and add "the public source repo (J2)" after "the public plugin repo (J)".
- **(b)** J2's Pass paragraph (`:519`) says the pre-creation 404 "is the expected result today". The repo now exists. Change it to "before the repo exists the first check stops with a 404".
- **(c)** Add one sentence to J2's Pass: "Right after creation the anonymous API can answer 404 for about a minute while the repo is already reachable over SSH; wait a minute and re-run the Pass before reading a 404 as 'not public'." The evidence is psl-4-4's `execute-result-1.md` J2 section.

**L3. Stale privacy data in `scripts/export-source.manifest.yaml:378-379` and `:393`.** The comment says "the site/.env key names come from the tracked site/.env.example", and `site_env.key_source: site/.env.example` is set. The code reads the key names from `site/.env` itself (`readPrivacySources`, `envKeyNames(readFileSync(siteEnvPath))`), and no code reads `key_source`: `validatePrivacySection` ignores it, and `rg -n key_source scripts/` finds only the manifest line. The code's behaviour is the safer one.

- **Fix.** Delete `key_source`. Reword the comment: "the key names are read from site/.env itself in process; a key in neither list fails closed (`site/.env.example` is where the list was first drawn from)."

**L4. `progress/session-031.md:28` says "so the logs are staged with the handoffs".** The 19 `handoffs/free-stack-logs/*.log` files are untracked: the root `.gitignore:3` rule `*.log` ignores them (`git check-ignore -v` confirms). The PHPUnit and Playwright evidence that `maker-review-result-1.md` and session-031 cite therefore exists only on the maker's disk. I read `make-test.log:42-43` and `playwright.log` there today, and they agree with the record. Force-adding the logs is not an option: the export's hard-exclude guard refuses any included path whose name ends `.log` (exit 1).

- **Fix.** Edit `session-031.md:28` to say "The 19 step logs are in `handoffs/free-stack-logs/` on the maker's disk, untracked: `.gitignore:3` (`*.log`) ignores them, and the export's hard-exclude guard would refuse a tracked `.log`. Their key lines are quoted in `maker-review-result-1.md`."

**L5. `.context/praxis/diagrams/architecture/release-pipeline.md` needs one label fix and a render.**

- **Label.** The `srcexp` fence (the psl-4-4 documentation step) reads cleanly: nine nodes in one chain, one dashed edge from the existing `M_PUBLISH`, and four `class` lines using defined classDefs (`artifact`, `build`, `gate`, `publish` at `:224-228`). But node `SRC_PRIVACY` says "ten value sources read from the environment and site/.env", and the sources are read from the root `.env` file and `site/.env`. Change it to "read from the root .env and site/.env".
- **Render.** The fence has never been rendered. The orchestrator's attempt was denied by the classifier, so the maker owes it, or the main thread on a later try: `npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/release-pipeline.md -o <scratch>/release-pipeline.svg`, recording the exit code in the review-fix result. This review did not run it, as the template requires.

**L6. Stale peer-dependency guidance in `.context/praxis/templates/generator/general.md:308-319` and `.context/praxis/templates/composition-diagram.md:862`.** Both name `@wordpress/e2e-test-utils-playwright@1.45.0` against `@types/node@^20` as the canonical case for retrying with `--legacy-peer-deps`. psl-4-1a's scoped `overrides` entry made plain `npm ci` and `npm install` work, so the canonical example now misleads a generator into adding a flag.

- **Fix.** Rewrite the canonical example as resolved: "this project pins the e2e helpers' `@types/node` peer through a scoped `overrides` entry (psl-4-1a); prefer a scoped override to `--legacy-peer-deps`". Update the composition-diagram sentence to match. This closes `[psl-4-1a → psl-4-review]` (`session-032.md:87`).

### Observations (no action)

- **O1. The deviation budget.**
  - Phase 4 added no budget-counted deviation. `meta.deviation_tracking.current_count` stays 12. `sanctioned_count` went from 7 at psl-3-review to 9: psl-4-1 D1 (the jobs ignore lines kept) and psl-4-3 D1 (the orchestrator ran `free-stack.sh` under the standing instruction), both `pre_approved: true`.
  - Four uncounted, non-sanctioned entries exist: psl-4-1 D2 (withdrawn at iteration 2), psl-4-2c D1, psl-4-2 D1 and D2. I agree that none is budget-counted, because each changes how the same thing was evidenced, not what was delivered.
  - Recomputed from the entries: counted 12, pre-approved 9. They reconcile.
  - **The trigger "three or more tasks deviate from plan" fired by the literal count** (4 tasks carry recorded deviations), plus four inserted tasks. Excluding sanctioned and withdrawn entries, 2 remain. No re-plan follows from the deviations themselves. The plan change this phase needs comes from C1 and H1, not from the deviation count.
- **O2. The test seam `gates` in `exportSource()`** (`[psl-4-2 → psl-4-review]`) is test-only. The CLI never passes it, the real runs did not use it, and the script is private (excluded). Keep it.
- **O3. Seven needle forms with ASCII case folding** (`[psl-4-2 → psl-4-review]`) are the intended contract, documented in the header. My P2 mutant shows the folded form is load-bearing for capitalised addresses. Keep it.
- **O4. Fail-closed privacy checks stop at the first failure.** This cost the maker three rounds at psl-4-2. A one-pass report would save a round the next time a new `site/.env` key appears. It is a design improvement, not a defect; Section 3 Rec 5 carries the template side.
- **O5. The dev database password fallback** in the included `scripts/worktrees/wp-setup.sh:64` is a dev literal that the README itself publishes as the compose default. A5's Outcome records it. With `DB_PASSWORD` in `not_scanned` by maker decision, no further note is needed.
- **O6. The base64url wording** in the script header is conservative. A5's Outcome already carries the precise form ("where the value's base64 holds `+` or `/`"). Leave the header.
- **O7. The demo image refetch pin** (`[psl-4-2b → psl-4-review]`). The committed bytes are the source of truth, and the manifest's Picsum URL is provenance. I re-fetched `picsum.photos/id/1059/info` and `/1015/info` today, and both still link the cited Unsplash pages. No standing refetch gate is needed.
- **O8. `stopReadyPoll` is not reachable from tests** (`[psl-4-2c → psl-4-review]`). It needs no change now. Any edit to `index.ts` changes `dist/` and rides the next free release.
- **O9. The agent-browser files lack a final newline** (`[psl-4-2a → psl-4-review]`). `THIRD-PARTY.md` states it. It does not bear on Apache §4(b). Leave it.
- **O10. The dangling-link mention rule** reads repo-relative paths only (`[psl-4-1 → psl-4-review]`). Accepted as documented. The volume is sign-off point 2.
- **O11. `package.json` `export:source` points at an excluded script** (`[psl-4-1 → psl-4-review]`). Resolved by `release-source/README.md:35`, which tells the public reader so.
- **O12. `npm ls --all` exits 1** (`[psl-4-1a → psl-4-review]`), on invalid `proxy-agent` and `domhandler` in the dev-only lighthouse and puppeteer subtree. It predates the phase and does not affect `npm ci`. No follow-up.
- **O13. Block C fails safely but not clearly when J2 was skipped** (`[psl-4-4 → psl-4-review]`). It stopped at `git ls-remote` with "Repository not found" and created nothing, and "What must be true first" names J2. An API pre-check would only reword the stop. Keep it.
- **O14. The `reset --hard` paragraph in Block D** (`publish-source.md:227`) is accurate prose, not a fence, under a maker-only Who line. Keep it.
- **O15. Two `free-stack.sh` defects** (`copied_env` set late, and the `phpunit:` parser missing "OK, but …"). The script is a frozen one-off handoff, and its PHPUnit result is green per the log. No change.
- **O16. The HTTP 618 on the release-asset download** failed closed, which is correct, and a re-run of Block B is the retry. No change.
- **O17. The README calls Pro "the paid Pro plugin"** (`:20`, `:32`, `:66`, `:135`), while D2 keeps Pro unsold. The maker approved the README copy in full at psl-4-3's gate, so it is not raised. Re-word at the next README edit if "paid" should read "commercial" or "private".
- **O18. Superseded copies.** The `[psl-1-6 → psl-4-1]` note still reads `(open)` in 14 older copies: sessions 006, 007, and 012 to 023. Its newest copies were closed at `session-024.md:91` and `session-025.md:80` by psl-4-1. These are superseded duplicates, dispositioned once.

### Process Observations

#### Common Friction Points

- **Finding the newest coordination register.** Six of eight documentation reflections report it (psl-4-1a, psl-4-1, psl-4-2a, psl-4-2b, psl-4-2c, psl-4-2). The prompt named a session that inserted siblings had since superseded, and the unfiltered `rg` sweep overflowed the tool output, at 68 to 268 KB. The psl-4-3 and psl-4-4 documentation steps hit count and flip mechanics on 30-plus re-carried notes.
- **Long commands run in the background.** psl-4-2's evaluator and psl-4-3's generator and evaluator started work as `( … ) &` inside a `run_in_background` call, so the completion notice was the launcher's, not the command's.
- **Scratch cleanup and output hygiene.**
  - `rm -rf "$(cat file)"` was refused by the safety check, taking the whole call with it (psl-4-2a generator and evaluator).
  - ANSI colour in Vitest logs defeated totals matching (psl-4-2 generator, psl-4-2c evaluator).
- **Hash and command reproducibility between steps.** psl-4-2c's dist-hash algorithm was unspecified, so the evaluator could not reproduce the generator's value.
- **`deviation.md` exceeds one Read.** psl-4-1 and psl-4-3 documentation; the 301/302 split in `standard.md` no longer fits.

#### Effective Patterns

- Driving the export's exported functions from node, with scratch env paths: psl-4-2's evaluator and this review. No real `.env` was read and no value was written.
- Inserting a sibling task for an out-of-boundary blocker, rather than substituting a flag (psl-4-1a, psl-4-2a, psl-4-2b, psl-4-2c).
- Diffing HEAD against the previous iteration's HEAD before re-running, which predicted every count delta (psl-4-1 iteration 2).
- Writing each runbook block to a file and running it as `bash <file> > <file>.log` (psl-4-4 execute).

#### Prompt Improvement Recommendations

- Documentation prompts name the register as "`last_session` in `progress/index.yaml`" and give the `rg -o` token-head sweep. Evidence: six documentation reflections. Section 3 Rec 5.
- Shell hazards gain a background-run hazard, a literal-path cleanup hazard and `NO_COLOR=1` for Vitest logs. Evidence: psl-4-2, psl-4-2a, psl-4-2c, psl-4-3. Section 3 Rec 6.
- Secret and personal sweeps carry a webmail shape and the maker's known addresses, and treat an inventory's "not found" as a claim to re-verify. Evidence: C1. Section 3 Rec 1.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed | Self-reported (`lessons_applied`) | Code evidence |
|---|---|---|---|
| psl-4-1a | verify-framework-specifics-against-installed-source, build-input-set-is-what-the-toolchain-reads, out-of-scope-validation, agent-git-discipline | same four | Confirmed. `npm view` peer range, `dist/` tree hash equal under both lockfiles, `npm ls` exit 1 reported rather than passed. |
| psl-4-1 | nested-repo-extraction-inheritance-breaks, subprocess-injection-via-args-array, fixture-isolation-for-round-trip-tests, enumerate-then-reconcile-for-completeness-contracts | the four, plus out-of-scope-validation and agent-git-discipline | Confirmed for classification: 0 unclassified over 21,536 tracked paths, and my reconciliation of the 3096 excluded paths against D12 agrees. **Not applied to the D15 new-path contract (H1)**, which the same lesson covers: "new paths fail closed" is a completeness claim over future additions, and an include-prefix rule set cannot see them. |
| psl-4-2a | none | none | n/a |
| psl-4-2b | verify-framework-specifics-against-installed-source | same | Confirmed (Picsum `info` records; my re-fetch agrees). |
| psl-4-2c | none | none | `test-failures-never-out-of-scope` (a standing rule) drove the insertion; correctly applied. |
| psl-4-2 | secret-value-checks-run-in-process, nested-repo-extraction-inheritance-breaks, build-input-set-is-what-the-toolchain-reads, one-mutant-per-asserted-attribute, flip-avl-row-at-validating-phase-not-closure | the five, plus test-failures-never-out-of-scope | The mechanics are confirmed: values in process, 37 generator mutants plus 14 evaluator mutants, and my 13 privacy mutants all agree. **The lesson's other half, the value list, was not enumerated (C1).** The inventory's "not found" was accepted. |
| psl-4-3 | two-pass-acceptance-audit, detector-must-not-contain-its-own-token, spec-assumption-verification, trace-docs-claims-per-execution-path | same | Confirmed. I re-traced every README command and link. The em-dash check uses an escape. |
| psl-4-4 | rehearse-by-identity-independent-values, agent-git-discipline, live-checks-read-served-bytes, maker-run-fences-keep-their-guards, flip-avl-row-at-validating-phase-not-closure, pipefail-early-exit-reader, runbook-corrections-follow-the-record | same seven | Mostly confirmed: tree equal, served bytes read, blocks run from files. Partial on `runbook-corrections-follow-the-record` (L1, a stale sentence the documentation step's frontmatter edit already contradicts). `flip-avl-row…` applied, but the status is now contradicted (M1). |

**Effective lessons this phase:**

- `rehearse-by-identity-independent-values`: the published tree equals the rehearsal, and today's differences are explained by one commit.
- `one-mutant-per-asserted-attribute`: two no-op mutants at psl-4-2 exposed two missing tests.
- `nested-repo-extraction-inheritance-breaks`: ignore parity covers the nested-site rules, with a 0-line `status --ignored` in every clone.

**The lesson that did not prevent the Critical:** `secret-value-checks-run-in-process`. It shapes how values are checked, but says nothing about where the value list comes from.

### Suggested Actions

1. **Sharpen `secret-value-checks-run-in-process` and raise its weight from 3 to 4.** Add two facets:
   - **(a) Containers.** A byte scan cannot see inside compressed containers. Open ZIP entries, PNG `zTXt`, compressed `iTXt` and `iCCP` chunks, WOFF2 streams and gzip in memory, and fail closed on a container the scan cannot open. Evidence: the psl-4-2 header, its 37 plus 14 mutants, and this review's P6 to P10.
   - **(b) The value list.** The scan is only as complete as its value list, and the list is a completeness contract. Build it from an enumeration over the include set: a shape sweep with `--hidden` for the maker's known addresses, webmail shapes and personal domains, reconciled per hit. Never build it from an inventory's "not found". Evidence: C1, a maker address missing from the list and published in 9 files.

   Cross-reference `enumerate-then-reconcile-for-completeness-contracts`.
2. **Sharpen `rehearse-by-identity-independent-values` and raise its weight from 3 to 4.** It was applied successfully at psl-3-6 and psl-4-4. Add a facet: a snapshot that includes its own task's records changes with every record commit, so rehearse and execute at a pinned `e_head` with no commit between them (psl-4-4's `pre_gate_commit: none`), and explain a later re-export's differences by commit. Evidence: today's 18 differing paths, all from `c5afd82d`.
3. **New lesson `new-path-fail-closed-needs-a-baseline`** (category architecture, weight 2). Summary: "A classification manifest whose include rules are directory prefixes fails closed only on paths outside every rule; a 'new paths fail closed until classified' guarantee needs a diff against the last published path set, read by a human or refused by the script. Prove the claim with a planted new file under an included directory." Evidence: H1, mutants C2 to C4.
4. **No new lesson for "move a Docker proof that needs untracked env files to a maker-run gate".** It worked once (psl-4-3), and its stated limit, that the env files were copied rather than created from the instructions, is still an open sign-off. Re-weigh after a second instance.
5. **No new lesson for the inserted-sibling pattern.** `out-of-scope-validation` and `test-failures-never-out-of-scope` already cover it, and both worked here.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **psl-4-1a (inserted).**
  - Prompt effectiveness: high. One iteration, and the evaluator reproduced every number.
  - Templates: fit (`generator/general.md`, standard pipeline).
  - Validations: correct.
  - One friction: the 480-line `general.md` gave no hint of which sections apply to a lockfile task.
- **psl-4-1.**
  - Prompt effectiveness: high for classification and staging.
  - Prompt issue: the prompt asserted that plain `npm ci` exits 0 in a clean clone, and it did not. No fact-table row checked it (task-creation round 1 has no `npm ci` row), so the generator met a pre-existing ERESOLVE at Step 5.7. That is a Section 3 finding against the review loop (Rec 4).
  - The prompt also carried D15's "new paths fail closed" as a requirement without asking for a planted new file under an included prefix. That gap is H1.
  - Three task-creation rounds: round 1 had a 102-row fact table; rounds 2 and 3 were deltas. This matches R1 to R3.
- **psl-4-2.**
  - Prompt effectiveness: high. Every gate is real, with mutant tables.
  - Prompt issues: two maker-decision stops (P6 absent, then `DB_HOST` unclassified). Round 1's finding at `task-creation-review-1.md:307` had anticipated the unclassified-key case and added the fail-closed rule, which worked.
  - The value list's completeness (A5's real domain) had no fact row. Row 67 marked `EXPORT_PRIVACY_VALUES` "UNVERIFIABLE (maker pre-requisite)", and nothing checked the inventory's "gmail not found". See Rec 4.
- **psl-4-2a, 4-2b, 4-2c (inserted).** Small and effective.
  - psl-4-2b's brief wrongly said the importer needed no change, and the boundary was widened at generator iteration 2. Insertion briefs written in the main thread had no fact check.
  - psl-4-2c's prompt did not fix the hash command, so the evaluator could not reproduce the value.
- **psl-4-3.**
  - Prompt effectiveness: high. 17 of 17 acceptance clauses held, and the clean-clone and Docker proofs passed.
  - The gate prompt assumed the maker would run the script, so the standing instruction made D1 (pre-approved).
  - The documentation step was told to stage gitignored logs (L4).
- **psl-4-4.**
  - Prompt effectiveness: high. Rehearsal and execution matched.
  - The verifier's shape sweep (`verify/prompt.md:70-73`) had no webmail or known-address pattern, which is why C1 passed the last line of defence (Rec 1).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|---|---|---|---|
| psl-4-1a | `templates/base/standard-pipeline.yaml` | inserted fix task (lockfile, overrides) | none |
| psl-4-1 | `templates/base/standard-pipeline.yaml` | export manifest and staging; free-only clone proof; check-prefix tolerance | iteration 1 stopped for a maker decision (ERESOLVE); D2 withdrawn |
| psl-4-2a | `templates/base/standard-pipeline.yaml` | Apache §4(b) notices | none |
| psl-4-2b | `templates/base/standard-pipeline.yaml` | photo swap; boundary widened at iteration 2 | brief fact wrong (importer) |
| psl-4-2c | `templates/base/standard-pipeline.yaml` | test-only fix, `dist/` identity required | D1 (hash order) |
| psl-4-2 | `templates/base/standard-pipeline.yaml` | three gates, publish mode, licence audit, AVL A2 and A6 | two maker-decision stops; D1 and D2 uncounted |
| psl-4-3 | `templates/base/human-gate-pipeline.yaml` | README, chapters, free-only Docker proof at a maker gate | D1 pre-approved (orchestrator ran the script) |
| psl-4-4 | `templates/base/irreversible-operation-pipeline.yaml` | J2 then publish-source A to F; verifier re-scan; A5 | none |

### Pattern Observations

- **Customisation candidates.**
  - The export, snapshot or extraction shape was customised into `generator/node-build-script.md` by psl-4-1 and psl-4-2 (manifest, index staging, transforms, gates, publish-mode sync). That is two tasks: Rec 2.
  - The "maker-run script, orchestrator runs it first" gate wording was needed at psl-4-3, as it was in Phase 3.
- **Context removal candidates.** `generator/general.md` in full and `lessons/index.yaml` in full were read and truncated without use in psl-4-1a, psl-4-2a and psl-4-4. Prompts could name the sections that apply.
- **Optional step candidates.** None. Every step ran.
- **Handoff format candidates.**
  - The execute record's `chapter_corrections: 0` header sat beside two observations under `## Chapter corrections`, which the psl-4-4 documentation step had to interpret (its reflection, friction 5).
  - The `For <task-id>:` lines are re-typed into tokens by every documentation step: six reflections.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template:** `.context/praxis/templates/evaluator/prompt.md` § `### Bespoke Executable Phase (Empty validations Array)`, the **Secret checks** paragraph (`:198`).
- **Change:** add two sentences.
  - (1) A personal-value shape sweep always includes webmail shapes (`@(gmail|googlemail|hotmail|outlook|live|icloud|yahoo|proton…)`) and every address the maker is known by (the account email, personal domains). It is run with `--hidden -uu` over the artefact, its hits are classified in process by counts only, and a hit equal to a maker address is Critical.
  - (2) An exact-value scan's value list is a completeness contract: an inventory's "not found" is a claim to re-verify with `--hidden`, never evidence that narrows the list.

  Also name archive inflation (ZIP entries, PNG `zTXt`, `iTXt`, `iCCP`, WOFF2, gzip) as the expected scope of an in-process scanner.
- **Evidence:** C1. Inventory §8 said "not found". psl-4-4's verifier sweep (`verify/prompt.md:70-73`) and psl-4-3's evaluator sweep had no webmail pattern. This review's sweep found 9 files at once.
- **Rationale:** the scanner was sound, but its input list and the backstop sweep were not. Both gaps are template-shaped and recur wherever a list of personal values is assumed.

**Recommendation 2** (priority: medium)
- **Template:** `.context/praxis/templates/generator/node-build-script.md`. Add a new `## Export / Snapshot Extraction Shape` after `## Paired Release-Gate Checker Shape`.
- **Change:** name the shape:
  - a manifest with exactly-one-rule classification and reasons;
  - index-only staging (`git checkout-index`, a blob-id re-check);
  - derived-file transforms located by content;
  - three gates: an in-process privacy scan with container inflation, ignore-rule parity with a nested-repo exemption, and reproducibility against a sha-pinned release;
  - a publish-mode sync that never runs `git add`, `commit` or `push`.

  Add the rule from H1: directory-prefix includes pre-classify additions, so a "new paths fail closed" claim needs a baseline diff against the last published path set and a planted-new-file test.
- **Evidence:** psl-4-1 and psl-4-2 re-derived the shape from the plan, and H1.
- **Rationale:** the successor spec re-exports (D15). A named shape stops the next export task from re-authoring the disciplines and repeating H1.

**Recommendation 3** (priority: medium)
- **Template:** `.context/praxis/templates/base/irreversible-operation-pipeline.yaml`, rule (a) (`:43`, "Generator = prepare + rehearse").
- **Change:** add the self-including-snapshot case. When the artefact includes the task's own records, the rehearsal is taken at `e_head`, no commit may land before the execute gate (`pre_gate_commit: none`, or re-rehearse), and the next run's differences are explained by commit.
- **Evidence:** psl-4-4's `e_head` rule held, and today's 18 differing paths are all from `c5afd82d`.
- **Rationale:** without the rule, a documentation commit between rehearsal and execution moves the tree and voids the comparison.

**Recommendation 4** (priority: medium)
- **Template:** `.frameworks/praxis/routes/create-next-tasks/SKILL.md` § `### Step R1 — Spawn Review Subagent`, item 7 (the live-tree fact table).
- **Change:** require a fact row, probed read-only in a scratch clone, for every command a prompt says will exit 0 from a clean clone (for example `npm ci --ignore-scripts --dry-run`). Require a fact row for every inventory "not found" claim that narrows a gate's input (a value list, an exclusion list), re-run with `--hidden`.
- **Evidence:**
  - psl-4-1 hit ERESOLVE at Step 5.7, and no `npm ci` row existed in round 1's 102 facts.
  - The value list relied on inventory §8's "not found" (C1), and row 67 was marked UNVERIFIABLE with no shape probe.
- **Rationale:** both facts proved wrong at execution and were missing from the fact table, which is the review-loop gap the template names.

**Recommendation 5** (priority: medium)
- **Template:** `.context/praxis/templates/documentation/standard.md` § `### Step 3d: Coordination-Note Carry-Forward Register (Conditional)`.
- **Change:**
  - Name the register source as `last_session` in `progress/index.yaml`, never "the previous task's session".
  - Give the bounded sweep `rg -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*\]' <newest session>` before any full-tree sweep.
  - Add one sentence for a deviation withdrawn by a later iteration (record it uncounted with a notes line).
  - State the Read split that fits `deviation.md` (offset 1 limit 370, then offset 371).
- **Evidence:** documentation reflections of psl-4-1a, 4-1, 4-2a, 4-2b, 4-2c and 4-2 (wrong register, or an output overflow from 68 to 268 KB); psl-4-1 and psl-4-3 (the Read split); psl-4-1 (the withdrawn deviation).
- **Rationale:** six of eight documentation steps lost one to three calls to the same problem.

**Recommendation 6** (priority: low)
- **Template:** `.context/praxis/templates/shared/shell-hazards.md` § `## The hazards`. Add hazard 14.
- **Change:**
  - Run a long command by putting it in a script file and starting that with `run_in_background`, never `( … ) &` inside the call.
  - Remove a scratch directory by its printed literal path, never `rm -rf "$(…)"`.
  - Set `NO_COLOR=1` (or strip ANSI) before matching Vitest totals.
- **Evidence:** psl-4-2 evaluator, psl-4-3 generator and evaluator (background runs); psl-4-2a generator and evaluator (refused cleanup); psl-4-2 generator and psl-4-2c evaluator (ANSI).
- **Rationale:** each hazard recurred in two or more steps of this phase, and the file is the one shared place for them.

---

## Phase 4-Specific Analyses

### Appendix A: Phase 4 closure under the AC Domain Rule

**(a) The Phase 4 goal, clause by clause.** The goal reads: "`worldofth/section-editor-kit-source` is public and holds a snapshot that passed the privacy scan, ignore-rule parity and the reproducibility gate, with a story-led README and a documented re-export procedure."

| Clause | Verdict | Domain, command, members |
|---|---|---|
| is public | MET | `curl https://api.github.com/repos/worldofth/section-editor-kit-source` gives 200, `private: false`, `visibility: public` (1 repo) |
| holds a snapshot that passed the privacy scan | MET as a gate result; **its protective purpose UNMET (C1)** | `npm run export:source -- --privacy-scan <clone>`: exit 0, 10 sources `=0`, 18442 files. With the maker's account address added as a scratch source: 9 hits. |
| … ignore-rule parity | MET | 26 probes plus 3 of my own (from `.gitignore:31`, `:33` and `:18`) in the clone and the monorepo: 29/29 as expected; `ls-files -ci` 0; `!!` 0 |
| … reproducibility gate | MET | my own download, strip and `diff -rq`: 36/36 files equal; negative control reported (1/1) |
| story-led README | MET | `README.md` in the clone equals `release-source/README.md` at `4b7104c3` (`cmp`); D14 clauses in (b) |
| documented re-export procedure | MET-PROVISIONALLY | `operations/publish-source.md` `## Reference: Re-export` exists. The chapter is `unproven` until psl-6-5 (decided). Its new-path claim is false (H1), and Block C's existing-working-copy branch is unrun. |

**(b) Spec § Requirements, "Public source snapshot", all six bullets.**

1. **"Exactly the classified include set plus its derived files; an unclassified path stops the export": MET.**
   - Enumeration: `git ls-tree -r --name-only 4b7104c3` plus both nested `git ls-files`, giving 21,536 members.
   - Against the clone's 18,442: 3,096 excluded, every one in a D12 class (listed in Appendix B row 10), and 2 derived-only (`LICENSE`, `THIRD-PARTY.md`). `README.md` is derived over an excluded source.
   - `classifyAll` over the 21,536 gives 0 unclassified and 0 multiple; include 18,439 plus 3 derived equals 18,442.
   - Unclassified fails closed: mutant C1.
2. **"Privacy scan in memory, every byte including binaries, counts only, fails on any hit": MET mechanically.** 13 of 13 planted cases, and no value printed. The completeness of the list it is given is A5: UNMET (C1, M1).
3. **"Ignore-rule parity: keeps the secret and personal rules, drops the nested-site rules": MET.**
   - The clone's `.gitignore` diff against the monorepo's at `4b7104c3` removes exactly `:52-57`: the comment block, `/docs-site/`, `/marketing-site/` and one blank line.
   - Mutants I1 (the `.env` rule dropped) and I2 (`/docs-site/` kept) fail as expected; I3 passes.
4. **"Reproducibility: fresh clone, `npm ci`, free build, byte-compare of `dist/`": MET.** Today's gate: `dist_equal: yes`, 36/36, plus my own derivation. Mutants R1 to R3.
5. **README: build story, records as history, why git history is absent, exclusions and why, both sites and the mirror, the live-preview-lifecycle tour, clean-clone instructions: MET.** Traced clause by clause:
   - story (`:7-16`);
   - records as history (`:18-26`), with git history absent at `:20`;
   - exclusions (`:28-37`);
   - sites and mirror (`:3`);
   - tour (`:41-50`, 6 stops, 9 links, all present);
   - instructions (`:52-135`): every command exists, and they were run in clones by psl-4-3's generator, evaluator and gate.
6. **"Re-runnable: documented procedure, the same gates every run, a new commit per run": MET-PROVISIONALLY.** The procedure and gates exist, and Block D refuses an empty commit. A second run has not happened (psl-6-5), and the "newly tracked path fails closed" rule is false as written (H1).

**(c) Spec acceptance criterion 5, in full: MET as worded.** "`worldofth/section-editor-kit-source` is public, its export passed all three gates, and its README meets the requirements above."

- Public: (a) row 1.
- All three gates passed in Block B, Block D and today.
- The README meets bullet 5.

C1 is outside AC5's wording but blocks the phase on its own.

**(d) Spec Testing Strategy items for Phase 4: MET.**

- **The export script.** The proofs:
  - an unclassified path fails closed: `export-source.test.ts`, psl-4-1 `evaluator-result-1.md` (10 mutants), and this review's C1 mutant;
  - a seeded secret is caught in a binary: psl-4-2 tests (148 in the file), the psl-4-2 evaluator's 14 mutants, and this review's P3, P6, P7 and P8;
  - transforms apply: psl-4-1 evaluator, plus this review's content checks in Appendix B row 9;
  - ignore parity holds: psl-4-2 evaluator (28 probes) and this review (29).
- **The reproducibility gate.** psl-4-2 `generator-result-3.md` and `evaluator-result-1.md`, psl-4-4 Block B, and this review.
- **Live checks of the first push, reading served bytes.** psl-4-4 `execute-result-1.md` Blocks E and F, `verify-result-1.md` Phases 2 to 4, and Appendix B below.

**(e) Review trigger "after the first export run, to settle A2, A5 and A6".**

| Row | Status | Evidence holds? |
|---|---|---|
| A2 | Confirmed (Phase 4, psl-4-2) | Yes. Every cited item exists (`72fc9c98`; the sha `5c5346f7…`). The Outcome names its limit (`dist/` only; the ZIP differs by M1 and psl-4-2b; no `update.json`; no wporg). Re-proved today, 36/36. |
| A5 | Refined (Phase 4, psl-4-4) | **No.** The Outcome's "the list was complete for the include set" is contradicted by C1. Its two stated limits (unlisted values, pixels) are accurate. M1 flips it. |
| A6 | Refined (Phase 4, psl-4-2) | Yes. Every class in the clone (png 1072, jpg 24, svg 14, ttf 4, woff2 3, zip 3) is in `THIRD-PARTY.md` or first-party by name. Three citations spot-checked today: Picsum 1059 links `unsplash.com/photos/vC-GqGbakJo`; `OFL-bitter.txt` names the Bitter Project Authors; `site/LICENSE.md` is Roots MIT. No reclassification. |
| A1, A3, A4, A7, A8 | unchanged | `git diff -U0 242c855a..HEAD -- spec.md` touches only the A2, A5 and A6 rows. |

### Appendix B: The published repo, read from served bytes

Every probe was run on 2026-12-01 by this review: anonymous HTTPS, no token, no `gh`, and the clone deleted afterwards.

| # | Public fact | Probe | Result today |
|---|---|---|---|
| 1 | Repo exists and is public | `GET /repos/worldofth/section-editor-kit-source` | 200; `private: false`, `visibility: public`, `fork: false`, `archived: false`; created `2026-12-01T13:30:31Z`, pushed `2026-12-01T13:37:26Z` |
| 2 | J2 features | same JSON | `has_issues`, `has_wiki`, `has_projects`, `has_discussions`, `has_pull_requests`, `has_pages` and `has_downloads` all false; `default_branch: main` |
| 3 | About panel (J2 step 5) | same JSON | description "Source snapshot of Section Editor Kit: the free plugin, its build and tests, and the records of how it was built"; homepage `https://www.sectioneditorkit.com`; licence detected `GPL-2.0` |
| 4 | Ruleset | `GET …/rulesets` | 200; one ruleset, `main-protect`, `enforcement: active`, `target: branch`. Rule details are maker-confirmed, not API-visible. |
| 5 | One commit, verified | `GET …/commits`; `git ls-remote` | 1 commit `b036539528e4ecc9933be7c71c31263fa5fa4be5`, `parents=0`, `verified=true reason=valid`; author and committer noreply (0 others); `HEAD` and `refs/heads/main` only; tags 0; releases 0 |
| 6 | Tree equals the rehearsal | `git clone` (anonymous); `rev-parse HEAD^{tree}` | `a1efd7630436733c7617ae040e092fc11f6536bd`, equal to psl-4-4 `rehearsal_git_tree` and `d_values`. The commit object carries an SSH `gpgsig` (1). Today's stage differs in 18 paths (7 changed, 11 added), all in `c5afd82d`'s 21-file diff; the other 3 files of that diff are under `operations/` (excluded). Nested sites: no commit since. |
| 7 | File counts | `git ls-files` / `ls-files -s` | 18442 files; 10 mode-100755; 0 symlinks |
| 8 | Required files present | `test -e` | `README.md`, `LICENSE`, `THIRD-PARTY.md`, `docs-site/package.json`, `marketing-site/package.json` |
| 9 | Derived files by content | `cmp` and `diff` against `4b7104c3` | `LICENSE` equals the free plugin's `LICENSE`; `README.md` and `THIRD-PARTY.md` equal `release-source/` at `4b7104c3`. `.gitignore` loses only `:52-57`. `.claude/CLAUDE.md` loses only the `/jobs` clause (line 7). `.frameworks/README.md` loses only `### jobs` (`:39-44`). `completed.yaml` loses exactly the `premium-architecture-and-section-tools`, `jobs` and `go-live` entries (56 to 53 names, 0 added lines, every kept byte equal). |
| 10 | D12 exclusions absent | path-prefix and name sweeps over the clone's `ls-files` (0 hits; positive control 3/3) | absent: the jobs spec, `.frameworks/jobs/`, `.claude/skills/jobs/`, `.context/jobs/`, `plans/jobs/`, jobs research; the go-live spec, its 6 research files, `go-live-topology.md`, `jobs-three-metabolisms.md`; the premium-architecture spec and its research; `operations/`; the Pro plugin (51), `pro/` (48), the 6 Pro scripts, `tests/e2e/premium/` (10), the 8 premium fixtures plus `global.yaml`; `docker/premium-site/` and `docker/pro-sandbox/`; `dharma-v1.md` and `syntheses/identity.md`; the 5 `git-stat-recent.txt`; the inventory; the export tooling and `release-source/`; the monorepo `README.md` (replaced) |
| 11 | Included classes present | same listing | top-level counts: `.context` 16671, `.frameworks` 563, `site` 367, `src` 268, `docs-site` 153, `playground` 107, `marketing-site` 93, `scripts` 66, `tests` 43, and the rest of the root files. The three flagged fixtures (`migrations-descent-section.yaml`, `sek_descent_test.yaml`, `sek_e2e_test_tabs.yaml`) are present. |
| 12 | Ignore rules | `check-ignore --no-index` (29 probes); `ls-files -ci`; `status --ignored` | 29/29 as expected; 0; 0 |
| 13 | Privacy re-scan (listed values) | `npm run export:source -- --privacy-scan <clone>` | exit 0; ten sources `=0`; `privacy_files: 18442`; inflated zip entries 185, woff2 streams 3 |
| 14 | Secret shapes | self-match-proof `rg --hidden -uu` (key, `ghp_`, `github_pat_`, `sk_`, AWS, Slack, personal domain) | 0 files each; every control hit (7/7) |
| 15 | **Personal webmail shape** | same, webmail pattern; in-process counts-only classifier | **16 files: 7 third-party `composer` and example addresses (accepted), 9 holding the maker's account address (C1)** |
| 16 | Reproducibility of `dist/` | own download of the 1.0.1 asset (sha `5c5346f7…a61842`), own strip, `diff -rq` against the kept clone's build | 36/36 equal; negative control reported |
| 17 | README links | `rg -o` link targets; `curl -L` | 23/23 relative targets present; 4/4 absolute 200 |

---

## Recommendation: BLOCK (review-fix: 9 items, ~medium; C1 is a human decision and task-creating, H1 and M1 gate closure)

**Why BLOCK.** A personal value is public (C1), and the review prompt makes that a Critical routed to the human at once. A defect in the published snapshot is never fixed by rewriting history. The remedy is a decision, and then a new snapshot commit through `publish-source.md`, which is a task-creating answer.

**Why no task is marked `failed` here.** The base template says to mark the most relevant task `failed` on BLOCK. This review does not edit `tasks/index.yaml`: marking psl-4-4 failed would make `work-next` re-run an irreversible-operation task from the same unredacted records. The orchestrator should carry the remedy as fractional Phase 4.5 instead. H1 is a false guarantee that the next re-export would rely on. M1 is the AVL consequence of C1.

**Review-fix scope.** Review-fix can make H1 (option A or B), M1 (once C1 is decided), L1 to L4 and L6, and L5's label. L5's render stays with the main thread or the maker.

**The order of work.**

1. The human answers C1.
2. Review-fix applies the numbered items.
3. If C1 option 2 is chosen, Phase 4.5:
   - redact the 9 lines;
   - the maker adds the address to `EXPORT_PRIVACY_VALUES`;
   - run the second snapshot through `publish-source.md` A to F.

   That second snapshot also runs Block C's existing-working-copy branch for the first time, which moves the `[psl-4-4 → psl-6-5]` note's "first follow" from psl-6-5 to Phase 4.5.

### Coordination-note dispositions

**Notes addressed to this review: 27, all in `progress/session-032.md`.**

| Line | Note | Disposition |
|---|---|---|
| `:60` | J2 Pass 404 propagation | (b) routed: L2(c) |
| `:61` | Block C API pre-check | closed with no change: O13 |
| `:62` | `rehearse-publish.sh` against Block D drift | (c) re-carry to the next publish task: Phase 4.5 if created, else psl-6-5. Its task creation diffs the rehearsal script against Block D's current text before rehearsing. |
| `:63` | diagram render | (b) routed: L5 |
| `:65` | `accounts.md:8` four-repo map | (b) routed: L2(a) |
| `:66` | Block D `reset --hard` paragraph | closed with no change: O14 |
| `:67`, `:68` | `free-stack.sh` flag and parser | closed with no change: O15 |
| `:69` | HTTP 618 | closed with no change: O16 |
| `:70`, `:71`, `:72`, `:73` | README `:106`, `:76`, `:93`, `:125` Docker claims | dispositioned to sign-off point 3. I re-traced `:93` against the keys: `site/.env.example` comments out `DB_HOST`; the compose file needs `APP_URL`, `DB_NAME`, `WP_HOME` and `WP_SITEURL` and defaults `MYSQL_*`; `WP_BASE_URL_FREE` is real (`tests/e2e/shared/site-config.ts:62`). Each note closes on the human's answer. |
| `:74` | test seam | closed with no change: O2 |
| `:75` | case-folded forms | closed with no change: O3 |
| `:76` | one-pass fail-closed report | closed with no change: O4 |
| `:77` | dev database password | closed with no change: O5 |
| `:78` | starter themes and kit ZIP carry no MIT text | (d) re-address to `psl-6-4 (follow-up.md)`, product backlog: ship MIT and Sage licence text inside both starter themes and the kit ZIP at the next kit build. Close when `follow-up.md` names it. |
| `:79` | manifest `key_source` | (b) routed: L3 |
| `:80` | base64url wording | closed with no change: O6 |
| `:81` | Picsum refetch pin | closed with no change: O7 |
| `:83` | `stopReadyPoll` | closed with no change: O8 |
| `:84` | final newline | closed with no change: O9 |
| `:85` | dangling mention rule | dispositioned to sign-off point 2: O10 |
| `:86` | `package.json` `export:source` | (a) resolved by `release-source/README.md:35`: O11 |
| `:87` | `general.md` peer-dependency guidance | (b) routed: L6 |
| `:88` | `npm ls --all` | closed with no change: O12 |

**Notes addressed to Phase 4 tasks.** None is still open in its newest copy. The anchored open sweep `rg -n '^COORDINATION-NOTE \(open\): \[[^]]*→ psl-4-(1a|1|2a|2b|2c|2|3|4)\]' progress spec.md` returns only the 14 superseded psl-1-6 copies (O18).

**Notes to later owners, re-carried unchanged:**

- `[psl-4-4 → psl-5-2]` at `:58`. Note for psl-5-2: link only after the C1 decision lands.
- `[psl-4-4 → psl-6-5]` at `:59`.
- The five psl-5-1 notes at `:89-93`.
- `[psl-4-2b → psl-6-4 (follow-up.md)]` at `:82`. Confirmed in one line; it is a post-spec owner.
- The three `[psl-3-review → psl-6-4 (follow-up.md)]` notes at `:94-96`. Confirmed; post-spec owner.

`spec.md` carries no note.

### Sign-off points for the human-decision gate

1. **C1 first and alone.** The maker's account address is public in 9 archived records in commit `b0365395`. Choose one: accept it; redact and publish a new snapshot (Phase 4.5); or remove the published commit through a separate decision outside the chapters. Add the address to `EXPORT_PRIVACY_VALUES` whichever you choose.
2. **A5's wording and the scan's limits.** The two existing limits stand: the scan knows only the listed values, and text in pixels is unread. A third is now proven: the list was built from an inventory "not found" that was wrong.
   - Agree to `Invalidated`, or to `Refined` with the counterexample (M1).
   - Or ask for a manual screenshot review. That is task-creating: the 1,015 `.context` PNGs and 24 JPGs could show an address in pixels.
3. **The dangling-link volume.** 37 targets and 2,031 references today (1,989 at the snapshot). The README states it ("about 2,000"), and the mention rule misses partial paths (O10). Accept it as explained, or route a redaction pass (task-creating).
4. **The env-file limit of the Docker proof.**
   - The proof copied the two env files rather than creating them from README `:78-93`.
   - It did not test `core install` (`:125`), the certificate-resolver advice (`:76`), or whether the Sage build is required (`:106`).
   - Accept it, or route a from-scratch env-file proof (task-creating).
5. **Readiness for Phase 5. Hold.**
   - Nothing in psl-5-1's docs pages depends on the source repo. But psl-5-2 will link both sites to the repo, and C1 should be decided, and if chosen remedied, before the repo gets traffic.
   - The hold is a fractional Phase 4.5 with its own review, which psl-5-1 then depends on: the C1 remedy, plus H1's fix so the second snapshot has the new-path check.
   - If the human accepts C1 as public (option 1), Phase 5 can start once review-fix lands H1, M1 and the Lows.
