# Generator: pds-6-2 — Author the wp.org submission and SVN release runbook

You are a generator authoring one process document: `RELEASING-WPORG.md` at the repository root. It is the runbook the maker follows from "no wp.org account" to "plugin listed, first SVN release committed", and again for every later release. The maker executes it by hand in pds-6-3, with the orchestrator presenting its blocks and running the local gate blocks on request. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/markdown-content-authoring.md` for working discipline: batched read-before-writing, minimalism, facts-are-hypotheses, the self-contained prompt with an annotated runtime-read list (empty `context` array by design), and its output format. Its Schema-Conformance Contract slot is filled below by the runbook's block contract; its Portability slot does not apply (this document is repo-specific by design), and is replaced by the credential sweep in "Self-checks". Prose-only abbreviation: `FREE/` = `site/web/app/plugins/section-editor-kit/`. Commands in the runbook use full repo-relative paths.

**Scratch convention.** Create one scratch dir outside the repo with `mktemp -d`, print its path, and use that literal path (written `<scratch>` below) in every later Bash call.

Every codebase fact in this prompt was true at authoring time (2026-10-07) and is a hypothesis at dispatch time. Verify each against the live tree before relying on it. Every wp.org fact is a hypothesis too, and it must come from wp.org's live pages, not from memory (see "wp.org facts").

## Why the runbook is home at the repo root

The plugin's own `docs/` is stripped from the package, and this is a monorepo process (it runs root `npm` scripts, the root `Makefile`, `build/` and `wporg-assets/`). The maker confirmed the location at task creation. Write `RELEASING-WPORG.md` and nothing else, except the self-check scratch files outside the repo.

## Step 0 — Runtime reads

- `.context/praxis/specs/plugin-directory-submission/project-plan.md` § Phase 6, task pds-6-2: the plan's block list and the prefix rationale.
- `.context/praxis/specs/plugin-directory-submission/pcp-report.md` § 9 (pre-submission checklist) and § 8 (the AC 6 reading the maker accepted at pds-5-review).
- `.context/praxis/specs/plugin-directory-submission/reviews/phase-5-review.md`, its observations for the pds-6-2 author: one sentence in the reviewer notes that `section-editor-kit/sek-core` is a first-party package not on Packagist; and the WordPress currency re-check before upload.
- Root `package.json` `scripts` (`package:free`, `check:package`, `build:wporg-assets`, `check:wporg-assets`; there is no `release:free` yet, see Step 1, Block E), the root `Makefile` `plugin-check` target, `scripts/plugin-check.sh`'s header (exit codes) and `.context/praxis/config/commands.json` → `notes.package-free`, `notes.check-package`, `notes.plugin-check`, `notes.build-wporg-assets`.
- `FREE/readme.txt` header (`Contributors: tomhopkins`, `Tested up to: 7.1`, `Stable tag: 1.2.0`) and `FREE/section-editor-kit.php` lines 1-31 (`Version`, `SEK_VERSION`).
- `wporg-assets/README.md` and the directory listing: the SVN `/assets/` files are the top-level PNGs only (`icon-128x128.png`, `icon-256x256.png`, `banner-772x250.png`, `banner-1544x500.png`, `screenshot-1.png` … `screenshot-4.png`); `README.md` and `source/` are not assets.
- `scripts/check-package.mjs`, `TIER_A_IDENTIFIERS` (around line 94) and its comment, plus pds-1-2's generator result (`tasks/pds-1-2/handoffs/generator-result-*.md`) for the pro-minus-free method the snapshot came from.
- `FREE/includes/StarterInstaller.php`, `plan()`: where the optional `page.php` edit is offered (the A3 decision point).
- `.context/praxis/specs/marketing-site/tasks/ms-8-2/handoffs/extraction-runbook.md`: the house shape for a runbook of self-contained lettered blocks.
- `spec.md` § Assumption Validation Log rows A1, A3, A7 (what the wp.org human review settles) and § Planning Decisions (D1, D6: first release `1.2.0`).
- The open coordination notes addressed to this task, read live: `rg -n 'COORDINATION-NOTE \(open\): \[[^]]*→ pds-6-2' .context/praxis/specs/plugin-directory-submission/progress/`. The newest copies at authoring time (`progress/session-032.md`) were:
  - `[pds-1-review → pds-6-2]`: the reviewer-facing rationale for keeping the short `sek_` prefix.
  - `[pds-2-2 → pds-6-2]`: `sek_render_sections()` joins the theme-facing group.
  - `[pds-3-review → pds-6-2]`: a release step that re-derives the pro-minus-free identifiers and reviews new names into `TIER_A_IDENTIFIERS`.
  - `[pds-4-2 → pds-6-2]`: confirm or correct `Contributors:` after the account exists and before the ZIP upload, then re-package.

## Facts the maker gave at task creation (2026-10-07)

- **There is no wp.org account yet.** Account creation is the first block, and `Contributors:` is confirmed or corrected right after it.
- **The maker runs every wp.org web step and every `svn commit` personally.** The orchestrator never handles wp.org credentials or commits to SVN. It may run the local, read-only or gate blocks when the maker asks, and it makes the one in-repo edit the submission can need: the `Contributors:` correction (Block C).
- **`svn` is not installed on the host** (`command -v svn` found nothing at authoring time). The prerequisites block installs it (the host is Manjaro: `sudo pacman -S subversion`; check it on the live host) or says how to confirm it.

## wp.org facts

The runbook rests on wp.org rules: account and SVN-password setup, the submission form, slug rules, the review process, the SVN layout (`trunk/`, `tags/`, `assets/`), asset file names and MIME types, how `Stable tag` selects the release, and the order of operations for a release. Fetch the current handbook pages with `curl -sL <url>` and read the exact sentences with `rg`. WebFetch summaries drop exact identifiers, so do not rely on them for these (lesson `verify-framework-specifics-against-installed-source`). Start from:

- `https://developer.wordpress.org/plugins/wordpress-org/how-to-use-subversion/`
- `https://developer.wordpress.org/plugins/wordpress-org/plugin-assets/`
- `https://developer.wordpress.org/plugins/wordpress-org/how-your-readme-txt-works/`
- `https://developer.wordpress.org/plugins/wordpress-org/planning-submitting-and-maintaining-plugins/` and the plugin directory FAQ
- `https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/`

