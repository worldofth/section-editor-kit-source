---
task_id: psl-4-review
step: review-fix
iteration: 1
timestamp: 2026-12-01T18:00:00Z
status: complete
path: inline
---

# Review Fix: Phase 4 (Public source snapshot)

`handoffs/human-decision-result-1.md` set the scope and was authoritative, so the template's Steps 1 and 2 were skipped. The decisions were:

- **C1:** accepted as public (option 1). This is record-only. Nothing was redacted, no second snapshot was made, and the address was not added to `EXPORT_PRIVACY_VALUES`. The address is written in no file this step touched: a counts-only webmail-shape sweep over all 32 changed and new files found 0 hits, and its control hit 1.
- **Code:** fix all (H1 with option (A), M1, L1 to L6), with no opt-outs.
- **Lessons:** approve all (Suggested Actions 1 to 5).
- **Templates:** approve all (Recommendations 1 to 6).

Everything was fixed inline. No task, fractional phase 4.5 or `psl-4.5-review` was created: C1 is accepted, so the human decision says psl-5-1 starts after review-fix. Nothing on `worldofth/section-editor-kit-source` or in the maker's source working copy was touched, read or pushed. The root `.env` and `site/.env` were never read; the only privacy check was the export's own in-process scan (key names and counts). As in the psl-3-review precedent, this handoff is the review-fix record, and the documentation step writes the progress session.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| C1: the maker's account address is public in 9 archived records | Critical | Accepted as public (record-only, per the decision) | No edit to the 9 records, the manifest's value list or the published repo. The acceptance is recorded in the A5 row (M1). |
| H1: "a newly tracked path fails closed" holds only outside every rule | High | Fixed, option (A): wording plus chapter listings, no script change | **The three statements now say what the code does.** `operations/publish-source.md` `## Reference: Re-export`: an unclassified path fails closed; a path under an existing rule takes that rule's class, the directory-prefix rules are named, and the maker reads the added paths. `scripts/export-source.manifest.yaml:18-25`: the header's D15 clause is rewritten. `commands.json` `notes["export-source"]`: the clause is rewritten, and the key is unchanged. **Block D step 2:** after `add -A` and the ignored-file check, it writes `git -C "$wc" diff --cached --no-renames --name-only --diff-filter=A` to `$tmp/added.txt`, then prints `paths added since the last snapshot: <n>` and the first 200 lines (read from the file, so there is no `pipefail` reader). The Pass requires the maker to read every added path before Block E. Later runs get the full list after the commit with `git -C <SOURCE_WC> diff --no-renames --name-only --diff-filter=A HEAD~1 HEAD`. On a first run every path is new and the D12 classification is that reading. A path not meant to be public stops the run: reset per the existing reversible-until-E paragraph, classify it `exclude` with a reason, commit, and restart at Block A. The Record gains the count. **Block B mirror:** the run becomes `--dry-run --keep-stage`. A `trap cleanup EXIT` removes the kept stage and clone on every exit, but only when the printed path matches `"${TMPDIR:-/tmp}"/export-source-*` (anything else is reported and left). When `<SOURCE_WC>` has a commit, the block lists `comm -13` of the working copy's `HEAD` tree against the stage's tree (`LC_ALL=C` sorts from files) and prints `paths added since the source working copy's HEAD: <n>` plus 200 lines; otherwise it prints a skip line. The Pass and Record are extended, and they say Block D's post-fetch listing is the one Block E rests on. **One addition beyond the report's text:** `--no-renames`. A scratch-repo probe (git 2.56.1) showed that with default rename detection, a moved file is an `R` entry and drops out of `--diff-filter=A`. With `--no-renames` it is listed, so the flag is in the fence and is explained in the Block D prose. **Proofs:** every one of the chapter's 7 fences passes `bash -n`. The hazard-12 sweep `rg -n '\|\s*(head\|rg -q\|grep -q)' operations/publish-source.md` is exit 1 (0 hits). The Block B listing logic ran on scratch repos: the stage held a planted `scripts/package-pro-v2.mjs` and a moved `d/old.md` → `d/new.md`, and it printed exactly those 2 paths, not the unchanged ones. An absent working copy and an unborn `HEAD` each printed the skip line. The cleanup guard (with `exit 1`, under a trailing-slash `TMPDIR`) removed the in-root `export-source-*` stage, refused an out-of-root path, and left an unnamed sibling alone. The Block D listing was probed separately: it works on an unborn branch (lists every staged path, exit 0), and `--no-renames` keeps a moved file. **Frontmatter:** two fences changed, so by `operations/README.md`'s rule, `publish-source.md` `unrun_blocks` goes from `[C]` to `[B, C, D]`, and `status` stays `unproven`. The README table row and the "Last set by" sentence were updated to match. |
| M1: A5 `Refined` contradicted by C1 | Medium | Fixed (`Refined`, with the counterexample and the accepted exception) | Status stays `Refined`. Validated When is now `Phase 4 (psl-4-4; counterexample at psl-4-review)`. Validation Method gains psl-4-review's webmail-shape sweep (16 files: 7 third-party or example, 9 the maker's) and its in-process re-scan with the address and its local part as scratch sources (9 files in the published clone of 18442, the same 9 in the kept stage of 18453). Outcome: the scan works as designed on its values, but the list was not complete for the include set. The counterexample is C1 (9 archived records, snapshot `b0365395`). The cause is inventory §8's wrong "not found", and no shape sweep covered webmail. The maker accepted the address as public on 2026-12-01: no redaction, no second snapshot, not added to `EXPORT_PRIVACY_VALUES` (it would fail every later export closed), and any other guard is psl-6-5's call. Both existing limits are kept verbatim. No address is written. Only the A5 row changed; the row stays terminal. |
| L1: `publish-source.md:155` "No branch of this block has run yet" | Low | Fixed | Now reads "The first-run branch ran at psl-4-4 (2026-12-01); the clone and existing-working-copy branches have not run yet." This is prose outside the fence, so Block C's unrun status is unchanged (C stays listed for the unrun branches). |
| L2: three `accounts.md` reconciles | Low | Fixed | (a) `:8` now says "the repository map", and the block list gains "the public source repo (J2)" after J. (b) J2's Pass drops "which is the expected result today". (c) It adds "Right after creation the anonymous API can answer 404 for about a minute while the repo is already reachable over SSH; wait a minute and re-run the Pass before reading a 404 as "not public"." The evidence is psl-4-4 `execute-result-1.md:42` and `:247`. All of this is prose and Pass wording outside the fence, so J2 stays run (`unrun_blocks: [F, K]` unchanged). |
| L3: stale `site_env.key_source` and comment | Low | Fixed | `key_source` is deleted. The comment now says the key names are read from `site/.env` itself in process, a key in neither list fails closed, and `site/.env.example` is where the list was first drawn from. No code or test reads `key_source` (`rg -n key_source scripts/` found only the manifest line before the edit), and `validatePrivacySection` ignores unknown keys. The dry run (exit 0) and the export tests (148/148) confirm this. This is a data and comment change, not a gate behaviour change, so no mutant was owed. |
| L4: `session-031.md:28` "staged with the handoffs" | Low | Fixed | Now says the 19 step logs are on the maker's disk, untracked: `.gitignore:3` (`*.log`) ignores them (confirmed with `git check-ignore -v`, and 19 `.log` files counted), and the hard-exclude guard would refuse a tracked `.log`. Their key lines are quoted in `maker-review-result-1.md`. The privacy-scan fact (0 hits across 30 files) is kept as its own sentence. |
| L5: `SRC_PRIVACY` label | Low | Fixed (label); render owed to the maker | The label is changed in place ("…read from the root .env and site/.env,…"). A changelog entry was added and `psl-4-review` appended to `tasks`. The render was not attempted (see Deferred). Fence diff: `-        SRC_PRIVACY["gate 1: privacy scan (in process)<br/><em>ten value sources read from the environment and site/.env,<br/>every one must read 0 hits; only key names and counts are printed</em>"]` / `+        SRC_PRIVACY["gate 1: privacy scan (in process)<br/><em>ten value sources read from the root .env and site/.env,<br/>every one must read 0 hits; only key names and counts are printed</em>"]`. Quotes and brackets stay balanced; no semicolon, pipe or raw angle bracket was added. |
| L6: stale peer-dependency guidance | Low | Fixed | `generator/general.md`: the Known peer-dependency conflicts paragraph now prefers a scoped `overrides` entry to `--legacy-peer-deps` (the override keeps plain `npm ci` working in a clean clone). The pre-flag template names a resolution. ERESOLVE step 2 adds the override, re-runs plain `npm install` and confirms plain `npm ci`; the flag is a fallback with a reason. The canonical example is rewritten as resolved (psl-4-1a's `"@wordpress/e2e-test-utils-playwright": { "@types/node": "$@types/node" }`, checked against `package.json:122-126`). The preflight paragraph's `--legacy-peer-deps` aside points at those steps. `composition-diagram.md:862` was updated to match. |

## Deferred Findings

| Finding | Severity | Reason |
|---|---|---|
| L5 render of `.context/praxis/diagrams/architecture/release-pipeline.md` | Low | Owed to the maker by the decision record: the orchestrator's `npx --yes @mermaid-js/mermaid-cli` was refused by the auto-mode classifier. This step only changed the label. The `[psl-4-4 → psl-4-review]` render note at `session-032.md:63` stays `(open)` for whoever records the render's exit code. |

No other finding was deferred.

## Sign-off answers (recorded for the documentation step)

These follow the human-decision handoff, unchanged:

1. **C1:** accepted as public. Record-only.
2. **A5's wording:** `Refined` with the counterexample (done, M1). No manual screenshot review.
3. **Dangling-link volume:** accepted as explained. Today's dry run reads 37 targets and 2,031 references.
4. **Docker proof env-file limit:** accepted. README `:76`, `:93`, `:106` and `:125` stay as psl-4-3's open notes.
5. **Phase 5 readiness:** no hold and no phase 4.5. psl-5-1 may start once this lands.

**README:** `release-source/README.md` was not edited, so there is no maker-voiced copy change to present. The published README changes only with the next snapshot commit.

## Lesson Changes Applied

All in `.context/praxis/lessons/`. `total_lessons` goes from 111 to 112. `index.yaml` parses with 112 entries, 112 unique ids and every `file` present.

1. **`secret-value-checks-run-in-process`**, weight 3 to 4. New "Containers facet" paragraph (ZIP, PNG `zTXt`/`iTXt`/`iCCP`, WOFF2 and gzip inflated in memory; unopenable containers fail closed; the evidence is psl-4-2's mutants and psl-4-review P6 to P10). New "Value-list facet" paragraph (the list is a completeness contract, built from a `--hidden -uu` shape sweep for known addresses, webmail and personal domains, reconciled per hit, never from an inventory "not found"; the evidence is C1). It cross-references `enumerate-then-reconcile-for-completeness-contracts`, adds a "When it applies" bullet, and records the weight change in Validation. The index summary gains both facets.
2. **`rehearse-by-identity-independent-values`**, weight 3 to 4. New "Self-including-snapshot facet" paragraph (pin `e_head`, `pre_gate_commit: none` or re-rehearse, and explain later differences commit by commit; the evidence is psl-4-4's tree equal to the rehearsal and the review's 18 paths all in `c5afd82d`). The Validation line and the index summary are updated.
3. **New `new-path-fail-closed-needs-a-baseline`** (architecture, weight 2). The detail file was written first, then the index entry was appended and `total_lessons` incremented. It covers H1, mutants C1 to C4, the option (A) fix and the `--no-renames` point.
4. **No new lesson** for the maker-run Docker proof with untracked env files (re-weigh after a second instance), as recorded.
5. **No new lesson** for the inserted-sibling pattern, as recorded.

## Template Catalogue Changes Applied

- **Rec 1** (`evaluator/prompt.md`, Bespoke Executable Phase **Secret checks** paragraph, `:198`): a personal-value shape sweep always includes webmail shapes (a self-match-proof pattern, `@(g[m]ail|…)`) and every address the maker is known by. It runs with `rg --hidden -uu`, hits are classified in process by counts only, and a maker-address hit is Critical. The value list is a completeness contract, and an inventory "not found" is re-verified. Archive inflation is the expected in-process scope. The paragraph grew in place (still one line), so the section map is unchanged and still exact.
- **Rec 2** (`generator/node-build-script.md`): a new `## Export / Snapshot Extraction Shape` between `## Paired Release-Gate Checker Shape` and `## Second Packager on Exported Helpers`. It covers the exactly-one-rule manifest, index-only staging with re-check and a hard-exclude guard, content-anchored transforms, the three ordered gates, a publish mode that never commits, and the H1 baseline rule with the planted-file proof and `--no-renames`. This template has no section map.
- **Rec 3** (`base/irreversible-operation-pipeline.yaml` rule (a)): the self-including-snapshot case (pin `e_head`, no commit before the execute gate or re-rehearse, explain the next run's differences by commit). The header's amendment line records it. Rule letters are unchanged.
- **Rec 4** (`.frameworks/praxis/routes/create-next-tasks/SKILL.md` Step R1 item 7): two mandatory rows. (i) Every clean-clone exit-0 claim is probed in a scratch `git clone` of HEAD with the command itself. (ii) Every inventory "not found" that narrows a gate's input is re-run with `rg --hidden -uu` and a hidden-path control. **One wording choice:** the report's example probe `npm ci --ignore-scripts --dry-run` was not adopted, because I did not verify that a dry run surfaces `ERESOLVE` (item 13 makes a proposed command a fact). The row names running the command itself in the scratch clone instead.
- **Rec 5** (`documentation/standard.md`):
  - Step 3d gains a paragraph: the register is `progress/session-<last_session>.md` from `progress/index.yaml`, never "the previous task's session" or a session a prompt names. The bounded first sweep is `rg -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*\]' <that file>`; I tested it on `session-032.md`: exit 0, 38 lines, 2.1 KB.
  - The opening switch paragraph records a withdrawn `D{n}` as `budget_counted: false` with a `notes` line. It sits beside the union rule it modifies, which `deviation.md` inherits.
  - **The Read split, measured rather than copied:** `deviation.md` lines 1-301 are 44,758 bytes and 302-482 are 33,192 bytes, each well under the cap. The psl-4-1 and psl-4-3 friction came from starting with an unbounded Read, which truncates at about line 370, not from a split that no longer fits. So the heading-aligned `offset 1 limit 301` / `offset 302` split is kept and stated as fitting, and the text now says to start with the two ranged Reads, never an unbounded one. The report's 370/371 numbers would cut Step 4 in half for no gain.
  - `documentation/deviation.md` was mirrored on existing lines only (`:44` gets the split sentence, and `:218` the register-source and bounded-sweep sentences), so its section map stays exact.
- **Rec 6** (`shared/shell-hazards.md`): hazard 14 covers long commands from a scratchpad script started with `run_in_background` that writes its own exit code (never `( … ) &`), scratch cleanup by printed literal path (never `rm -rf "$(…)"`), and `NO_COLOR=1` (or stripping escapes) before matching Vitest totals. The opening origin line gains hazard 14. This step used all three: the gates ran from `gates.sh` in the background, and the `NO_COLOR=1` Vitest log has 0 ANSI escapes.
- **Composition diagram sync** (`templates/composition-diagram.md`):
  - irreversible-pipeline paragraph: an "As of the psl-4-review update" sentence (Rec 3);
  - `node-build-script.md`: a snapshot-export "Suited for" bullet, a psl-4-1/4-2 example, and an "As of" paragraph (Rec 2);
  - `evaluator/prompt.md`: an "As of" bullet (Rec 1);
  - `documentation/standard.md`: an "As of" paragraph (Rec 5);
  - `shared/shell-hazards.md`: "fourteen numbered hazards", a (14) entry in the list, an "As of" paragraph, and the Template Reference line extended;
  - `generator/general.md`: the L6 sentence.

  No template file was created, renamed or removed, so the Template Reference list and the per-category subsections still agree. Rec 4 edits a route, not a catalogued template.

## Coordination notes

Flipped in place to `COORDINATION-NOTE (closed: psl-4-review):`, with each body verbatim and a `[closed by psl-4-review review-fix, finding …]` clause appended (no parentheses in the clause). Every copy found by the origin-anywhere sweep was flipped, 14 in all:

- `[psl-4-4 → psl-4-review]` J2 404 retry (L2c): `session-032.md:60`.
- `[psl-4-3 → psl-4-review]` `accounts.md:8` four-repo map (L2a): `session-032.md:65`, `session-031.md:117`.
- `[psl-4-2 → psl-4-review]` manifest `key_source` (L3): `session-032.md:79`, `session-031.md:153`, `session-030.md:165`.
- `[psl-4-1a → psl-4-review]` general.md peer-dependency guidance (L6): `session-032.md:87`, `session-031.md:169`, `session-030.md:185`, `session-029.md:89`, `session-028.md:115`, `session-027.md:74`, `session-026.md:98`, `session-025.md:74`.

The state-prefix count, `rg -c '^COORDINATION-NOTE \(closed: psl-4-review' progress`, gives 14 (032: 4, 031: 3, 030: 2, and 1 each in 029, 028, 027, 026 and 025).

Left `(open)` for the documentation step, per the review's disposition table:

- `session-032.md:63` (the L5 render, which closes when the render's exit is recorded);
- `:62` (re-carry to psl-6-5, since no phase 4.5 exists);
- `:78` (re-address to `psl-6-4 (follow-up.md)`);
- the closed-with-no-change and sign-off notes;
- the notes to later owners.

No new note was created by this step. The C1 "guard the address another way" question is already carried by the decision record as a psl-6-5 documentation-step note. The documentation step should emit it as `[psl-4-review → psl-6-5]`.

## Validation

All gates ran sequentially from the repo root through one background script (`scratchpad/gates.sh`, hazard 14), each exit code captured separately. Logs are in the session scratchpad `logs/`.

| Check | Result |
|---|---|
| `npm run type-check` | 0 |
| `npm run lint` | 0 |
| `npm run test -- --run` (`NO_COLOR=1`) | 0. 137 files, 3611/3611 (equal to the review's run; no test was added or changed) |
| `npm run test -- --run scripts/check-prefix-sweep.test.ts` (after the `operations/` edits) | 0. 65/65 |
| `npm run test -- --run scripts/export-source.test.ts` (after the manifest edit) | 0. 148/148 |
| `npm run check:prefix` | 0. `clean: 0 hits (1040 files scanned, 31 binary skipped)` |
| `npm run export:source -- --dry-run` | 0. `files: 18453`, `tree: 8d127f22…2aa0d6`, `included: 18450`, `excluded: 3097`, `unclassified: 0`, `dangling_targets: 37`, `dangling_refs: 2031`, `privacy:` all ten sources `=0`, `privacy_files: 18453`, `git_tree: 78a0c5b7a104e07fbcc489285265a905146ab822`, `tracked: 18453`, `executables: 10`, `ignore_parity: probes 26; all as expected`, `npm_ci: exit 0`, `build_free: exit 0`, `reference_zip_sha256: 5c5346f7…a61842; equals manifest: yes`, `dist_files: 36`, `dist_reference_files: 36`, `dist_equal: yes` |
| Fences: `bash -n` on all 7 `publish-source.md` fences; hazard-12 sweep | 7/7 exit 0; sweep exit 1 (0 hits) |
| `lessons/index.yaml` parse | 112 entries, 112 unique, every file present |
| Webmail-shape count over changed and new files | 0 of 32 files; control 1 |
| `git status --porcelain` | 28 modified, 4 untracked. Modified: this step's edits (listed below), plus the orchestrator's `tasks/psl-4-review/handoffs/index.yaml`. Untracked: the new lesson, plus the review's report and its two handoffs. This handoff adds one more. `docs-site` and `marketing-site`: 0 lines each |

**The tree and git_tree since psl-4-4.** The dry run reads the index, and this step committed nothing, so `tree` and `git_tree` equal the review's own run at `c5afd82d`. Every difference from the published snapshot (`a1efd763…`, 18442 files) is still explained by record commit `c5afd82d` (+11 files, 18 paths). Once the orchestrator commits this step, the included files it edits will move both values in the next export:

- `spec.md`;
- the progress sessions;
- the lessons;
- the templates;
- `commands.json`;
- the diagram;
- the create-next-tasks route.

The edits to `operations/`, the manifest and `scripts/` are excluded, so they move neither. **Closure-gate rule:** no runtime source changed (`src/`, the plugin trees and the build inputs are untouched; `dist_equal: yes`), so the closure gate set does not lapse.

Transient state: the scratch repositories, fence copies and probe files live only in this session's scratchpad. The dry run deleted its own stage and clone, and nothing was kept.

## Files changed

- Chapters: `operations/{publish-source.md, accounts.md, README.md}`.
- Export tooling: `scripts/export-source.manifest.yaml` (comments and `key_source` only).
- Records:
  - `.context/praxis/config/commands.json` (`notes["export-source"]`; key names unchanged);
  - `.context/praxis/diagrams/architecture/release-pipeline.md`;
  - `.context/praxis/specs/public-source-launch/spec.md` (A5 row only);
  - `progress/session-031.md` (L4 and three flips);
  - `progress/session-{025..030,032}.md` (flips);
  - this handoff.
- Lessons: `.context/praxis/lessons/{index.yaml, secret-value-checks-run-in-process.md, rehearse-by-identity-independent-values.md, new-path-fail-closed-needs-a-baseline.md (new)}`.
- Templates:
  - `.context/praxis/templates/{composition-diagram.md, evaluator/prompt.md, generator/general.md, generator/node-build-script.md, base/irreversible-operation-pipeline.yaml, documentation/standard.md, documentation/deviation.md, shared/shell-hazards.md}`;
  - `.frameworks/praxis/routes/create-next-tasks/SKILL.md`.
- Pre-existing and not mine: `tasks/psl-4-review/handoffs/index.yaml` and the untracked review artefacts. This step did not register itself in `handoffs/index.yaml`.

Nothing was staged or committed.

## Recommendation

No re-review is needed for findings of this size: H1 is wording plus two runbook listings, already proven on scratch repos, and the rest are records. Next:

1. The maker owes the `release-pipeline.md` render.
2. The documentation step records the sign-offs, re-carries the notes, sets `current_phase: 5`, and sets `next_task: psl-5-1`.

The first real follow of the new Block B and Block D listings comes at the next publish (psl-6-5). That run takes B and D back out of `unrun_blocks`.