Follow links from these where a block needs more. Every wp.org rule the runbook states carries a citation: the URL, plus the fetch date in one "Sources" list at the end. If a page contradicts this prompt or the plan, the page wins. Record the contradiction in your handoff's Deviations. If a fact cannot be confirmed from a fetched page, the runbook says so where it is used ("not confirmed in the handbook on <date>"), and you list it in your handoff.

## Step 1 — The block contract

The runbook is a sequence of lettered, self-contained blocks in the ms-8-2 shape. **The letters and names below are fixed**: ten main blocks, A to J, plus two mandatory sub-blocks, H2 and I2, which hold the irreversible SVN commits. Other prompts (pds-6-1, pds-6-3's gate, the phase review and its review-fix) locate blocks by letter plus name, for example "Block E (Pre-submission checklist)". Every block appears, with exactly this heading. If the handbook shows a better cut, add sub-steps inside a block, or a further lettered sub-block (`## Block D2: …`) after it. Never renumber, merge away or rename a fixed block, and record any addition in your handoff.

| Letter | Heading | Who |
|---|---|---|
| A | `## Block A: Prerequisites` | maker or orchestrator (local) |
| B | `## Block B: Account and SVN password` | maker (web) |
| C | `## Block C: Contributors` | maker (web) to find the username; the orchestrator makes the edit |
| D | `## Block D: Slug check` | maker or orchestrator (local) |
| E | `## Block E: Pre-submission checklist` | maker or orchestrator (local) |
| F | `## Block F: Upload` | maker (web) |
| G | `## Block G: Review loop` | maker (web) |
| H | `## Block H: First SVN release` | maker (svn) |
| H2 | `## Block H2: Commit and tag the first release` | maker (svn) |
| I | `## Block I: Later releases` | maker (svn), with Block E local |
| I2 | `## Block I2: Commit and tag a later release` | maker (svn) |
| J | `## Block J: Reviewer notes` | maker (web), pasted into the review thread |

Each block has:

- its fixed heading;
- a **Who** line, from the table;
- the steps. Web steps are numbered prose. Shell steps are fenced `bash` blocks, each run as one call. A block normally has one. A block with a repo part and an SVN part (Block H, Block I) has one fenced block per part, in order. Every fenced block:
  - starts with `set -euo pipefail`, then a `cd`: `cd /data/projects/wp-component-editor` for a **repo part**, or `cd <SVN_WC>` for an **SVN part**;
  - in an SVN part, names every monorepo file by its **absolute** path, for example `/data/projects/wp-component-editor/build/section-editor-kit.zip`, `/data/projects/wp-component-editor/build/section-editor-kit/` or `/data/projects/wp-component-editor/wporg-assets/*.png`. Any other path is relative to `<SVN_WC>`. In a repo part, paths are repo-relative;
  - assumes no variable from another fenced block;
  - writes hard stops as `if …; then echo "…"; exit 1; fi` (never `a && b` or a bare `! cmd`, which `set -e` ignores);
  - uses literal `<PLACEHOLDER>` tokens listed at the top of the file.

  A block whose output the maker must read before an irreversible step ends there; the irreversible step is the next block;
- a **Pass** line: what output means the block succeeded;
- a **Record** line: what the maker reports back, so pds-6-3's gate can write it into its handoff (for example the ZIP sha256, the submission date, the reviewer's email verbatim, the SVN revision).

The assigned slug is a placeholder, `<SLUG>`, everywhere it is used after submission: the SVN URL, the listing URL and the plugins info API. wp.org may assign a different slug from the one Block D checks. A different slug also means a different text domain, so Block F (Upload) and Block G (Review loop) say that this is a `review-fix-needed` round (a sibling task changes the text domain), and it must not be worked around.

Every `curl` of a URL containing `[` or `]` (the plugins info API's `request[slug]=…`) uses `curl -g` (`--globoff`). Without it, curl reads the brackets as a glob and exits 3.

The blocks:

- **Block A: Prerequisites.**
  - The `svn` client (not installed on the host at authoring time).
  - Both Docker stacks up: `make up SITE=free`, then `make up SITE=premium`, one command per line (an `&&` chain hides a failure of the first one under `set -e`).
  - A clean, committed tree (the packager warns on a dirty start).
  - Choose the SVN working-copy location `<SVN_WC>`, as an absolute path. It must be **outside** the monorepo (for example `/home/<user>/svn/section-editor-kit`), so it never shows in `git status` or trips the packager's clean-tree check. Add a hard stop that refuses a `<SVN_WC>` under `/data/projects/wp-component-editor`, then `mkdir -p` its parent directory. The working copy itself is created by Block H's checkout.
  - State that Blocks A to D need no production domains, and may be done before the domains are in place. pds-6-3's gate records them when it first opens.
- **Block B: Account and SVN password.** Create the wp.org account, then set up whatever the handbook currently requires for SVN commits (for example an SVN-specific password in the profile, and two-factor authentication if required). Never write a password into a command: `svn` prompts for it.
- **Block C: Contributors.** Confirm that `FREE/readme.txt`'s `Contributors:` matches the new username exactly. If it differs, the maker does **not** edit or commit it by hand. They report the username at pds-6-3's gate, and the orchestrator changes that one line and commits it under the gate's narrow exception (`[pds-6-3]: fix - Correct readme Contributors`). This keeps the edit inside the pipeline's commit history. Block E must run after this. This block closes the pds-6-2 half of `[pds-4-2 → pds-6-2]`.
- **Block D: Slug check.** Confirm that `section-editor-kit` is free, using the public plugin page and the plugins info API (with `curl -g`). State the handbook's rules: how the slug is derived at submission, whether and when it can be changed, and that it is permanent once approved.
- **Block E: Pre-submission checklist.** Local, from `pcp-report.md` § 9 and the Phase 5 review. It requires pds-6-1 to have passed (the production domains are in place), and says so with a hard stop: `check:package` with no flag must pass. **Every sentence that depends on pds-6-1** (the pre-swap `placeholder-urls` failure, the two packaging lines pds-6-1 will replace with `release:free`) **lives inside Block E only**. pds-6-1 may edit Block E and nothing else, so wording elsewhere would go stale with no one allowed to fix it. The harness alone takes minutes, so each gate logs to a file under `<LOGDIR>` (created first with `mkdir -p <LOGDIR>`) and reports its own exit code. Under `set -e` a plain `cmd; echo "exit=$?"` never reaches the `echo` when `cmd` fails, so use this shape for every gate:

  ```bash
  rc=0; npm run package:free > <LOGDIR>/pkg.log 2>&1 || rc=$?
  echo "package:free exit=$rc"
  if [ "$rc" -ne 0 ]; then tail -n 20 <LOGDIR>/pkg.log; exit 1; fi
  ```
  - **WordPress currency.** Compare the latest release's **major.minor** (`curl -s https://api.wordpress.org/core/version-check/1.7/`, `offers[0].current`) with the readme's `Tested up to`. A newer patch release is information only. A newer major.minor brings back Plugin Check's `outdated_tested_upto_header` ERROR, and means a re-bump first (pds-4-1's procedure).
  - **The License URI** resolves (`curl` status 200).
  - **The global-function inventory**, re-run with this command. It runs from inside the plugin, so that the test bootstrap's helpers stay out. Run it in a subshell, so the rest of Block E stays at the repo root: `( cd site/web/app/plugins/section-editor-kit && rg -n '^\s*function [a-zA-Z_]+\(' -g '*.php' -g '!vendor/**' -g '!tests/**' . )`. At authoring time it listed seven functions. Any name missing from Block J (Reviewer notes) means updating Block J first.
  - **The pro-minus-free re-derive**, when Pro has gained features since the last release (`[pds-3-review → pds-6-2]`). Name the method from pds-1-2 concretely, and say that new names are reviewed into `TIER_A_IDENTIFIERS` in `scripts/check-package.mjs` (with its test) before packaging.
  - **Package and gate.** Run `npm run package:free`, then `npm run check:package` with **no** flag, then `bash scripts/plugin-check.sh`, one after another. No release may use `--allow-placeholder-urls`. pds-6-1 later replaces the first two steps with `npm run release:free`, so write them as two adjacent lines that edit can swap in one change. `scripts/plugin-check.sh` must exit 0; when it does not, its last line says why (exit 1 gate red, 2 could not run).
  - **The assets**: `npm run check:wporg-assets` exits 0.
  - **Record** the ZIP's sha256 (`sha256sum build/section-editor-kit.zip`). This is the "submitted sha256" that Block F sends and Block H checks.
- **Block F: Upload.** Submit `build/section-editor-kit.zip` through the handbook's current submission page. Say what the form asks, and what the maker should expect back (the queue, the automated scan, the confirmation email). The Record line is the date and the sha256 from Block E.
- **Block G: Review loop.**
  - What review emails look like, and how to reply (the handbook's rules, such as replying to the same thread).
  - How a requested change flows through this spec. The maker reports the email at pds-6-3's gate (`review-fix-needed`). A code or packaging change lands as an inserted sibling task (`pds-6-3a`, `pds-6-3b`, …) authored with `/praxis create-next-tasks`. Block E (Pre-submission checklist) runs again on the fixed tree. The revised ZIP goes back the way the handbook says, and its new sha256 becomes the submitted sha256. Then the maker replies.
  - A round whose requests need only a reply, answered from Block J (Reviewer notes), is recorded as `progress`, and so is waiting.
  - The **A3 decision point**: if the reviewer rejects the optional `page.php` edit, the sibling task removes the offer from `StarterInstaller::plan()`, and the plugin ships template-only with no other rework.
- **Block H: First SVN release (after approval). Prepares only; it commits nothing.** It has two fenced blocks:
  - **The repo part**, from `/data/projects/wp-component-editor`:
    - **Hard stop first:** `sha256sum build/section-editor-kit.zip` must equal `<SUBMITTED_SHA256>`, the last submitted sha256 that pds-6-3's record holds. If it differs, the build is not the code the reviewer approved: stop and ask at the gate. The packager is byte-deterministic, so re-running `package:free` at the approved commit reproduces it.
    - Then, if `<SVN_WC>` is not already a working copy, `svn checkout https://plugins.svn.wordpress.org/<SLUG> <SVN_WC>`. Check the URL form in the handbook.
  - **The SVN part**, from `<SVN_WC>`, using absolute monorepo paths:
    - Make `trunk/` an exact copy of `/data/projects/wp-component-editor/build/section-editor-kit/`. Show how to handle added and removed files with `svn add`/`svn rm`, and a check that the working copy equals the build tree (for example `diff -r` excluding `.svn`).
    - Copy `assets/` from the `/data/projects/wp-component-editor/wporg-assets/` top-level PNGs only, never into `trunk/`, and set the MIME type property the handbook asks for.
    - End by printing what the maker must read before committing: `svn status`, and the `diff -r` result (expected: no difference). The Pass line says what clean output looks like.
- **Block H2: Commit and tag the first release.** Run only after the maker has read Block H's output. `svn cp trunk tags/1.2.0`, then `svn status` again, then one `svn commit` with a message naming the version. `svn` prompts for credentials. Record the revision. Finally, confirm that the listing at `https://wordpress.org/plugins/<SLUG>/` shows version `1.2.0`, the icon, the banner and the screenshots.
- **Block I: Later releases (the `Stable tag` ritual).** Prose steps, then a repo part and an SVN part:
  - Bump the `Version` header, `SEK_VERSION`, and the readme's `Stable tag`, `Changelog` and `Upgrade Notice` (and `Tested up to` if a new major.minor was tested). Then regenerate the `.pot` (`make make-pot`).
  - Run Block E (Pre-submission checklist) in full.
  - Then the SVN part, as in Block H (First SVN release): `svn update` in `<SVN_WC>`, the sha256 stop against `<RELEASE_SHA256>`, the sha256 that this release's Block E run just recorded (checked by absolute path; never the 1.2.0 `<SUBMITTED_SHA256>`), `trunk/` brought level with the build, and the same `svn status` and `diff -r` printout at the end.
  - Make Block I's Pass line and its `diff -r` expectation agree with the `Stable tag` order you confirm from the handbook for Block I2. If that order needs `trunk/readme.txt` to keep the old `Stable tag` until the new tag exists, then the one allowed difference is that line. Block I sets it back in the working copy. Block I2 says which commit sets the new value. Otherwise, "no difference" is the Pass line.
- **Block I2: Commit and tag a later release.** Run only after the maker has read Block I's output. `svn cp` to the new tag, and set `Stable tag` in the order the handbook prescribes. The plan says "set `Stable tag` last"; confirm the handbook's exact order and follow it, which may mean two commits. Record each revision.
- **Block J: Reviewer notes (paste-ready).** Short replies the maker can paste into the review thread if the topic comes up:
  - **The `sek_` prefix.** Every class is under the `SEK\` namespace. The global functions fall into three groups:
    - **theme-facing, propose keeping the names** (a rename breaks every theme built against the plugin): `sek()`, `sek_text()`, `sek_compose_shortcode_value()` and `sek_render_sections()`;
    - **cross-plugin free ⇄ Pro, a coordinated rename is possible but costly:** `sek_docs_url()` and `sek_extension_registry()`;
    - **internal, cheap to rename if asked:** `sek_bootstrap()`.

    Rename nothing pre-emptively. If the reviewer insists, offer the internal rename first, then the cross-plugin pair, and argue the theme-facing four as public API. Locate each function's file from your own inventory run, not from this list.
  - **Human-readable code (guideline #4).** The admin bundle ships un-minified (`minify: false`) with no source maps. Give the shipped main bundle's line count and average line length from your own `rg -uu`/`wc` over `build/section-editor-kit/dist`, or say how to measure it if no build exists.
  - **`composer.json` and `vendor/`.** The artifact ships a generated production-only `composer.json`. `section-editor-kit/sek-core` is the plugin's own first-party package, not on Packagist, and it ships as real files under `vendor/section-editor-kit/sek-core`.
  - **Theme writes (A1).** The demo install writes into the active theme only via `WP_Filesystem`, after an explicit confirmation screen listing every change. It degrades to instructions on a read-only theme or when `DISALLOW_FILE_MODS` is set, and removal reverses it. Mention the optional `page.php` edit (A3) and how it is guarded.
  - **External services.** Point at the readme's External services section (Google Maps for the map field).

Open the file with a short paragraph: what the runbook is for, who runs which blocks, and the placeholder list (`<WPORG_USERNAME>`, `<SLUG>`, `<SVN_WC>`, `<SUBMITTED_SHA256>`, `<RELEASE_SHA256>`, `<VERSION>`, `<LOGDIR>`, and any other you need). Keep the prose plain and short. Use bullets only for discrete items.

## Step 2 — Self-checks (run them; report the output)

- **Structure.** `rg -n '^## Block ' RELEASING-WPORG.md` lists exactly the twelve fixed headings (A to J, with H2 after H and I2 after I) in order, plus any sub-blocks you added. No commit or `svn cp` appears outside Blocks H2 and I2 (`rg -n 'svn (commit|ci|cp)' RELEASING-WPORG.md`). No text outside Block E depends on pds-6-1: `rg -n -i -e 'pds-6-1' -e 'placeholder-urls' -e 'allow-placeholder' -e 'placeholder bypass' RELEASING-WPORG.md`, and every hit must lie within Block E's line range. The generic word "placeholder" (as in the placeholder list) is fine anywhere. Every block has a `Who`, a `Pass` and a `Record` line (count each with `rg -c`).
- **Shell syntax.** Extract every fenced `bash` block to `<scratch>/block-<letter>.sh` and syntax-check each one. Literal `<PLACEHOLDER>` tokens are not valid shell (`cd <SVN_WC>` is a syntax error), so run `bash -n` on a copy with each placeholder replaced by a dummy word: `sed -E 's/<([A-Z_0-9]+)>/PH_\1/g' <file> | bash -n`. The placeholders stay literal in the runbook itself. Every fenced block must start with `set -euo pipefail`, then `cd /data/projects/wp-component-editor` or `cd <SVN_WC>`. In every fenced block that `cd`s to `<SVN_WC>`, every reference to `build/` or `wporg-assets/` is absolute (`rg -n 'build/|wporg-assets/' <scratch>/block-*.sh`; check each hit in the SVN parts). No block may use `a && b` as a check or a bare `! cmd`: grep for both. The one allowed `&&` is `cd <dir> && cmd` inside a `( … )` subshell. No fenced block may change directory after its opening `cd`, except inside such a subshell, so every later command in the block runs where the block's `cd` put it.
- **Globbing.** Every `curl` URL containing `[` carries `-g` (`rg -n 'curl[^\n]*\[' RELEASING-WPORG.md` and check each hit).
- **Command truth.** Every `npm run <x>` exists in root `package.json` `scripts`, every `make <x>` exists in the `Makefile`, and every script path exists. Reconcile both ways and list the result.
- **Inventory parity.** Re-run Block E's inventory command, and confirm that Block J names exactly those functions.
- **No credentials.** Run `rg -n -i -e 'password' -e '--password' -e 'passwd' RELEASING-WPORG.md; echo "SWEEP_DONE exit=$?"`. Every hit must be prose telling the maker that `svn` prompts, never a value or a flag carrying one.
- **Citations.** Every wp.org rule has a source URL, and each URL in the Sources list returns 200 (`curl -sS -o /dev/null -w '%{http_code}' -L`).

## Boundaries

Write only `RELEASING-WPORG.md`. Do not edit the readme, the plugin, scripts, `package.json`, `commands.json`, `spec.md`, the progress register or any other task's files. The Contributors edit and every other block are for the maker to run in pds-6-3. Do not create a wp.org account, submit anything, run `svn`, or run `package:free`/`check:package`/`plugin-check` (the evaluator does not need them either; the runbook is checked by reading). Do not commit.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`, following the markdown-content-authoring output format. Acceptance Reasoning gives:

- the block list against the fixed table above (A–J, H2, I2), with any added sub-block explained;
- every self-check command and its output;
- the wp.org facts table: the fact, the runbook block that uses it, the source URL and the quoted sentence, and any fact you could not confirm;
- a `## Coordination-note evidence` block: for each of the four notes addressed here, the runbook block and lines that discharge pds-6-2's part. Point out that `[pds-4-2 → pds-6-2]`'s actual confirmation happens when the maker runs Block C (Contributors) in pds-6-3, so the documentation step should re-address it there.

Record departures (for example a handbook rule that changes the plan's order, or a sub-block you added) in Deviations with `pre_approved`/`budget_counted`. In "Lessons applied", state that the task's `lessons` array is empty, then name any lesson you applied (for example `verify-framework-specifics-against-installed-source`).

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
