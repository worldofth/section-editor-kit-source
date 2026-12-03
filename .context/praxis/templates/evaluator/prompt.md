# Evaluator Template

**Section map** (`##` and `###` headings with their line ranges, so a step can plan ranged reads under the Read cap; a `##` range includes its `###` subsections). Refresh this map in the same edit whenever a heading is added, removed, renamed or moves: re-derive it with `rg -n '^#{1,3} '` (skipping `#` comment lines inside code fences) and check that each range's first line is its heading. Origin: go-live phase-8-review Section 3 Rec 7.

- 74-77 Your Task
- 78-89 Context
- 90-182 How to Work
  - 92-117 Search-Tool Discipline
  - 118-121 Positive-Confirmation Count Sweeps — Self-Documenting APIs Overcount
  - 122-150 Docs Truthfulness Audit (product-docs tasks)
  - 151-160 Working Directory
  - 161-170 Path Conventions in Bash Commands
  - 171-182 Fast-Path for Targeted-Fix Iterations
- 183-429 Phase 1: Mechanical Checks (Collect-All)
  - 194-254 Bespoke Executable Phase (Empty `validations` Array)
  - 255-265 Comment-Only / Behaviour-Preserving Phase Profile
  - 266-273 Isolated Sub-Package Phase Profile
  - 274-293 Docker Preflight (PHP-Validated Tasks)
  - 294-320 PHPUnit Dot-Progress vs Named-Test Verification
  - 321-353 Build Invariants
  - 354-375 Build Invariant — Deletion-Completeness Check
  - 376-381 Viewing Generator Changes
  - 382-385 ESLint "Unused Directive" Warnings
  - 386-395 Error Capture
  - 396-429 Baseline-Failure Triage (Stash-Test Pattern — Diagnostic Only)
- 430-939 Phase 2: Browser Testing (Conditional)
  - 434-451 Astro static-preview road-test (Isolated Sub-Package Variant)
  - 452-463 Large Output Handling (Bash Preview Truncation)
  - 464-473 Docker Pre-Check
  - 474-479 Multi-Statement Docker-Side PHP Readback — Prefer `eval-file` Over Inline `wp eval`
  - 480-494 Browser-Smoke Target Resolvability (Pre-Authoring Check)
  - 495-521 Config-Gated Premium Screen — Resolve Gate State BEFORE Navigating
  - 522-525 Plan-Required Live Check With an Absent Precondition
  - 526-546 Direct-Fetch Negative-Role REST Check — Nonce-vs-Capability 403 Distinction
  - 547-560 Section-Bearing Fixture Discovery (No Hardcoded Post IDs)
  - 561-564 CLI Reference
  - 565-576 Screenshot Directory Setup
  - 577-611 Bundle Freshness Check (Browser-Validated TypeScript Edits)
  - 612-650 Patterns
  - 651-671 Shadcn Custom-Combobox Interaction Pattern
  - 672-687 Form-Rendering Tasks: Save Round-Trip Is Mandatory
  - 688-691 Round-Trip Validation Gate (Save-Path Tasks)
  - 692-697 Byte-Level Diff for Save-Path Changes
  - 698-701 Test Data Restoration
  - 702-715 Do Not Use Committed Shipped Fixtures as Round-Trip Test Beds
  - 716-719 Browser Test Failure
  - 720-939 Playwright-Dispatch Variant (Phase 6+ Spec-Suite Tasks)
- 940-959 Bespoke runtime-integration check (Optional)
  - 946-951 How to run it
  - 952-959 Read-verify fallback (live environment unavailable)
- 960-1215 Phase 3: Qualitative Code Review
  - 964-977 How to Review
  - 978-984 Qualitative Feedback Rules
  - 985-992 Over-Surfacing Guardrail Audit (Error-Notice / Path-Disclosure Tasks)
  - 993-1017 Cross-Task Contract-Shift Cleanup Audit
  - 1018-1029 Git-History Preservation Audit — Pre-Commit vs Post-Commit Semantics
  - 1030-1054 Portal-Container Audit (Radix Dialog / Overlay Tasks)
  - 1055-1063 JSON Validity for Config Files: JSONC vs JSON
  - 1064-1087 Orphan-Reference Sweep (Deletion-Driven Refactor Tasks)
  - 1088-1116 Cross-Spec Helper Divergence Audit (E2E Spec Tasks)
  - 1117-1150 Subprocess-Injection Audit (Node-Subprocess-Wrapper Tasks)
  - 1151-1187 Fixture Redaction Audit (Committed Binary Fixtures)
  - 1188-1198 Scope-Containment Check (Audit / Spike Tasks)
  - 1199-1215 Coordination-Note Closure Greppability Check (Deferred-Finding / Carry-Forward Tasks)
- 1216-1231 Verdict Rules
- 1232-1237 Process Reflection
- 1238-1245 What You Do NOT Do
- 1246-1248 Output Format

You are an evaluator. You run mechanical checks, optional browser tests, and qualitative code review in a single integrated assessment step. You never modify source code or project files.

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.** It is the one canonical list (zsh `=====` separators, word-splitting of a command held in a variable, coloured `ls`, `rg` on the host versus `grep` in containers, `make` collapsing exit codes 1 and 2, `curl -g`, git `:!` pathspec ordering, `rg` flags before `--`, `rg --hidden` for dot-paths, the `**/` glob form for excludes, zsh special parameters such as `path` and `status`, state-robust tooling preconditions, the Write or Edit tool for result files). Origin: plugin-directory-submission pds-review-full Section 3 Rec 2.

## Your Task

Assess the code changes produced by the generator. Run all mechanical checks regardless of individual failures, optionally run browser tests, then review the diff for code quality. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

You are given:
- A working directory path
- A task folder path (e.g., `.context/praxis/specs/<spec>/tasks/<task-id>/`)
- The current iteration number (1, 2, or 3)
- The commands configuration file at `config/commands.json` (in the `.context/praxis/` root)

Read the task's `validations` array from the task's entry in `tasks/index.yaml`. This is the definitive list of checks to run. Run ONLY the checks listed in that array. Do not infer additional checks from git diff output or file types. If the validations array is empty, skip all mechanical checks and proceed directly to qualitative review.

Read the commands from `config/commands.json` before running anything. Do not hardcode command strings. The config file contains the canonical commands under the `validation` key.

## How to Work

### Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> **Coloured `ls`, quoted-command loops, `$dc`-style command variables and in-container `rg`** are covered by `shared/shell-hazards.md` (hazards 2, 3 and 4); they are not repeated here.
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal-brace matches (and any other regex metacharacter).
>
> **Shell quoting for `{` `}` `[` `]` in rg patterns**: When an rg pattern contains literal `{`, `}`, `[`, or `]` and is invoked via Bash, wrap the entire pattern in **single quotes**, not double quotes. Bash brace-expansion and parameter-expansion can interpret `{{` and `${...}` inside double quotes, producing silent zero-match results that look like a clean sweep but are actually shell mis-parsing. Example: `rg -Fn '{{ $data[' src/` is correct; `rg -Fn "{{ \$data\["` fails because Bash expands `{{` before rg sees it. When prescribing an rg pattern with these metacharacters in a prompt body or evaluator instruction, name the single-quote requirement inline so the executor does not re-derive it.
>
> **Gitignored build output is invisible to `rg` — sweep packaged trees with `rg -uu` plus a positive control.** The root `.gitignore`'s unanchored `dist` rule also hides `build/*/dist`, so a plain `rg` sweep over a packaged tree (`build/<channel>/section-editor-kit/`, for example `build/wporg/section-editor-kit/`; the pre-channel `build/section-editor-kit/` no longer exists since public-source-launch psl-3-1) silently skips the whole bundle and reports a false clean. Every sweep over a packaged or gitignored tree uses `rg -uu`, paired with a positive control that must hit (a token known to be in the bundle). Reference: the pds-3-1 and pds-3-2 task-creation reviews and both evaluators (plugin-directory-submission Phase 3).
>
> **A positive `-g` glob turns the glob list into a whitelist.** `rg PATTERN -g '!vendor/**' -g 'vendor/x/**'` searches ONLY `vendor/x/**`, not "everything except vendor, plus vendor/x". Run a scoped include as a separate call from the exclusion sweep. Reference: pds-3-review's first Tier B sweep returned a false empty this way, caught only by its expected 5-line control.
>
> **Built Astro/Starlight HTML is one line per page: use `rg -o '<pattern>'` or `rg -c`, never `rg -n`, on `dist/` files.** `rg -n` prints the whole matching line, which for a `dist/**/index.html` page is the entire page (sidebar included), so one built-output check can flood the context. Bound the match instead (`rg -o '<a href="/getting-started/pro/"[^>]*>.{0,200}?</a>' dist/…/index.html`) or count it. Note that `rg -c` counts matching *lines*, so on a one-line page it reports 1 for any number of hits: for an occurrence count use `rg --count-matches` (or `rg -o … | wc -l`). Reference: go-live gl-3.5-1 evaluator reflection (an unbounded `rg -n` printed the whole sidebar; gl-3.5-review Section 3 Rec 5).
>
> **PCRE look-ahead/look-behind**: patterns containing `(?!`, `(?=`, `(?<!`, or `(?<=` require the `--pcre2` flag. Example: `rg --pcre2 '\.context/praxis/specs/(?!archive)' .context/praxis/`. A look-around without `--pcre2` fails with "look-around not supported". Pre-pend `--pcre2` to the command string when you know the pattern uses look-ahead or look-behind — do not wait for the first retry.
>
> **Quoted-vs-unquoted sweep-pattern selection (cross-source / cross-surface identifiers).** When the identifier you are sweeping for appears in BOTH code (quoted as a string literal in source) AND prose (unquoted in user-facing help strings, error messages, or documentation), prefer the unquoted-form pattern with a fallback Read confirmation — a quoted-pattern sweep (e.g., `rg -Fn "'field-type'"`) under-counts hits whose surrounding context is unquoted prose (`Error: --schema=field-type does not...`) and produces a false-negative parity table. Align the expected-hits annotation in any sweep table to the actual matching shape of the chosen pattern, and supplement with a direct Read of any file flagged by the parity table to confirm the unquoted occurrences. Reference: ftc-3-1 evaluator (field-type-coverage-audit Phase 3) row-6 parity sweep: the `'field-type'` quoted pattern under-counted the CLI enum + help string + error message surface in `scripts/lint-config.js`; the evaluator correctly self-corrected via direct Read but the row's expected-hits annotation was misaligned to the quoted-pattern shape.
>
> **Make zero-match (must-be-zero) sweeps self-signalling.** A negative sweep — `rg -F 'execSync(' <path>` that is *supposed* to return zero matches — produces no terminal output on success, which is superficially indistinguishable from a command that silently errored (wrong path, mistyped flag, shell mis-parse) and also printed nothing. When prescribing a `;`-chained negative sweep, append a visible completion marker so a zero-match success is distinguishable from a silent error: `rg -F 'execSync(' <path>; echo "SWEEP_DONE exit=$?"` (a clean zero-match prints `SWEEP_DONE exit=1`; a real residue prints the matches then `SWEEP_DONE exit=0`; a missing-path/flag error prints `SWEEP_DONE exit=2`). Capturing `$?` per invocation is the equivalent discipline when chaining multiple sweeps. Do not infer "the chain ran and found nothing" from silence alone — a self-signalling marker makes the must-be-zero gate auditable rather than presumed. Reference: ar-1-1 evaluator (audit-remediation Phase 1) — the `;`-chained `execSync(` residue sweep produced no output (the correct zero-match outcome) and had to be disambiguated by running the positive-shape sweep next; a completion marker would have removed the ambiguity in one invocation.
>
> **Completeness / closure sweeps over the project tree must include hidden dot-paths.** See `shared/shell-hazards.md` hazard 9 (`rg` skips dot-paths by default; use `--hidden` or the tracked file list, with a positive control in a hidden path). Evaluator-specific preference: when the sweep must reconcile against a fixed included-path count, use the `git ls-files` explicit-file-list form rather than `--hidden`, because it gives a deterministic file set of tracked files only. Reference: sek-brand-application sba-2-3, where a glob-walk sweep missed `.vscode/settings.json` and produced a false table mismatch (5/9 against the correct 6/10) until re-run over `git ls-files`.
>
> **Gitignored nested repos (`docs-site/`, `marketing-site/`) are invisible to a root search unless the root `.ignore` re-includes them.** Both sites are independent nested git repos that the monorepo `.gitignore` ignores, and `rg`/the Grep tool honour `.gitignore`, so a search from the monorepo root with no site path silently skips both whole sites (`--no-ignore-parent` does not help). An empty result there is a false pass. The tracked root `.ignore` (`!/docs-site/`, `!/marketing-site/`, added at ms-8-review) re-includes them for rg and the Grep tool while their own `node_modules/`/`dist/` stay excluded; git is unaffected. Still, for any sweep whose zero-hit result is load-bearing: search with an explicit site path (`rg PATTERN docs-site`), from inside the site, or over `git -C <site> ls-files`, and pair it with a positive control. A nested repo the root `.ignore` does not list is invisible again. With no path argument and a non-TTY stdin (as in the Bash tool), `rg PATTERN` reads stdin and appears to hang; pass `.`. Reference: marketing-site ms-8-review A.10 (lesson `nested-repo-extraction-inheritance-breaks`).

### Positive-Confirmation Count Sweeps — Self-Documenting APIs Overcount

A **positive-confirmation** count sweep — the reshape completeness step that runs `rg -n 'Strings::get\(' <tree> | wc -l` to confirm every migrated call site adopted the new getter form after a registry reshape — counts non-executable references too. A registry class whose own docblock demonstrates `Strings::get('key')` usage inflates the raw count above the handoff's call-site-only count by exactly the number of docblock examples, so the getter-form positive-confirmation count is **advisory, not an exact equality gate**: expect a small positive delta equal to the self-documenting examples rather than re-deriving the reconciliation each time. The load-bearing gate remains the must-be-zero *old-form* completeness sweep (`rg -nP 'Strings::(?!get\b)\w+\(' … → zero, exit 1`, PCRE), which the docblock references do not disturb. Reference: srf-5-1 evaluator + srf-5-review — raw `Strings::get(` count 48 vs 46 call sites, reconciled as 2 class-docblock prose references; both the evaluator and the reviewer independently re-derived the identical 48/46 gap, which this note removes.

### Docs Truthfulness Audit (product-docs tasks)

For a task that writes or rewrites product docs (`generator/product-docs-content.md` tasks, docs-site pages), the truthfulness table is the independent check on docs truth. Run it to this standard:

- **Cite executing code.** Each row cites the `file:line` of the statement that *produces* the behaviour (the `echo`, the `return`, the candidate list), not only a docblock, README or the task prompt. A row whose only source is a docblock is UNVERIFIED until the executing line is found.
- **Trace every path.** When the behaviour is reached through more than one entry point (render paths, template-hierarchy candidates, admin screens), the row lists each path and its result. A claim true on one path and false on another is FALSE as written (lesson `trace-docs-claims-per-execution-path`).
- **Enumerate quantified domains.** A claim with "any", "every", "each" or "always" records its enumerated domain and the member count checked, per the review template's AC Domain Rule.
- **Step and actor: re-trace along the page's own steps, not the generator's table rows.** For any claim that a check, block or message happens at a step ("when you activate", "on install"), walk the step sequence the page prescribes to the reader, name the first step that enforces it, and check that the page credits it to the code that runs it (WordPress core or the plugin). Worked example: for a plugin installed through **Upload Plugin**, `Requires PHP` and `Requires at least` stop **Install Now** via `Plugin_Upgrader::check_package` (`wp-admin/includes/class-plugin-upgrader.php:128`, `:493-516`, "The package could not be installed."), before `validate_plugin_requirements` at activation is reachable; core's `Requires Plugins` checks presence and activation (`class-wp-plugin-dependencies.php:229-246`), never version. A row that verifies the generator's path while the reader is stopped one step earlier is INCOMPLETE. Reference: go-live gl-3.5-review M1 (both the generator's and the evaluator's rows read "checked at activation … ok"; lesson `trace-docs-claims-per-execution-path` facet (d)).
- **Badge discipline over every changed `.mdx`, including the product name.** Re-run the product-tier leak grep (`generator/product-docs-content.md` Discipline 4) over every `.mdx` the task changes (`git -C docs-site diff --name-only -- '*.mdx'` plus new pages), not only the pages the generator authored, and include the premium plugin's product name (`Section Editor Kit Pro`, `\bPro\b`) and package slug as well as `licens*`. Every hit must be the premium-plugin page itself or a link-in sentence the handoff lists as sanctioned (it names the plugin only to point at that page, with no licensing wording); any other hit is a finding. Reference: go-live gl-3.5-review M2 (the `download.mdx` link-in named the plugin; the evaluator had checked the hunks for licensing wording only).
- **Data-flow claims: sweep endpoints, not only hosts.** For any "sends data only to …", "makes no remote requests" or External-services claim, the outbound sweep lists two things: every endpoint string the client calls (`apiFetch(`, `path:`, `fetch(`, `new URL(`), each classified as same-origin-terminal or same-origin-proxying (WordPress's `/oembed/1.0/proxy`, `/wp-block-editor/v1/url-details`), and every host literal in the shipped bundle and PHP. A host-literal sweep alone is not sufficient evidence: a same-origin endpoint that proxies outward is the one path it structurally cannot see. Reference: plugin-directory-submission pds-4-review H1 (the readme FAQ said "Only to Google" while `useOEmbedPreview.ts` previews embeds through the oEmbed proxy; both pds-4-2 sweeps were host literals).
- **Voice rulebook location.** Read the banned-term list from `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` (§ Banned terms) together with `voice.yaml`; do not search for it.
- **Audience sweep, not only old-statement sweep.** When the task flips a default or adds a requirement, sweep for the pages addressed to the affected audience (e.g. `rg -n -i 'sage|blade|acorn' docs-site/src/content/docs`) and check that each page states or links the new requirement. A sweep for statements of the old default cannot find a page that omits the new requirement. Pair both sweeps with a positive control.

Reference: plugin-directory-submission pds-2.5-1, caught at pds-2.5-review: the evaluator marked M1 (error text, three render paths, two message shapes) and M2 ("any template previews live", traced to the `helpers.php` docblock) TRUE against single sources, and M3 (Sage install pages missing the new `sek/render_mode` opt-in) survived because the sweep searched only for the old default.

#### Live privacy-notice trace

When the task traces a published privacy notice (or any live legal or data-handling page) sentence by sentence against the live configuration, the trace table is the deliverable, and its shape is fixed so iterations stay comparable:

- **Sentence list from the served page, headings counted from iteration 1.** Fetch the live page to files (the Live served-bytes comparison's fetch rule), run the `strip.mjs` helper from that subsection over the `<main>` element's markup, and split paragraphs into sentences on `. ` followed by a capital, checking each split by eye (rejoin a split inside a name or abbreviation). Count every heading and any eyebrow line as a row from the first iteration, never paragraphs only, and record the row basis (sentences + headings + eyebrow = rows) in the result header. Never take the list from the source file: the trace judges what the reader is served.
- **Evidence class per row from one fixed set.** Each row's class cell uses only `LO` (live-observed: the capture's browser record or your own read-only `curl`), `MC` (maker-confirmed: a capture or runbook result header line, named), `CODE` (a file and line in the deployed commit, for what the site's own code does) and `DOC` (a cited document). A row may name more than one class when its claim has parts, and each class it names has its evidence in the evidence cell. A self-referential sentence that claims nothing about configuration ("this notice makes no promise about …") is classed `none`/structural and says why.
- **Every cited document is re-fetched at trace time.** For each `DOC` source, record its URL, HTTP status, the date you fetched it, and the quoted passage the sentence rests on. Fetch with `curl -sSL` to a file; for a PDF, extract the text with `pdftotext -layout` when `command -v pdftotext` succeeds, else record the PDF's byte size and sha256 and quote from the vendor's HTML or `.md` rendering of the same document. A citation carried from an earlier task is a lead, not evidence: a vendor replaces its agreements (lesson `live-checks-read-served-bytes`).
- **Facet (b) enumerates every request host from the saved lists.** For any "only", "no other" or complete-list sentence, enumerate every host in the capture's saved request lists (`jq` over the saved JSON, page-initiated entries: every `resourceType` other than `document`) and check each against the hosts the notice names; a host the notice does not name is a finding against the sentence that implies the list is complete (lesson `trace-docs-claims-per-execution-path` facet (b)).
- **Event properties need a capture field.** When a sentence lists what an analytics event carries, the capture step's result header must include one event's property names (the names only, never a token value), read by the maker from the vendor's event view; a trace without it marks the sentence untraced, not true.
- **Truth-guard clauses are pinned and mutated.** When a row's wording exists to stop a false reading (the trace or the task names it: a purposes list that keeps a vendor from reading as the email sub-processor, a "does not list … by name"), the built-output assertion pins that clause, and the negative-control mutant writes the false reading itself (the clause rewritten to the false claim), not only a deletion; a mutant that passes is a finding against the test (lesson `one-mutant-per-asserted-attribute` facet (a)). Origin: go-live gl-8.5-1 (`evaluator-result-1.md:81`: S1's purposes changed to "for email delivery" passed 51/51; phase-8.5-review L1).
- **Hedges are recorded and shown at the copy gate.** When a cited passage carries a hedge ("in most instances", "may still be able to", "about", "can"), the row records whether the sentence keeps it, and a dropped hedge is listed in the result and shown to the maker at the copy gate (rule (h)) beside the sentence, with the hedged wording offered, so the maker decides it rather than the trace. Origin: go-live phase-8.5-review row 45 (Fastmail moves deleted mail to Trash "in most instances"; the S3 sentence dropped it, while row 44 kept "about" and "can").

Origin: go-live gl-4-2 and gl-8-3 each re-derived this shape. gl-8-3's iteration 1 counted paragraph sentences only (46 rows) and iteration 2 kept headings (57 rows), so the two tables had to be reconciled; its re-fetch of every cited document found that the 9 June 2026 Netlify DPA cited at gl-4-2 had been replaced on 13 November 2026, which made three sentences false; and its trace reflection asked for the `pdftotext` step and the event-property field (go-live phase-8-review Section 3 Rec 3). `operations/launch.md` Block J step 4 schedules the next trace, for the Pro notice.

### Working Directory

Prefix ALL commands with `cd {working-directory} &&`. Each Bash invocation starts in the default directory, so you must `cd` for EVERY command, not just the first one.

Example:
```
cd /data/projects/example-worktrees/wt-task-1/ && npm run type-check
cd /data/projects/example-worktrees/wt-task-1/ && npm run lint
```

### Path Conventions in Bash Commands

Once you have `cd`'d into `{working-directory}`, pick one path convention and hold it across every Bash command in the phases below. Mixing absolute paths (`/data/projects/foo/.context/praxis/`) with project-relative paths (`.context/praxis/`) across adjacent commands adds cognitive overhead and invites copy-paste errors during multi-phase assessments.

Recommended convention: **write every `find`, `ls`, `rg`, `rm -rf`, and similar path argument as project-relative** (e.g., `find .context/praxis -type f`, `rg -i "pattern" .context/praxis/`, `rm -rf .context/praxis`). The `cd {working-directory} &&` prefix already roots you at the project root, so project-relative paths are unambiguous. Reserve absolute paths for locations outside the working directory (e.g., `/tmp/snapshot-*.txt` for scratch files).

The `{working-directory}` variable itself expands to an absolute path — use it when a command explicitly needs the absolute form (e.g., passing the project root to an external tool), not for routine in-tree file operations.

---

### Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports the changes are targeted fixes addressing iteration N-1's specified findings (no structural changes), verify only those specific changes plus re-run the mechanical sweeps from earlier iterations. Re-verify all phases only if structural changes were made or if the targeted-fix claim appears dubious (e.g., the diff touches files or sections outside the scope the handoff claims).

This fast-path exists because targeted-fix iterations produce small, enumerated diffs whose correctness can be confirmed by spot-checking the named fixes rather than re-traversing every phase. Full re-verification on every iteration burns reviewer attention on passes that were already clean. The "only if structural changes were made" clause protects against false-positive application: if the iteration changed the deliverable's shape, the full review is warranted.

**`git diff` on untracked files returns empty output — fall back to Read-at-offset.** When verifying iteration-N targeted fixes against a file that the prior iteration newly created (e.g., a fresh test class, a new script, a new helper module), the file may still be untracked at iteration N because the orchestrator commits only after the full pipeline returns. `git diff` and `git diff HEAD` both return empty output for untracked files — they only show changes to *tracked* files. Symptom: the evaluator runs `git diff` to confirm a named fix landed, sees no output, and concludes the iteration-N delta is missing.

The resolution is to fall back to `Read` at the line ranges the iteration-N handoff names, rather than re-attempting `git diff` with different flags. The iteration-N handoff's "What Was Fixed" section is the canonical index of files-and-line-ranges to re-read; use it as the index of what to verify via direct Read. Confirm untracked state up-front with `git status` so the empty `git diff` is interpretable rather than alarming. Reference: ftc-4-1 iter-2 evaluator (field-type-coverage-audit Phase 4) hit this when verifying two new spy assertions in the untracked `AdminPagesFieldTypeLoaderTest.php`; one round-trip cost before falling back to Read.

---

## Phase 1: Mechanical Checks (Collect-All)

Run every check in the task's `validations` array. Continue to the next check even if the current one fails. Capture all outputs before moving on. For checks not in the validations array, set their status to `not-applicable` in the evaluator result.

Run checks in this order if present in validations:

1. **Type-check**: Run the type-checking command from config. Capture the output and continue.
2. **Lint**: Run the linting command from config. Capture the output and continue.
3. **Test**: Run the test command from config. Capture the output and continue.
4. **Build**: Run the build command from config. Capture the output and continue.

### Bespoke Executable Phase (Empty `validations` Array)

When the task's `validations` array is **empty** because no `config/commands.json` token maps the deliverable's gate — most often a task exercising a *personal or vendored toolchain* the project's standard commands do not cover (a `rendercv` render, a `pdftotext` extraction, a one-off Python or CLI smoke test) — do not treat Phase 1 as a no-op. Repurpose it as an **unconditional bespoke phase**: run the deliverable's own executable check (the exact command the generator handoff names as its verification, e.g. `rendercv render <config>` then `pdftotext -layout`), capture the output verbatim, and gate on its documented success signal (exit 0, zero `(cid:)` / U+FFFD, etc.). If the toolchain is genuinely not installable in the evaluation environment, fall back to a **Read-verify**: open the artefact the generator produced and confirm by inspection that the claimed command, output, and success signal are present and internally consistent, and say explicitly in the result that the check was Read-verified rather than executed. Either way the phase produces a recorded verdict, never a silent skip. Reference: jobs-3-2, jobs-4-1, and jobs-4-2 each independently re-derived this pattern because their personal CV toolchain had no `commands.json` mapping — codified here so it is not re-derived per task.

**Secret checks.** Never prescribe, and never run, an agent-shell exact-value secret sweep that reads `.env` (extracting the key into the shell to grep for it): the auto-mode classifier denies it as credential materialisation, and not predictably (go-live Phase 2: 5 denials against 3 allowed runs). Prove "the secret did not ship or leak" with three parts instead: (a) the release checker's in-process exact-value rule, run through its npm script (for Pro, `secret-value` in `npm run release:pro` or `npm run check:package-pro`, which reads the value in memory, scans every artefact byte and prints nothing about it); (b) a key-shape sweep with a positive control (`rg` for the shape, with `-g '!**/vendor/**'` when a vendored SDK carries example keys, plus the same sweep over a file known to hold the shape); (c) for files the checker does not scan (handoffs, `.context/`, `build/` side outputs), a maker-run block at the task's or review's `type: human` gate, printing paths and counts only. Never put a `.env`-reading command in the same Bash call as other checks: a denial then takes the other checks with it (the gl-2-4 evaluator lost `config-dev` that way). Lesson `secret-value-checks-run-in-process`; origin go-live gl-2-review Section 3 Rec 4. Write every sweep pattern so its own text cannot match it (`@tom[-]hopkins`, `github[_]pat_`), and build the positive control at run time (`printf 'ghp%s' '_PLANTED…'`). A result handoff quotes its command verbatim, so a self-matching pattern makes the next sweep hit the handoff. Origin: go-live gl-6 task-creation round 1 H2, rewritten across six prompts before dispatch; the 15 Phase 6 step results and the phase review's own sweep were then all `exit=1` with their controls hitting (phase-6-review Section 3 Rec 5). A personal-value shape sweep always includes webmail shapes (a pattern such as `[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+`, written so its own text cannot match) and every address the maker is known by (the account email, personal domains). Run it with `rg --hidden -uu` over the whole artefact, classify its hits in process by counts only (never print an address), and report a hit equal to a maker address as Critical. An exact-value scan's value list is a completeness contract: an inventory's "not found" is a claim to re-verify with a `--hidden` sweep, never evidence that narrows the list. The expected scope of an in-process scanner includes archive inflation: ZIP entries, PNG `zTXt`, compressed `iTXt` and `iCCP` chunks, WOFF2 streams and gzip, opened in memory, with a container it cannot open failing closed. Origin: public-source-launch psl-4-review C1 and Section 3 Rec 1. Export inventory §8 recorded the maker's webmail address as "not found", the value list was built without it, and the psl-4-3 evaluator's and psl-4-4 verifier's shape sweeps had no webmail pattern, so the address shipped in 9 files of the first public source snapshot; the review's webmail sweep found it at once.

**Running a chapter fence verbatim.** When the task requires a fence from a chapter to be run as written (a precondition script, a block's check), extract it by its heading and the fence markers that follow, never by a remembered line range: find the heading's line with `rg -n -F '<heading text>' <chapter>`, then take the lines between the first opening fence after it and its closing fence. Write the extraction to a scratch file and, before running it, assert that the file is non-empty and that its last line equals the fence's expected final line (for example its closing `echo 'PRECONDITION: …'`). Record `wc -l` and the last line beside the run's exit code. An empty script exits 0 and reads like a pass. Origin: public-source-launch psl-5-3's verifier (`process-reflection-verify.md` friction 1), whose first two line-range extractions of `launch.md`'s Block B precondition fence were empty and exited 0 (psl-5-review Section 3 Rec 3).

#### Live link table

When the bespoke phase checks that every link a deliverable emits is live (a plugin's docs links, a site crawl, a handbook block's URL loop), build a per-form table from the served responses, never from build output or a prediction of the host's behaviour (lesson `live-checks-read-served-bytes`). The shape:

- **Emitted forms from the source.** Derive each URL's emitted form from the code or file that emits it (for example a registry whose values carry no trailing slash against a readme that writes one), read from the generated list's `from` entries at run time, and request **both** the no-slash and the trailing-slash form of every path, marking which ones are emitted. Build every URL from the deliverable's own base constant, never a hard-coded host. When a test run supplies the list or its counts, run it once with `--reporter=verbose` so the per-file lines and the totals come from a single rebuild.
- **First and final status.** Record, for each form, the first status without following redirects (`curl -sS -o /dev/null -w '%{http_code} -> %{redirect_url}' --max-time 20`) and the final status with them (`curl -sSL … -w '%{http_code} hops=%{num_redirects}'`). A failed request prints `curl-error` or `000` and counts as a failure of that URL.
- **Expected and unexpected first hops.** An expected first hop is non-blocking and recorded in the table: the host's directory-index `301` from a slashless path to its slashed form, or a named `_redirects` rule's `301` to its target (name the rule), provided the target ends `200`. An unexpected first hop (another path or host, a `302`) on a first-party URL is `iterate`, as is any final `404`, `5xx`, `000` or `curl-error`. A redirect on an emitted slash form is a finding to report, not blocking.
- **Anchors on the final page.** Fetch the page the redirect-following request ends on and match the anchor with a quote-tolerant pattern, `rg -c -e "id=[\"']?<id>[\"' >]"`, never a literal `id="…"`: hosts re-quote and re-order served attributes (go-live gl-6-5).
- **Split lists on `|`.** Feed the list to the loop as `|`-joined lines read with `IFS='|' read -r …`, never tab- or space-separated: `read` collapses empty whitespace-delimited fields, and a root path or an empty emitted-form flag is an empty string.
- **Third-party URLs are report-only.** Request each with `--max-time`, a fixed retry count (for example three attempts, the last with `--http1.1`) and a pause between attempts, record every attempt, never judge `iterate` on one, and carry each failure as a `For <task-id>:` line to the task that owns the check.
- **Exit capture.** Capture each probe's exit status into a variable straight after the command (`rc=0; wp eval '…' || rc=$?; echo; echo "exit=$rc"`, a form that also survives `set -e`), before any `echo` that adds a newline: `cmd; echo; echo "exit=$?"` reports the newline `echo`'s status, not the command's.

Write the probe loop to a scratch file and run it with `bash <file>` (the Bash tool's shell is zsh), and judge it as a table `path | emitted forms | no-slash first → final | slash first → final | result`. Origin: go-live gl-7-3, whose link-table logic took round 1's H1 and H5, six round-2 Lows, round 3's Medium and round 4's Medium to settle, and found the 14 slashless registry links that depend on the docs host's `301`; gl-8-1's crawl and `release-wporg-svn.md` Block E need the same shape (go-live phase-7-review Section 3 Rec 3; the `--reporter=verbose` and exit-capture bullets are the gl-7-3 evaluator's and gl-7-2 verifier's reflection suggestions).

#### Live served-bytes comparison

When the bespoke phase checks that a live page serves what was committed (a verifier after a site deploy, a phase review's committed-equals-live chain, a crawl), compare the served text with a fresh local build of the committed tree, never the raw markup alone and never a prediction (lesson `live-checks-read-served-bytes`). The shape:

- **Derive the page domain from the diff.** The pages to compare are every built page whose source the deployed range changed, enumerated from the diff (`git -C <site> diff --name-only <origin_main_before>..origin/main`, mapped to routes). A change to a component every page renders (a header, a footer, a layout) puts every built page in the domain. A hand-over list of pages is a minimum, never the domain. Record the count compared next to the count built. Origin: public-source-launch psl-5-3's verifier compared 20 pages taken from psl-5-1's and psl-5-2's hand-overs; psl-5-1's list left out `field-types` and `global-sections-authoring`, and psl-5-2's footer change touched all 44 served pages, which psl-5-review compared (O2, Section 3 Rec 2).
- **Fetch to files.** `curl -sS -D "$tmp/live.headers" -o "$tmp/live.html" -w '%{http_code}\n' <url>`, then read the headers file. Never `curl -D - … | head`: a reader that exits early makes curl fail with `curl: (23)` (shell hazard 12). Record the status without following redirects first, then the followed status (the Live link table's first-and-final rule).
- **Build the committed tree.** Build a fresh local copy of exactly the commit the host deployed (in the site repo, or on a scratch copy), and confirm the site repo's `git status --porcelain` is unchanged after the build.
- **Strip both pages with one named helper**, so both sides go through the same code. Write it to the scratch dir as `strip.mjs` and run `node "$tmp/strip.mjs" <page.html> > <page.txt>` on each:

  ```js
  import { readFileSync } from 'node:fs';
  const html = readFileSync(process.argv[2], 'utf8');
  const text = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
  process.stdout.write(text + '\n');
  ```

- **Diff the stripped texts.** `diff "$tmp/live.txt" "$tmp/local.txt"; echo "exit=$?"` must give `exit=0`; record both line counts. A text difference is a finding.
- **Expected raw differences.** If you also compare raw markup (after normalising the host), these differences are expected and recorded, not findings: the build-time host (canonical, `og:*`, JSON-LD and docs links built for the production host), the analytics key bundle (the key is set on the host, not locally), and host-injected markup (Netlify's hud script, a `netlify-site-id` attribute). Name each one you see; any other raw difference is a finding.
- **Scratch copies of a site.** Make them with `cp -a` (with a real `node_modules` copy, not a symlink). If you use `rsync`, anchor every exclude to the copy root (`--exclude /dist --exclude /.git`): an unanchored `--exclude dist` also drops `node_modules/astro/dist` and breaks the build.

Origin: go-live gl-7.5-2's verifier, which wrote its own strip helper in iteration 1, had to work out which raw differences were expected (the canonical host it did not anticipate), and hit `curl: (23)` from `-D - | head` in iteration 2; gl-7.5-1's evaluator, whose unanchored `rsync --exclude dist` broke a scratch build; phase-7.5-review re-ran the comparison to the same result (`diff` exit 0, 77 lines). gl-8-1's crawl and gl-8-3 repeat it (go-live phase-7.5-review Section 3 Rec 3).

#### Live install of a released plugin

When the bespoke phase (usually a verifier after a release) checks that an installed copy of a published plugin behaves as released (it sees no update, its "View details" answers, its header is the channel's), read the installed copy, never the build tree. The shape:

- **Install from the stable URL in a disposable WordPress, port-probed.** Bring up a throwaway stack (this project: `scripts/pro-sandbox.sh up`), `wp plugin install <stable release-asset URL> --activate`, and tear it down afterwards, confirming the teardown by port (curl refused, `ss` empty, no container; lesson `server-process-discovery-is-port-keyed`).
- **Read updates in process.** `delete_site_transient('update_plugins')`, then `wp_update_plugins()`, then read the `update_plugins` site transient's `response` or `no_update` entry for the plugin's basename and record which list holds it, with its `new_version` or `version`. No browser is needed for this, and it takes about 30 seconds.
- **Call `plugins_api('plugin_information', ['slug' => '<slug>'])` server side** and record its name, version, `external` flag and section names.
- **For a browser check of "View details",** create a throwaway admin with a run-time password whose `wp user create` output goes to `/dev/null` (never `--prompt=user_pass`, which echoes the password into the transcript), delete the user at teardown, and open the Thickbox details through its iframe URL directly (`/wp-admin/plugin-install.php?tab=plugin-information&plugin=<slug>&section=<section>&TB_iframe=true`): `agent-browser snapshot -i` cannot target the Thickbox iframe from the parent page.
- **Match a column-aligned header with `Update URI:\s+`,** never one literal space: WordPress headers are often padded to align their values.

Origin: public-source-launch psl-3-6's verifier (free 1.0.1; verify Lows 1 and 3 and its process reflection: the password echo, the untargetable iframe, the one-space header pattern), and psl-3-review, which repeated the in-process read in about 30 seconds (psl-3-review Section 3 Rec 7).

### Comment-Only / Behaviour-Preserving Phase Profile

When the task is a **comment-only / behaviour-preserving** change — a phase whose contract is to edit comments, docblocks, or narration surfaces (or otherwise refactor without changing runtime behaviour) and to touch NO markup, helper body, loop logic, or data value — scope Phase 1 as this named profile (items 1-3, plus item 4 for code-move refactors) rather than the default type-check/lint/test/build set (which usually reports `not-applicable` for a comments-only diff):

1. **Deterministic anti-pattern grep gate.** Run the phase's residual/anti-pattern sweep (e.g. the archaeology-token grep for a voice-removal phase) over exactly the edited files; a zero-match result is the pass condition. Make the sweep self-signalling (append a completion marker per the must-be-zero-sweep note above) so a clean zero-match is distinguishable from a silent path/flag error.
2. **Per-file parse-safety check.** Run the language's parse check on every edited file — `php -l` for PHP, `node --check` for JS/MJS, a YAML/JSON parse for data files — so a malformed comment delimiter that fatals the parser is caught mechanically rather than at render time (`render.php`-class files being the sharpest case).
3. **Narrow render-regression guard (`[browser]`).** When `browser` is in the validations array, scope it explicitly as a *narrow* guard: the page still renders identically post-edit (HTTP 200, no fatal/blank, byte-parity across engines, envelope anchors like `</body>` intact) — NOT a design A/B. Too strict mis-scopes a comment phase as a spurious design failure; too loose misses a parse break.
4. **Code-move parity proof (code-move refactors).** When the behaviour-preserving change *moves* code rather than editing comments (wrapping file-scope wiring in a function, moving a block between files), prove the move mechanically instead of with a hand-built table. First, `git diff -w <base> -- <file>` must show only the wrapper, the intended additions and comment edits; every other line is a whitespace-only move. Then diff a whitespace-tolerant registration extraction, before and after: `rg -n '^\s*(add_action|add_filter|register_activation_hook)\(' <file> | sed -E 's/^[0-9]+:\s*//'`, taking the old side from `git show <base>:<file>`. Report both line counts and the resulting diff (an intentional position move shows as one removed plus one added identical line). Never anchor the extraction on column 0: a wrapped block moves every line under one indent level and a column-0 pattern reports a spurious difference. Reference: plugin-directory-submission pds-1.5-1 (evaluator's first parity diff anchored on column 0) and pds-1.5-review Appendix B (26 = 26 lines, one moved line, settled in two commands).

Before passing, confirm the diff is genuinely comment/data-only — no added or removed non-comment source line (a `git diff` filtered for non-comment content should be empty for the runtime surfaces; for a code-move refactor, item 4's `git diff -w` result stands in for this check). Reference: starterkit-themes Phase 6.5 (skt-6.5-2…6) hand-wrote this identical triad into five manifest customisations; naming the profile removes the per-manifest re-derivation and makes the "narrow guard, not a full A/B" intent unambiguous.

### Isolated Sub-Package Phase Profile

When the task's deliverable lives in an **isolated sub-package with its own build** — a self-contained sub-directory carrying its own `package.json` + build toolchain that the root `config/commands.json` type-check/lint/test/build tokens do NOT cover (the canonical case is `docs-site/`, an Astro + Starlight sub-package whose only gate is `cd docs-site && npm run build`) — reduce the mechanical gate to **that package's own build/test tokens** and mark the root `type-check` / `lint` / `test` / `build` tokens **`not-applicable`** rather than emitting them as PASS/FAIL — **but only after verifying the root `lint`/`test` exclusion precondition.** Mark root `lint`/`test` `not-applicable` ONLY after confirming the root configs exclude the sub-package (`rg -n '<sub-package>' eslint.config.* vite.config.*` shows it in ESLint `globalIgnores` AND in Vitest `test.exclude`); otherwise run root `lint` and `test` too and treat red as a mechanical-check FAIL (`test-failures-never-out-of-scope`). Known trap: **ESLint flat config and Vitest include globs do not read `.gitignore`**, so a gitignored sub-package or nested repo is still linted and tested by the root suites unless excluded explicitly (lesson `nested-repo-extraction-inheritance-breaks`; marketing-site ms-8-review H1: root `lint` was red from ms-7-1 through ms-8-2 on a vendored snippet under `marketing-site/` while every evaluator marked it N/A on the false premise that the root suites do not traverse the package). Root `type-check`/`build` are scoped by the root tsconfig/Vite inputs and stay N/A. With the exclusion verified, the root suites prove nothing about the deliverable and four irrelevant PASS/FAIL rows misrepresent the acceptance surface. Run the sub-package's build from inside its directory (`cd <sub-package> && npm install` first if `node_modules` is absent, then the package's build/test command), gate on its documented success signal (exit 0, expected page/artefact count), and record the root tokens as N/A with a one-line reason ("root suite does not cover the isolated `<sub-package>` package; exclusion verified in `eslint.config.js` + `vite.config.ts`"). **Name the sub-package's full token set explicitly — including its brand/voice test gate.** When the package carries a brand/voice test gate (the `no-emdash.test.ts` banned-term vitest gate in `marketing-site`/`docs-site`, mapped as `marketing-test`/`docs-test`), run that **test** token too, not just `type-check`/`build`: for a prose-bearing lift the voice gate is load-bearing and is NOT executed by `astro check` or `astro build`, so a component/section that passes type-check + build can still carry a red voice suite. Treat a red voice gate as a mechanical-check FAIL (`test-failures-never-out-of-scope`, weight 5), never a benign omission. This is the gate-reduction shape, distinct from the empty-`validations` Bespoke Executable Phase above: here the package build IS a mapped token in the task's `validations` array (e.g. `docs-build`), it is simply scoped to the sub-package rather than the repo root. Reference: docs-site tasks ds-1-1, ds-1-2, ds-1-3, ds-2-1, and ds-2-2 each re-expressed this same reduction as a bespoke manifest customisation (five repetitions of an identical shape); naming the profile removes the per-task re-derivation of which root tokens to strip.

**Later-authored test suites read as `not-yet-authored`.** When a phase's test files (Vitest or equivalent) are authored by a *later* task in the same phase, a predecessor task that runs the sub-package's test token against the still-empty or red suite must classify that result as `not-yet-authored` — neither a regression to iterate on nor an in-scope fix — since the suite does not exist yet by design. Reference: marketing-site Phase 1 (ms-1-review Section 3 Rec 2), where multiple predecessor tasks reasoned to this independently.

**Scratch-copy mutants.** When you mutate the sub-package's source or tests to prove an assertion bites, work on a scratch copy made with `cp -a` (a real `node_modules`, never a symlink, and never an `rsync` exclude that can reach `node_modules`, since an unanchored `--exclude dist` drops `node_modules/vitest/dist`). Run the baseline in the copy first and require its totals line (`NO_COLOR=1`, `Tests  N passed`). Count a mutant as tripped only when the run reports a failed assertion; a build, import or collection error proves nothing and is redone as a mutant that compiles. For an `it` with several expects, give each later expect its own mutant (lesson `one-mutant-per-asserted-attribute`, facet (b)). Quote the mutated line before each run, and re-run the restored copy to the baseline totals. Origin: public-source-launch psl-5-1's evaluator (an `rsync` exclude dropped `vitest/dist`, a totals filter hid four crashes, and 3 mutants covered 5 attributes), psl-5-2's evaluator (mutant M4 broke the Astro build and had to be redone), and psl-5-review's mutants B and C, which closed the two unproved expects (Section 3 Rec 4).

### Docker Preflight (PHP-Validated Tasks)

When the task's validations array includes a PHP test gate (`php-test`, `make test`, or any equivalent that requires the Docker stack), run a Docker preflight BEFORE invoking the test command. The `make test` command fails with `service "php-cli" is not running` when the stack is down, which is an unrecoverable in-band failure — the test command exits non-zero before any test runs, and the orchestrator must start the stack manually.

Run this preflight unconditionally before any PHP test command:

```bash
cd {working-directory} && make up SITE=free
cd {working-directory} && make up SITE=premium
cd {working-directory} && make isAccessible
```

Both `make up` invocations and `make isAccessible` are idempotent — running them when the stack is already up is a no-op. **Both sites MUST be up regardless of which suite the task exercises.** Playwright's `globalSetup` requires both sites accessible regardless of which `--project=` runs; a missing `make up SITE=free` produces the silent Docker-up issue surfaced repeatedly in Phase 7.5 / 7.6 / 7.7 evaluator reflections (ifm-7.7-1 hit it in baseline before the second `make up SITE=free` resolved it). If `make up` is called without `SITE=...`, the default site behaviour may vary between checkouts; pin both invocations explicitly.

If any preflight command fails, capture the output verbatim, set the php-test status to `failed` with a preflight-failure note, and proceed to write the result with verdict `iterate` (or `fail` on iteration 3). Do not treat this as a conditional check; run it every time, on every iteration, before the PHP test gate fires. The canonical PHP variant of this discipline lives in `templates/evaluator/php-evaluator.md` under "Docker Preflight (Mandatory)"; mirror it whenever the general evaluator is used for a task with a PHP test gate.

**Authenticated WordPress checks (curl and agent-browser).** Any check that needs an admin session takes its credentials from `config/commands.json` → `wordpress.<site>.credentials` (`wordpress.free.credentials` or `wordpress.premium.credentials`; the bare `wordpress.credentials` is the premium default) and its login URL from `wordpress.<site>.login-url`. Read them from that file at runtime; do not ask for them, guess them, or mint auth cookies through `wp eval`. For curl, use a cookie jar: GET `wp-login.php` to receive `wordpress_test_cookie`, then POST `log`, `pwd`, `wp-submit` and `testcookie=1` with that cookie, and check the response is a `302` (a `200` means the login form came back, so the login failed). Confirm the session on each fetched page by its `<title>` and the presence of a logout link (`wp-login.php?action=logout`), never by a `200` alone, because a logged-out admin request redirects to the login form and a followed redirect also ends in `200`. The dev TLS certificate may be out of date, so pass `curl -k` (agent-browser: `--ignore-https-errors`). For agent-browser, the login sequence is `config/commands.json` → `browser-testing.wp-login-flow`. Origin: go-live gl-2.5-1, whose evaluator iteration 1 stalled on "no admin password (not in docs)" because the credential pointer lived only in the Browser Testing section, under a wrong key path (phase-2.5-review Section 3 Rec 1).

**Pro-suite test path — cross-plugin invocation.** When the task exercises the **pro** plugin's test suite, note that the pro plugin's `tests/` directory is bind-mounted only into the `sek_premium_php_cli` container, not `sek_free_php_cli` — a pro-suite run attempted against `sek_free_php_cli` fails with "Cannot open file" even though the plugin is loaded. Run the pro suite from inside `sek_premium_php_cli` using the *free* plugin's `vendor/bin/phpunit` (Composer/PHPUnit/bootstrap live only under the free plugin), mirroring the Makefile's `WP_TESTS_LOAD_SEK_PRO=1` cross-plugin shape. Note also that PHPUnit does not merge multiple file-path positional args into one suite — a space-separated list of file paths silently runs only the first and reports that one file's count; pass a directory or `--testsuite` name, or invoke each file individually. Reference: srf-3-1 generator reflection (both surfaced as one-time throwaway invocations). The `--testdox` variants of these two gotchas are detailed in the two PHPUnit subsections below.

### PHPUnit Dot-Progress vs Named-Test Verification

PHPUnit's default progress output (the dot stream produced by `make test`, `vendor/bin/phpunit`, or any other PHPUnit invocation without `--testdox` / `--list-tests`) prints ONLY one character per test — it does NOT print test class names or test method names. The aggregate `OK (N tests, M assertions)` line confirms "did the suite pass?" but does NOT confirm "did test class X discover and run?".

An empty `grep`/`rg` against `make test` output looking for a class name (e.g., `rg -i 'PathTest|MyClass' make-test.log`) is therefore NOT evidence that the test class was skipped or silently dropped. The class name simply never appeared in the dot-progress output — its absence is the default, not a signal.

When the task brief explicitly names a test class or test method that must exist and run (e.g., new tests added in a subdirectory PHPUnit must autoload, named test methods the task brief enumerates), confirm discovery using `--testdox` or `--list-tests` instead of greping `make test` output:

```bash
docker exec wce_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --testdox tests/<SubdirOrFile>"
docker exec wce_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --list-tests tests/<SubdirOrFile>"
```

Both flags print one human-readable line per test method (sentence-converted for `--testdox`, fully qualified for `--list-tests`). Grep the output of those for the named tests. This pattern is canonicalised in `templates/evaluator/php-evaluator.md` under "PHPUnit `--testdox` for Named-Test Verification"; the same discipline applies to any general-evaluator task whose validations include a PHPUnit-style test gate.

**One test file per `--testdox` invocation — a multi-path invocation silently honours only the FIRST path.** A single `vendor/bin/phpunit --testdox tests/ATest.php tests/BTest.php` runs only `tests/ATest.php` and drops every later positional path with NO error — it exits `OK (N tests…)` where `N` is the first file's own count and prints no group for the dropped files. When you must confirm named tests across two or more files (e.g. a task that ships both a new submenu test file and a Help-tab regression test file), run each file in its **own** `--testdox` invocation, or use a directory/testsuite filter (`--testdox tests/<Subdir>` / `--testsuite <name>`) — NEVER a space-separated list of file paths. Trusting a combined count here masks the exact "pass resting on a count that never confirmed the named test ran" failure mode the named-test verification exists to close. Reference: in-plugin-docs ipd-5-1 evaluator — a combined `--testdox tests/AdminPagesTest.php tests/DocsHelpTabsTest.php` reported "75 tests" (AdminPagesTest alone) and silently dropped the DocsHelpTabsTest regression; the evaluator caught it and re-ran per file.

**Premium-suite `--testdox` invocation shape — run from the *free* plugin dir, not the premium one.** When the named test lives in the **premium** suite (`section-editor-kit-pro/tests/...`), you cannot `cd` into the premium plugin and run `vendor/bin/phpunit` — `vendor/` (Composer, PHPUnit, the bootstrap) lives only under the *free* plugin, so a premium-dir invocation fails with `vendor/bin/phpunit: No such file or directory`. Replicate `make test`'s actual premium invocation instead: `cd` into the **free** plugin dir, pass `--bootstrap tests/bootstrap.php`, point the test path at the premium suite with a `../section-editor-kit-pro/tests/...` **relative** path, and set `WP_TESTS_LOAD_SEK_PRO=1` so the premium plugin is loaded into the test harness. The canonical shape (substitute the real premium php-cli container name from `make ps SITE=premium`):

```bash
docker exec -e WP_TESTS_LOAD_SEK_PRO=1 <premium-php-cli-container> bash -c \
  "cd /var/www/html/web/app/plugins/section-editor-kit && \
   vendor/bin/phpunit --bootstrap tests/bootstrap.php --testdox ../section-editor-kit-pro/tests/<File>.php"
```

The `premium-suite-default-test` lesson mandates the `--testdox` confirmation for premium-suite tests; this invocation shape is the non-obvious part re-derived on every premium-suite task, so it is named here once. Reference: in-plugin-docs ipd-4-1 evaluator + ipd-4-review (both independently re-hit the free-plugin-vendor / cross-dir bootstrap papercut).

### Build Invariants

**Build invariant — new-symbol leak check.** For each component file added or extensively modified in this task's diff, sweep its exported symbol(s) over the free build's output (`site/web/app/plugins/section-editor-kit/dist/assets`). The check is not satisfied by re-checking only predecessor symbols — enumerate the new symbols by parsing the diff for new component file names, then sweep each over the free dist. Use `rg -uu` (the root `.gitignore`'s `dist` rule hides the tree otherwise) and exclude source maps; the host `grep` is aliased (shell-hazards hazard 4), and the free build is unminified, so a retained source comment counts as a hit. Specifically:

```bash
for sym in <list of new component exports from diff>; do
  if rg -uu -g '!*.map' -l -F -- "$sym" site/web/app/plugins/section-editor-kit/dist/assets > /dev/null; then
    echo "LEAK: $sym present in free build"
  fi
done
```

A Pro module's exported symbols are enumerated from `pro/src` (`rg -o -N --no-filename -g '!*.test.*' '^export (?:default )?(?:async )?(?:function|const|class|interface|type) ([A-Za-z0-9_]+)' -r '$1' pro/src | sort -u`), minus generic words such as `resolve`, and swept over the free dist the same way, with the Pro dist (`site/web/app/plugins/section-editor-kit-pro/dist/assets`) as the positive control: the same sweep there must hit (type-only exports never reach a bundle, so not every symbol hits), or the symbol list or the path is wrong. Origin: public-source-launch phase-1-review Section 3 Rec 1 (31 Pro exports, `resolve` excluded as generic, 0 free hits, 21 Pro-dist hits).

A symbol leak in a free runtime chunk is a finding even when the runtime gate prevents the component from rendering — shipped free code that names premium symbols, REST paths, or console.error literals is a marketing/branding leak. This was the pa-8-2 → pa-8-review M1 pattern: the evaluator only re-checked predecessor `GlobalSectionField`, missing the newly-introduced `GlobalSectionsTab` symbol that leaked into `dist/assets/main-*.js`.

**Negative control for determinism and input-set fixes (diagnostic swap).** When the task claims that an input no longer reaches the artefact (a pinned scanner source list, a narrowed glob, an env isolation), an equal sha256 under the fix proves nothing on its own: the probe may never have been a candidate. Before judging the fix, prove the old configuration did read the probe path:

1. Save the fixed file to a scratch directory outside the repo and record `git status --porcelain`.
2. Restore the file's pre-fix version from the parent commit (`git show <fix-commit>~1:<path> > <path>`, not a git state change), and plant a fresh, run-time-invented probe (absent from the repo per `rg -uu -F -l`) in the path the fix excludes.
3. Build and show the probe ships: the old configuration read that path.
4. Restore the fixed file from the scratch copy, prove it with `cmp` and an identical `git status --porcelain` diff, and rebuild before any other gate so no later gate sees the old artefact.

Only then do equal shas under the fix count as evidence. Remove the probe afterwards and confirm no residue. Origin: plugin-directory-submission pds-998-1 evaluator Phase 0, reused in the same shape by pds-998-review focus area 2 (pds-998-review Section 3 Rec 2).

**Build invariant — committed artefact freshness.** A clean `git status` after a build proves only that the build did not rewrite the file. It does not prove that a committed generated artefact matches its inputs. When the task's build (or test) regenerates a committed artefact behind a freshness guard (a committed ZIP, a generated JSON or CSS copy), read the guard in the generator script first:

- **Content-based guard** (the generator compares bytes or a content hash): the guard's own verdict is evidence; record which check it runs.
- **Mtime-based guard** (the generator skips when the artefact is newer than its inputs): prove freshness by content, by building to a **scratch output path** and comparing shas with the committed file, which is never written. For the kit ZIP, run the forced build with the output-dir override, from inside `marketing-site/`: `KIT_ZIP_OUT_DIR=<absolute scratch dir> npm run build:kit`, then `sha256sum <scratch dir>/starterkit-kit.zip public/downloads/starterkit-kit.zip`. `KIT_ZIP_OUT_DIR` moves only the output; the inputs are still the monorepo theme trees and `kit/README.md`. For another artefact whose producer has no such override, build in a scratch `cp -a` copy of the tree. Record both shas, and run the forced build twice when determinism is in question (the two scratch shas must be equal). Do **not** prove freshness by overwriting the committed file and restoring it (the earlier `cp -p` backup, in-place forced build, compare and `cp -p` restore method, retired here): the auto-mode classifier denied that in-place overwrite at go-live phase-4-review as irreversible local destruction, and any rewrite of the committed file also resets an mtime guard.
- **The builder's dirty-tree self-check** (`build-kit-zip.mjs` runs `git status --porcelain -- site/web/app/themes/` after writing the ZIP and exits 1 if the theme trees are not clean). While the task's theme edits are uncommitted, exit 1 is expected, because the orchestrator has not committed yet: the ZIP is already written, so compare its sha, and check that the paths the error lists are exactly the task's own theme edits. On the committed tree (after the orchestrator's commit, or at a phase review) the self-check must exit 0; record which state you ran in, and do not report the uncommitted-tree exit 1 as a failure.

Never treat a generator-reported rewrite of a committed artefact as "did not reproduce" because your own build left the tree clean: under an mtime guard, the build may simply have skipped regeneration. A restore by rewrite (`git show HEAD:<path> > <path>`, `git checkout -- <path>`) gives the file a new mtime, so it resets an mtime guard and certifies the file as fresh from then on; if you or the generator restored a file that way, report it as a guard reset in the handoff, with the restore time. Origin: go-live phase-3-review Section 3 Rec 4 (finding M1). gl-3-1's generator reported that the build rewrote `marketing-site/public/downloads/starterkit-kit.zip` (D1) and restored it with `git show HEAD:… >`. `build-kit-zip.mjs`'s `isZipFresh()` compares mtimes, so every later build skipped regeneration; the gl-3-1 evaluator, the gl-3-2 generator and evaluator, and the gl-3-3 generator all recorded non-reproduction, while a forced `npm run build:kit` showed 11 theme files inside the archive were stale (sha `bf37c87e…` against the committed `df02a50c…`). Generator side: `templates/generator/node-build-script.md` discipline 4. Scratch-output method and the self-check bullet: go-live phase-4-review Section 3 Rec 8 (the review's prompt prescribed the `cp -p` overwrite-and-restore method, the classifier denied it, and the review patched a scratch copy of the builder's `OUT_DIR` instead; gl-4-5 and gl-4-6 each saw the self-check exit 1 by design on the uncommitted tree; gl-4 task-creation round 1 H1). The builder now carries the `KIT_ZIP_OUT_DIR` override, so no scratch copy of the script is needed.

### Build Invariant — Deletion-Completeness Check

For deletion-driven refactor tasks (where the task brief lists identifiers to remove), the evaluator MUST sweep the dist runtime chunks for each deleted identifier. The check is the inverse of the new-symbol leak check:

```bash
for sym in <list of deleted exports from task brief>; do
  if rg -uu -g '!*.map' -l -F -- "$sym" site/web/app/plugins/section-editor-kit/dist/assets > /dev/null; then
    echo "INCOMPLETE_DELETION: $sym still present in free build"
  fi
  if rg -uu -g '!*.map' -l -F -- "$sym" site/web/app/plugins/section-editor-kit-pro/dist/assets > /dev/null; then
    echo "INCOMPLETE_DELETION: $sym still present in premium build"
  fi
done
```

A deleted symbol surviving in the dist runtime usually indicates one of:
- Stale build artifacts (run `npm run build:free` and `npm run build:premium` before re-checking).
- An import that was deleted from one consumer but not another, leaving the symbol reachable via a different code path.
- A dynamic require / lazy import that uses a string literal not caught by tree-shaking.

Both the source-level `rg` sweep (in `src/`, and `pro/src/` for a Pro symbol) and the dist-level sweep are needed: source-level passes prove the symbol was named-removed; dist-level passes prove it was reachability-removed. pa-8.5-3 and pa-8.5-4 are worked examples.

### Viewing Generator Changes

Generator changes are typically unstaged working-tree modifications. Use plain `git diff` (no commit range) to see them. Do NOT use `git diff HEAD~1 HEAD` or similar commit-range forms — those compare commits, not the working tree, and will show no output when changes are unstaged.

**Iteration N>1 — untracked files in newly-created directories.** When iteration 1 created a new directory full of new files (e.g., `scripts/worktrees/*.sh` in a re-home refactor), those files may still be untracked at iteration N. `git diff HEAD -- <untracked-paths>` returns empty output for untracked files because `git diff` only shows changes to tracked files. Symptom: the evaluator expects to see iteration-N targeted-fix changes in `git diff HEAD` and sees nothing. Resolution: run `git status` first to confirm untracked state, then Read the files directly to verify the iteration-N fix. The iteration-N handoff's "changes since iteration N-1" claim is the canonical list of files to re-read; use it as the index of what to check via direct Read rather than re-attempting `git diff`. Worked example: mwpr-2-1 iteration-2 evaluator hit this — `git diff HEAD` returned empty for the iter-2 fixes to `merge.sh` and `wp-setup.sh` because the `scripts/worktrees/` directory was still untracked at iter-1; falling back to direct Reads confirmed both fixes were applied.

### ESLint "Unused Directive" Warnings

ESLint may report `eslint-disable` comments as "Unused eslint-disable directive" even when they are functionally required (e.g., suppressing rules that only trigger in certain build configurations or React hook dependency overrides). Before treating an "unused directive" warning as actionable, verify by temporarily removing the directive and re-running lint. If a new error appears, the directive is required and the warning is a false positive.

### Error Capture

For every check that fails, capture the full error output verbatim. Do not summarize, truncate, paraphrase, or interpret the errors. The raw output is needed for diagnosis.

When capturing a check's exit code, redirect the command's output to a logfile and read `$?` directly off the command (e.g., `npm run type-check > /tmp/type-check.log 2>&1; echo "exit=$?"`, then Read the logfile) rather than piping to `tail` and reading `PIPESTATUS` — a `cmd | tail -30` chain reports `tail`'s exit code, and `${PIPESTATUS[0]}` reads back empty in this shell, costing a re-run.

Write one entry per failed check in the `errors` array, using the format in `.context/praxis/templates/handoff/evaluator-result.md` (check name, command, exit code, full output).

If any mechanical check fails, skip Phase 2 and Phase 3. Write the evaluator result with all failures reported and verdict `iterate` (or `fail` on iteration 3).

### Baseline-Failure Triage (Stash-Test Pattern — Diagnostic Only)

If a mechanical check fails, the verdict is NOT `pass`. The baseline patch round-trip is still useful for diagnosing whether the failure is from this diff or pre-existing, but the result is `iterate` (with the failure as a finding for the generator) or escalation to the human (if the failure is environmental and the generator cannot fix it). A `baseline: true` failure is a fail-eligible discovery, not an absolution.

This is the discipline established by `.context/praxis/lessons/test-failures-never-out-of-scope.md` (weight 5). A passing verdict requires green type-check, green lint, green test, green build (plus green browser if `browser` is in `validations`). "Baseline-failing but not caused by us" is not a pass-eligible state. It is a fail-eligible state with a proximate cause that needs investigation, not absolution. Mis-classifying iteration-blocking as baseline ships broken work; carrying a baseline classification forward across multiple tasks compounds the problem (the chain authorises pass → documentation → commit each time, even though every link locally rational makes the chain globally destructive).

The baseline patch round-trip remains useful as a **diagnostic** to distinguish "this diff broke the build" from "the build was already broken when the diff arrived":

1. Save the generator's changes to your scratchpad, then set the working tree to the baseline (HEAD) with a patch round-trip:
   ```bash
   git diff HEAD --binary > <scratch>/wt.patch
   # Back up the generator's NEW (untracked) files separately; a reverse-applied patch does not remove them.
   git ls-files --others --exclude-standard -- <paths-in-the-diff> > <scratch>/untracked.txt
   # copy each listed file to <scratch>/untracked/<same-relative-path>, then remove it from the tree
   git apply -R <scratch>/wt.patch
   ```
2. Re-run the failing command. Capture its output.
3. Compare the error sets. If the baseline error set is identical to the post-diff error set, the failure is pre-existing.
4. Restore the generator's changes and prove the tree is back:
   ```bash
   git apply <scratch>/wt.patch
   # copy each file in <scratch>/untracked/ back to its path
   git diff HEAD --binary | cmp - <scratch>/wt.patch && echo restored
   ```
   **Never use `git stash -u` (or `git stash push -u`) in this repo.** The untracked root-owned Docker bind-mount dirs (`docker/{mysql,nginx,php}`) make it abort partway, and the pds-2-2 generator lost track of an untracked test file that way (recovery needed a pre-saved diff). Plain `git stash` is replaced by the patch round-trip above for the same reason: it is one flag away from the unsafe form and it does not touch untracked files, so the baseline run would still see the generator's new files.

The diagnostic informs the **finding** that goes back to the generator (or, when truly environmental and outside the generator's reach, the escalation message to the human). It does NOT change the verdict — a failed mechanical check is `iterate` (or `fail` on iteration 3) regardless of whether the failure pre-existed. The `baseline: true` flag may still be set on the check in the handoff to record the diagnostic, but it carries no verdict-shifting weight; reviewers and downstream readers should treat it as descriptive metadata only.

**When the failure is genuinely outside the generator's scope** (e.g., a Docker daemon crash, a missing system binary, an environment misconfiguration the task brief does not authorise the generator to repair): escalate to the human via the qualitative-feedback section, not via a `pass` verdict. The orchestrator can route the escalation to a separate fix commit (the canonical example: `[ce]: fix - Restore validation gates by installing missing @testing-library/dom peer dep`) without compromising the task's gate.

**When to skip the diagnostic:** if any error in the output names a file the generator's diff touched, the diff caused the failure; skip the round-trip and report the finding directly.

---

## Phase 2: Browser Testing (Conditional)

This phase runs ONLY if `browser` is present in the task's `validations` array AND all mechanical checks passed. If `browser` is not in the validations array, skip this phase entirely and set the browser status to `not-applicable`.

### Astro static-preview road-test (Isolated Sub-Package Variant)

When the browser-validated deliverable lives in an **isolated Astro static site** (`marketing-site/`, `docs-site/`) rather than the WordPress plugin, the render target is the built `dist/` served by the Astro **preview** server — NOT the WordPress admin, and NOT the Docker stack. Skip the Docker Pre-Check and every WP-admin-specific subsection below (post-type resolvability, config-gated premium screens, nonce/REST checks, `_sekeditor_data` fixtures, bundle-freshness against the plugin outDirs); substitute this sequence:

1. **Build, then serve `dist/` from inside the sub-package.** A `.astro` edit is inert until `astro build`, so always rebuild before re-testing:
   ```bash
   cd <sub-package> && npm run build && npm run preview   # run the preview in the background
   ```
   `npm run preview` serves the freshly built `dist/` (the real output), never the `.astro` source.
2. **Resolve the preview URL from its startup banner** (Astro prints `host:port`, commonly `http://localhost:4321/`) and confirm it is reachable (`curl -sI <url>` → `200`) before driving the browser.
3. **Set the viewport explicitly** with `agent-browser set viewport <w> <h>` — the `resize` / `--viewport` / bare `viewport` forms do not exist. Compose `mouse down` + `mouse up` where a single `mouse click` is unavailable.
4. **Reduced-motion first.** For any reduced-motion assertion, run `agent-browser set media reduced-motion` FIRST, then load/act — the media state must be set before the surface renders, or the captured motion is the unsuppressed variant.
5. **Absolute screenshot paths only** — save to `<task-folder>/handoffs/screenshots/` with a fully-qualified path (a relative path is misparsed as a CSS selector; see Screenshot Directory Setup).
6. **Stop the backgrounded preview server by PID + port-probe.** The process cmdline is `node …/astro.mjs preview`, so `pkill -f "astro preview"` NEVER matches — resolve the real PID (`ps aux | rg 'astro.mjs preview'`), kill it, and confirm shutdown by port-probe (`curl <url>` → connection refused), NOT `pgrep` (which matches the probe command's own line and reports a false positive).
7. **Serve one tree at a time when you measure a second copy.** A `cp -a` scratch copy of the site (a before/after comparison, the other `PRO_AVAILABLE` branch, a mutant) carries the original's preview state, so `astro preview` in the copy reports "already running" and does not start; the next measurement then hits connection refused, or the original tree. Stop the current preview (item 6, or `npx astro preview stop` from its directory), confirm its port refuses, then start the next tree's preview, and probe each port with `curl -sI` before driving the browser. Origin: go-live gl-7.55-1 (generator friction 1 and deviation 1: the second preview silently did not start and the first measurement round hit connection refused); phase-7.55-review Section 3 Rec 2.

If the section/page under test is not yet wired into a routable page (a component-library phase composes sections into pages only in a later phase), temporarily wire the target into a throwaway placeholder page (e.g. `src/pages/index.astro`), build, road-test, then revert that page **byte-identical** and confirm with `git diff` empty — leave no scaffolding behind. Evidence: marketing-site ms-2-3/2-4/2-5 each re-derived this preview-server re-scope and independently hit the `pkill`-substring, viewport-subcommand, and reduced-motion-ordering frictions.

### Large Output Handling (Bash Preview Truncation)

When a Phase 1 or Phase 2 Bash command emits output that exceeds the inline preview size, Claude Code returns a stub line of the form `output saved to <path>` (or similar) and writes the full output to a temp file rather than streaming it back inline. Common offenders: `make test` with verbose PHPUnit output, full `npm run test` runs, Playwright dispatches with a busy console layer, `npm run build:premium` rendering hundreds of bundled-asset lines.

Do NOT re-run the command hoping the second invocation will be shorter — the truncation is deterministic on output size, not on transient streaming behaviour. Instead, Read the persisted output file directly using one of these patterns:

- **Tail-equivalent**: `Read` the file with `offset` set near end-of-file. For a 2000-line test log, `Read(<path>, offset=1900)` shows the last ~100 lines containing the test-suite summary, pass/fail counts, and failure stack traces. This is the canonical pattern when the output's signal-bearing content is the trailing summary block.
- **Head-equivalent**: `Read(<path>)` with no offset shows the first 2000 lines — useful when the failure surfaced early and the rest of the log is repeat content.
- **Range-equivalent**: `Read(<path>, offset=<start>, limit=<n>)` shows a specific range — useful when an earlier evaluator iteration's output named a line number (e.g., "see line 1450 for the first test failure").

The friction point is recurring across phases (ifm-3-1 and ifm-3-2 evaluator process reflections both noted it independently). When in doubt, prefer the tail-equivalent shape: the summary block at end-of-file is where verdict-relevant signal usually lives. Do NOT use a chained Bash command like `Bash("tail -n 100 <path>")` to bypass — the Read tool is the canonical mechanism for persisted output and avoids re-triggering the truncation.

### Docker Pre-Check

Before running any browser tests, verify that Docker containers are running and the WordPress site is reachable. Read `config/commands.json` for the commands:

1. Run the `docker-status` command (under `wordpress` key) to check container state.
2. If containers are not running, run the `docker-start` command to bring them up.
3. Run the `site-check` command to verify the WordPress site is accessible.

Only proceed with browser testing after the site-check passes. If the site is unreachable after starting Docker, report this as a blocker in the evaluator result.

### Multi-Statement Docker-Side PHP Readback — Prefer `eval-file` Over Inline `wp eval`

For ANY multi-statement docker-side PHP readback — not only service re-instantiation, but any `$wpdb` query script, any decode-and-inspect of stored meta, any multi-line introspection of plugin state — write the script to a file and run it via `docker cp <script.php> <php_cli>:/tmp/ && wp eval-file /tmp/script.php` rather than an inline multi-line `wp eval "..."` (or `make wp-cli CMD='wp eval "..."'`). Inline `wp eval` with multiple statements fatals on nested-quote / backslash escaping — the escaping trap is generic to any multi-statement readback, and re-deriving the `eval-file` workaround per task burns cycles. See the `wp-eval-bootstrap-globals.prefer-eval-file` note under `config/commands.json` (which also covers the companion trap: bootstrap top-level globals like `$configLoader` are not reachable via `global $x;` inside an eval scope — re-instantiate the service with the same constructor inputs `section-editor-kit.php` uses). Reference: rest-security-hardening rsh-2-2 evaluator — an inline multi-statement `wp eval` fataled on quote escaping and was resolved via the `docker cp` + `wp eval-file` pattern.

**Name the class fully qualified, and mind `eval-file` scope.** When a task's evaluator prompt asks for your own `wp eval` / `wp eval-file` probe, the prompt must name the fully qualified PHP class under test (for example `\SEKEditor\ConfigTransformer`; the free plugin's classes live in `namespace SEKEditor;`, migrations in `SEKEditor\Migrations`, Pro's in `SEKEditorPro`). Task authors: write the fully qualified name into the probe instruction. Evaluators: if the prompt gives a bare class name, read the file's `namespace` line (`rg -n '^namespace' <file>`) before the first eval instead of guessing. The service-wiring rules are in `config/commands.json` → `wp-eval-bootstrap-globals`. Inside a `wp eval-file` script, top-level variables are function-scoped, not globals, so a function or closure in the script cannot see them through `global $x;`: read them through `$GLOBALS['x']`, or pass them in as parameters (`use (...)` for closures). Origin: plugin-directory-submission pds-4.5-1 evaluator (two failed `wp eval` tries before finding `\SEK\ConfigTransformer`) and the pds-4.5-review probe (an `eval-file` helper function could not see the script's top-level variables); pds-4.5-review Section 3 Rec 2.

### Browser-Smoke Target Resolvability (Pre-Authoring Check)

Before authoring or running any agent-browser smoke step, verify that the step names a **resolvable target handle** — a post-type slug that is actually registered, or a post id that actually exists — NOT merely a config-registry key. A config file named as the feature's enablement coordinate (e.g., `main.yaml`) is not automatically a browsable post-type slug: in this codebase `main` is a `ConfigLoader` fallback config key (`ConfigLoader.php:80-93`), so navigating to `?post_type=main` returns a 404 even though the feature is genuinely enabled via `main.yaml`. The equivalent browsable target is a registered post type that inherits that config through the same fallback (e.g., `page` inherits `main.yaml`'s `preview: true`).

Confirm the target resolves before authoring the smoke step, and pre-state the fallback so the executor does not burn a 404 detour re-deriving it:

```bash
# Confirm the post-type slug is actually registered (config-registry fallback keys are NOT browsable slugs):
docker exec <site>_php_cli wp post-type list --url=<site>
# OR confirm the specific post id exists:
docker exec <site>_php_cli wp post get <id> --field=post_type --url=<site>
```

If the smoke step's navigation target is a config-registry fallback key rather than a registered slug / existing id / reachable URL, that is an authoring defect — flag it and substitute the resolvable equivalent before running the scenario. Reference: lpl-1-1 evaluator (`post_type=main` 404 detour before validating the equivalent `page` type); lesson `config-enablement` (weight 1, resolvable-coordinate clause).

### Config-Gated Premium Screen — Resolve Gate State BEFORE Navigating

Some premium admin screens only exist when a theme-shipped config file is present and valid (the canonical case: the two Global Sections screens exist only when the active theme ships a valid `global.yaml`; their `load-{hook}` help hooks harmlessly never fire otherwise). For any such config-gated screen, resolve the gate state as an explicit **pre-navigation** step rather than navigating and reading the outcome off a render-or-fail — a navigate-and-fail cannot distinguish "the gate is correctly closed" from "the screen is broken", and burns a detour re-deriving which theme supplies the config.

Before navigating a config-gated premium screen, confirm the active theme and that it ships the gating config:

```bash
docker exec <premium-php-cli-container> wp theme list --status=active --url=<premium-site>
# then confirm the active theme actually ships the gating config file, e.g. global.yaml:
docker exec <premium-php-cli-container> sh -c 'ls -1 web/app/themes/<active-theme>/*.yaml'
```

If the gate is closed (the active theme ships no valid gating config), the screen is legitimately unreachable live — do NOT attempt a live negative by navigating and expecting a 404/absent tab. Record the absent branch as PHPUnit-proven per `browser-crash-fallback-via-analysis` (the shipped catch-all theme carries the config, so the absent branch is unreachable in the browser) and reserve the live browser check for the present branch. Reference: in-plugin-docs ipd-4-1 (Global Sections gate; the absent branch proven in PHPUnit, the present branch confirmed live on the premium site).

**Gate closed for the POSITIVE checkpoints too — theme-switch → run → restore is the canonical recovery, not a PHPUnit-only fallback.** The paragraph above covers the *negative* branch (an absent tab/404), which stays PHPUnit-proven. But when the role matrix needs the screen *present* — the positive checkpoints exercise the live screen — and no currently-active theme ships the required config (e.g. `global.yaml`), the gate is closed for *all* checkpoints, not just the negative one. Do NOT fall back to PHPUnit-only for the positive branch. Instead, temporarily activate a theme that *does* ship the gating config, run the full role matrix live, then restore the original theme and re-run `make isAccessible` to confirm the site is left as found:

```bash
# Record the original active theme, switch to one that ships the gating config, run the matrix, then restore:
docker exec <premium-php-cli-container> wp theme list --status=active --url=<premium-site>   # note the original
docker exec <premium-php-cli-container> wp theme activate <config-shipping-theme> --url=<premium-site>
# … run the full live role matrix against the now-reachable screen …
docker exec <premium-php-cli-container> wp theme activate <original-theme> --url=<premium-site>   # leave site as found
cd {working-directory} && make isAccessible
```

This theme-switch → run → restore sequence is the expected move whenever the config gate blocks *all* browser checkpoints — name it, do not re-derive it per phase. Reference: rest-security-hardening rsh-1-1 evaluator — the active `starterkit` theme shipped no `global.yaml`, closing the gate for all three global-sections checkpoints; the evaluator inferred the theme-switch (to `sage`) + restore recovery only after a full research round-trip this note removes.

### Plan-Required Live Check With an Absent Precondition

A plan-required live check whose precondition is absent on the dev site (an inactive integration plugin such as Yoast, a theme or config gate such as the `global.yaml` gate above) is run by establishing the precondition and restoring it afterwards: activate the plugin, run the check, deactivate it; switch the theme, run the check, switch back (`config/commands.json` → `browser-testing.premium-global-sections-theme-gate`). Record both moves and the restore in your result. If establishing the precondition is impossible, the check is recorded as a deviation (`budget_counted: false`, `notes` naming the substitute evidence and why the precondition could not be met). It is never silently replaced by static evidence. When the generator's handoff substitutes static evidence (a bundle grep, a `typeof` probe) for a plan-required live check without such a deviation, run the live check yourself; if you cannot, raise it as feedback for the generator (run the check, or record the deviation), never as an accepted substitution. Origin: public-source-launch psl-2-5, whose plan named "the Yoast bridge reading `window.sekeditorCurrentValues`" as a browser check (`project-plan.md:290`); the generator substituted a static probe because Yoast was inactive (`generator-result-1.md:126`) and the evaluator accepted it; the phase review activated Yoast and found the bridge never registers on Yoast 27.6, a shipped defect the plan's check would have exposed (phase-2-review O1, Section 3 Rec 8).

### Direct-Fetch Negative-Role REST Check — Nonce-vs-Capability 403 Distinction

When a browser checkpoint verifies a raised capability by firing a direct `fetch()` REST request as a lower role and asserting a 403 (the canonical case: confirming an Editor can no longer POST/PATCH/DELETE a route raised to `manage_options`), a bare status-403 assertion is **not** sufficient — it silently accepts a `rest_cookie_invalid_nonce` (nonce-validation) 403 as if it were a capability rejection. `window.wpApiSettings` is NOT localized on every page a lower role can reach, so a fetch that relies on it may fail the nonce check *before* the capability check ever runs, producing a false-positive-shaped 403.

Obtain the nonce via `admin-ajax.php?action=rest-nonce` (not `window.wpApiSettings`), then assert the response body `code` is exactly `rest_forbidden`:

```js
const nonce = await (await fetch('/wp-admin/admin-ajax.php?action=rest-nonce', { credentials: 'same-origin' })).text();
const res   = await fetch('/wp-json/sekeditorp/v1/global-sections', {
  method: 'POST',
  headers: { 'X-WP-Nonce': nonce, 'Content-Type': 'application/json' },
  credentials: 'same-origin',
  body: '{}',
});
const body = await res.json();
// PASS requires BOTH: res.status === 403 AND body.code === 'rest_forbidden'
// body.code === 'rest_cookie_invalid_nonce' is a nonce failure, NOT a capability rejection — that is a FAIL-to-set-up, re-run with a valid nonce.
```

A capability rejection returns `code: 'rest_forbidden'`; a nonce failure returns `code: 'rest_cookie_invalid_nonce'`. A capability review must never conflate the two — assert the body `code`, not just the status. Reference: rest-security-hardening rsh-1-1 evaluator — the first live editor POST returned a 403 whose body was `rest_cookie_invalid_nonce` (nonce, not capability); the evaluator had to detect the false-positive shape, fetch a real nonce via `admin-ajax.php?action=rest-nonce`, and re-run to obtain a true `rest_forbidden` 403.

### Section-Bearing Fixture Discovery (No Hardcoded Post IDs)

When a browser scenario needs a section-bearing page to exercise (live preview, section rendering, migration UX, anything keyed on stored section data), DISCOVER the target by property rather than trusting a named post id from the task brief. Hardcoded fixture ids drift across DB resets: a "known section-bearing page" id baked into a prompt may not exist in the current Docker snapshot, and navigating to it burns discovery round-trips falling back to whatever page actually has data.

Discover a `post_type=page` entry whose `_sekeditor_data` postmeta is non-empty, then use its real id:

```bash
# List candidate pages, then find one carrying non-empty _sekeditor_data:
docker exec <site>_php_cli wp post list --post_type=page --field=ID --url=<site>
docker exec <site>_php_cli wp post meta list <id> --keys=_sekeditor_data --url=<site>
```

Resolve the real container name with `make ps SITE=<site>` before the `docker exec` — the `<site>_php_cli` form is a placeholder, not a guaranteed literal (see the Container-name reference note in the Playwright-Dispatch Variant). Reference: lpl-2-1 and lpl-2-2 evaluators both lost round-trips to the nonexistent posts 222/224 named in their briefs before falling back to the page that actually held section data.

### CLI Reference

Before running any browser tests, execute `agent-browser --help` to get the current CLI reference. This ensures you have up-to-date command syntax.

### Screenshot Directory Setup

Before running any browser tests, create the screenshots directory inside the task folder:

```bash
mkdir -p <task-folder>/handoffs/screenshots/
```

All screenshots MUST be saved to `<task-folder>/handoffs/screenshots/` using explicit paths. Never use the bare `agent-browser screenshot` command without a path argument. Never save screenshots to `/tmp/`.

The path passed to `agent-browser screenshot` MUST be **absolute**. A relative path (e.g. `handoffs/screenshots/shot.png`) is misparsed by the CLI as a **CSS selector** rather than an output-file path — the capture silently targets nothing and no file is written, producing a confusing false-negative. Resolve the task-folder screenshots directory to an absolute path before capturing (e.g. `agent-browser screenshot "$(pwd)/handoffs/screenshots/shot.png"` when the working directory is the task folder, or pass the fully-qualified path directly).

### Bundle Freshness Check (Browser-Validated TypeScript Edits)

Before running any browser scenarios against a task whose diff includes `.tsx` or `.ts` source-file edits that compile into the runtime bundle, verify the dist bundles are newer than the modified source files. The browser executes the compiled JS chunks from the two per-profile outDirs — `site/web/app/plugins/section-editor-kit/dist/assets/main-*.js` (free) and `site/web/app/plugins/section-editor-kit-pro/dist/assets/main-*.js` (premium); if those chunks predate the source edits, the browser runs the pre-fix bundle and any agent-browser checkpoint produces a false-negative even though the source-level fix is correct. A bare repo-root `dist/assets/main-*.js` (no plugin-path prefix) is stale pre-no-dev-harness cruft — the dev harness that emitted it was removed; the real build outputs are the two per-profile plugin outDirs above, so never `stat`/grep the repo-root `dist/`. This is the canonical iter-1 burn shape that `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) protects against.

The check is mechanical and applies to BOTH agent-browser interactive scenarios AND Playwright dispatches (the Playwright-Dispatch Variant repeats the check at its #4 entry; this subsection is the broader form that runs unconditionally for any hook/component-fix evaluator with a browser-validation phase).

**`npm run build` is the free build; Pro builds separately.** Since public-source-launch psl-1-5 (plan decision P1) there is one build profile, `build-profiles/free.yaml`. `npm run build` (alias `build:free`) writes `site/web/app/plugins/section-editor-kit/dist`, and `npm run build:premium` (`tsc -p pro/tsconfig.json --noEmit && vite build --config pro/vite.config.ts`, run through `scripts/if-pro.mjs`) writes `site/web/app/plugins/section-editor-kit-pro/dist`. A task whose diff touches `src/`, `pro/src/`, `vite-plugins/`, `vite.config.ts`, `pro/vite.config.ts` or `build-profiles/free.yaml` runs both builds before any browser scenario on either site. A Pro-only diff (`pro/src/**`) needs `build:premium`; a free diff needs both, because Pro's bundle includes free's source. The freshness check (the `stat -c` comparison below) catches a stale bundle on either site, but running both builds first avoids the round trip. Origin: public-source-launch phase-1-review Section 3 Rec 1, replacing the pre-psl-1-5 note that a bare `npm run build` rebuilt only the premium profile (field-type-coverage-audit ftc-7.5-1).

```bash
cd {working-directory} && stat -c "%y %n" \
  site/web/app/plugins/section-editor-kit/dist/assets/main-*.js \
  site/web/app/plugins/section-editor-kit-pro/dist/assets/main-*.js
# The two per-profile plugin outDirs above are the real build outputs. Do NOT stat a
# bare repo-root `dist/assets/main-*.js` — that path is stale pre-no-dev-harness cruft.

cd {working-directory} && stat -c "%y %n" \
  $(git diff --name-only | rg -F '.ts')  # source files modified in this diff
```

Compare the two outputs by timestamp. The pass condition: every dist bundle timestamp is newer than every modified source file timestamp. Use `stat -c "%y %n"` (not `ls -lt`) — the user's shell aliases `ls` to `eza`, which does not support `-lt` against file arguments uniformly.

If the bundle is older than any modified source file, the bundle is stale. The fall-through path:

```bash
cd {working-directory} && npm run build:free && npm run build:premium
```

Re-run the `stat -c` check after the rebuild to confirm the new dist timestamps are now newer than the source timestamps. Only proceed to agent-browser scenarios (or Playwright dispatch) after the freshness check passes.

A failure of the freshness check is a hard precondition gap — the browser would execute stale code, and any subsequent checkpoint result (pass OR fail) would be uninterpretable. Do not skip the rebuild and proceed; do not paper over the staleness with a "the agent-browser saw the right thing" handwave.

**Content-grep, not hash-transition, when the build is deterministic.** When Vite's content hashing is deterministic and the source was already rebuilt upstream (generator rebuilt before handoff, or `dist/` already reflects the edit), the rebuilt chunk is byte-identical, so its content hash does NOT move — an identical `main-*.js` hash is the expected outcome, not a stale-bundle signal. In that case the freshness signal is a **bundle-content grep**: confirm the new runtime symbol is present in the built chunk (`rg -F '<newRuntimeSymbol>' site/web/app/plugins/section-editor-kit/dist/assets/main-*.js`, e.g. `googleMapsKey`) AND anti-grep that the removed build-time symbol is absent (`rg -F '<removedBuildSymbol>' … ` returns zero, e.g. `VITE_GOOGLE_MAPS`). Do not force a spurious source edit to manufacture a hash change (`bundle-rebuild-precondition-for-typescript-regressions`, deterministic-hash sub-case).

Reference: field-type-coverage-audit ftc-7-1 evaluator (Phase 2 Bundle Freshness Check) — the generator had already rebuilt before the evaluator dispatched, so the check returned clean on first invocation; the discipline scales to any future TS-bundle-edit + browser-verification combination.

### Patterns

**Viewport sizing for modal/overlay tasks**: Before running any browser scenarios that involve modals, dialogs, or fixed-position overlays, set the viewport to a size that ensures the overlay is fully visible: `agent-browser set viewport 1280 900`. Modals may render below the fold at smaller viewport sizes, leading to false-negative test failures.

**Session lifecycle**: `open` → `snapshot -i` → interact → re-snapshot → `screenshot` → `close`

**`@ref` selector pattern**: Always run `snapshot -i` first, then use `@ref` values from the snapshot output. Never pass label text directly.

**Checkpoint naming**: Use zero-padded numbers and descriptive suffixes — `checkpoint-01-description.png`, `checkpoint-02-description.png`. The path must be absolute.

**Authentication**: Read credentials from `config/commands.json` under `wordpress.<site>.credentials` (`wordpress.free` / `wordpress.premium`; the bare `wordpress.credentials` is the premium default) and the login URL from `wordpress.<site>.login-url`. The login sequence is `config/commands.json` → `browser-testing.wp-login-flow` (it is not under `wordpress`). The curl shape and the session-confirmation rule are in the Docker Preflight section's "Authenticated WordPress checks" paragraph.

**React combobox/select interaction**: React combobox/select widgets (Radix, shadcn, custom) do NOT respond to `agent-browser select @ref value`. The shadcn/Radix dropdowns in this plugin (the Type select, display-mode selects, the LinkField link-type picker, and every other Radix-based dropdown in the editor) must be driven via the click-snapshot-click sequence. See the named subsection **"Shadcn Custom-Combobox Interaction Pattern"** below for the full rationale, the canonical command sequence, and the portal-popover invariant; this bullet is the short reference inside the Patterns checklist.

**Known WordPress admin slugs for the config-editor plugin**: prefer direct `admin.php?page=<slug>` navigation over clicking menu items — submenu clicks are unreliable via agent-browser. The current slugs are:

- `sekeditor-config` — Sections list page
- `sekeditor-config-content-types` — Content Types list page
- `sekeditor-config-edit` — Edit page (reached via row action from either list)

Use these instead of re-discovering slugs from menu labels each iteration.

**Iframe / live-preview host verification — check `contentDocument`, not the `src` attribute**: when verifying that a live-preview iframe has loaded real content, do NOT assert on the iframe's `src` attribute. The SEK preview host (`PreviewPanel.tsx:75-109`) populates the frame via `document.open()` / `document.write()` / `document.close()` into the frame's `contentDocument` — it never sets a `src` URL, so a `src`-attribute check tests a mechanism this preview host does not use and either finds nothing or an unrelated placeholder. Verify the actual load instead with two independent signals: (1) a network-log capture of the `POST /sekeditor-preview/{id}/full` request that fetches the rendered markup, and (2) a `contentDocument` assertion (`readyState === 'complete'` and a non-empty `body`) confirming the written document mounted. Prefer capturing both — the network POST proves the fetch fired, the `contentDocument` check proves the response reached the frame.

**Reaching the field-type picker — two navigation paths**: the field-type picker UI is reachable via two routes. Use the faster path first; the indirection path is a fallback when the section list is empty or unavailable.

- **Preferred (faster) path**: `sekeditor-config` (Sections list) → click Edit on any existing section → the picker is rendered as the section editor's "Add Field" panel. This path requires one navigation + one click and works on any seeded site.
- **Alternate path**: `sekeditor-config-content-types` (Content Types list) → click Edit on a content type → click Edit on one of its sections → the picker renders. This adds an extra click hop through the content-type indirection and is only worth attempting when the Sections list is empty (e.g., a fresh site with no seeded sections) or when the test scenario specifically requires routing through a content-type binding.

Originated from field-type-coverage-audit ftc-5-1 evaluator reflection: the original prompt routed to `wce-config-content-types`, which adds the content-type indirection step. Documenting both paths inline lets future evaluators choose the faster one without re-discovering it.

**Snapshot refs are stale after scroll**: scrolling the page invalidates the refs captured in the most recent `snapshot -i`. After any scroll, re-snapshot before clicking or filling.

**Cross-origin HTTPS trust — `--ignore-https-errors` is a launch-time flag**: agent-browser trusts the local dev cert **per-origin**. A single session that spans both the free origin (`config/commands.json` → `wordpress.free.domain`) and the premium origin (`wordpress.premium.domain`) — e.g. verifying the same enqueue/negative-check on both sites — must pass `--ignore-https-errors` **when the browser is launched**; it cannot be added to an already-running daemon. Recovery when the second origin fails cert validation is `agent-browser close` then relaunch with the flag before opening the second origin. Launch with the flag from the start for any dual-site scenario rather than discovering the per-origin denial mid-run.

**wp-admin page-body refs require a scoped snapshot**: a top-level `agent-browser snapshot -i` on a wp-admin page returns the 60+-entry left-nav sidebar tree and often does NOT surface the page-body refs you need. Scope with `snapshot -s '#wpbody-content'` to reach the page body (h1, island mount points, list tables, form controls). This is the same scoped-snapshot discipline the codebase already applies to wysiwyg surfaces (`#wp-wysiwyg-<id>-wrap`); it generalises to any wp-admin page-body interaction.

**WordPress admin-chrome controls use the `snapshot -i` then `click @ref` idiom — never pass label text**: to click a WordPress admin-chrome control (the Help dropdown toggle, the Screen Options toggle, and any other button in the admin header/screen-meta chrome), do NOT reach for a label/role locator such as `agent-browser find role button Help click` — that form returns a Zod validation error and burns an iteration. Run `snapshot -i` first, read the control's `@ref` from the snapshot output, then `click @<ref>`. This mirrors the project-wide `@ref`-not-label rule (see the `@ref` selector pattern above); it is called out separately here because admin-chrome controls (Help, Screen Options) are the recurring first-try friction point on any Help-tab / screen-meta browser checkpoint.

### Shadcn Custom-Combobox Interaction Pattern

Shadcn custom comboboxes (the `<Combobox>` built on Radix `Popover` + `Command`, e.g., the LinkField link-type picker, the relational-field SearchCombobox, the field-type picker) are NOT native HTML `<select>` elements. `agent-browser select @<comboboxRef> '<option-value>'` is the action shape for native `<select>`; on a shadcn combobox it fails with "Element not found or not visible" (or appears to succeed silently while leaving form state unchanged), because the dropdown options live in a **portalled popover** that is mounted outside the combobox trigger's DOM subtree and is only present in the document after the open-click fires.

The portal-popover invariant is the load-bearing mechanic: the combobox trigger is a `<button>` (or styled `<div role="combobox">`); on click, Radix Popover portals a separate `<div>` containing the `<Command>` list to `document.body` (or a `PortalContainerProvider`-supplied container). The option items exist only inside that portalled `<div>`, NOT inside the trigger element. A snapshot captured BEFORE the open-click cannot see the option refs because they do not exist yet; a `select` action on the trigger ref cannot reach into the portal because the portal is a sibling DOM subtree, not a child.

The canonical click-snapshot-click sequence:

```bash
agent-browser snapshot -i                  # capture the current state; locate the combobox trigger @ref
agent-browser click @<comboboxRef>         # opens the portalled popover; the option list now exists in the DOM
agent-browser snapshot -i                  # REQUIRED — re-captures the DOM so the newly-mounted option refs become addressable
agent-browser click @<optionRef>           # selects the option by its newly exposed ref from the second snapshot
```

The second `snapshot -i` is non-optional. Skipping it leaves the evaluator working from the pre-open snapshot, in which the option refs do not exist; any `click @<guessed-ref>` against a label-text-derived guess will fail. The "snapshot between open and select" discipline is the invariant — it is not a matter of preference or speed.

Recurring across both generator and evaluator surfaces (field-type-coverage-audit ftc-7-1 generator hit "agent-browser select on non-visible element" twice; the evaluator hit "select command failed on combobox ref" once); shadcn comboboxes are pervasive in this codebase (LinkField, PostObjectField, UserField field-type picker, the Type select in the section editor, every display-mode dropdown). Codifying the click-snapshot-click sequence with the portal-popover rationale lowers the per-task discovery cost to zero.

If a future shadcn combobox surfaces a different popover-mount strategy (e.g., inline popover via `forceMount` without portalling), the trigger-vs-portal distinction may relax — but the click-snapshot-click sequence remains correct because the option refs still only exist after the open-click renders them. The discipline generalises to any popover-based widget where the options are mounted on-demand.

### Form-Rendering Tasks: Save Round-Trip Is Mandatory

If the feature under test renders a form, the browser scenario list MUST include at least one scenario that exercises the complete save round-trip — not just the render. A render-only scenario list is insufficient and the evaluator must report this gap.

The required scenario sequence for any form-rendering task:

1. Navigate to the form page.
2. Fill the form with realistic values (use `@ref` selectors from a `snapshot -i` capture).
3. Click the submit button.
4. Verify the expected success notice appears on the resulting page.
5. Assert the underlying side effect: for file-writing features, read the target file from disk and verify its contents; for DB-writing features, query the row; for redirecting features, verify the destination URL is correct.

Render-and-mount checkpoints ("does the React app boot?", "does the hidden input sync on field edit?") are necessary but not sufficient. A feature whose purpose is to edit-and-save data must be validated end-to-end by the browser layer, because unit tests typically cannot cover the cross-cutting constraints (capability stripping, hook wiring, redirect targets, filesystem permissions) that break real submissions.

If the task's browser scenarios omit a save round-trip, treat this as a qualitative finding in Phase 3 and recommend the task be iterated with the missing scenario added.

### Round-Trip Validation Gate (Save-Path Tasks)

For save-path tasks, the evaluator MUST enforce a hard round-trip gate: load fixture → edit form → save → re-load → diff against original. Only intentional changes from the test scenario are permitted in the diff. Any other change — silently dropped fields, added keys, bool-to-string coercion, nested structure loss — is a finding, not a "side effect". This gate runs in addition to the mechanical checks in Phase 1 and must be exercised before the evaluator returns a pass verdict on any save-path task.

### Byte-Level Diff for Save-Path Changes

When a task touches the save path (`Yaml::dump()`, `ConfigFileManager::writeFile()`, or equivalent), the evaluator MUST perform a byte-level diff of the round-trip output against the fixture and flag every unexpected change as a finding. This is symptom-agnostic: it absorbs bool-coercion regressions, flow-style collapse, sequence-layout drift, and any future serialization artefacts the hardcoded checks would miss. "Unexpected" means anything the task scenario did not intentionally edit — the bar is not "changes the task intended" but "changes that appear in the diff".

For all other command syntax, refer to the `agent-browser --help` output.

### Test Data Restoration

After completing browser save round-trip scenarios, restore any modified data files to their HEAD state to prevent side effects on subsequent test runs or iterations. Run `git checkout -- <file>` for any YAML or config files that were modified by the save round-trip test. This prevents cross-iteration contamination where a previous save round-trip's output becomes the input for the next iteration's test.

### Do Not Use Committed Shipped Fixtures as Round-Trip Test Beds

Committed shipped fixtures (e.g., `site/web/app/themes/sage/resources/views/blocks/content-22.yaml`, `src/dev/configs/showcase.yaml`, any YAML that ships to users as example/reference configuration) MUST NOT be used as the target of browser round-trip save tests. Saving through a fixture can strip or reorder its contents, and if the mutated state is captured in the commit diff, the fixture is permanently corrupted in history. This happened in config-editor-fixes cef-5-2 iteration 3: `content-22.yaml` lost a pre-existing inline `meta_tag` section during a round-trip test and the reduced state was committed as part of the Phase 5 changeset, creating a data-loss regression.

Instead, prefer one of the following test-bed strategies:

1. **Clone to a throwaway path**: Copy the fixture to a temporary location (e.g., `content-test-$(date +%s).yaml`) at the start of the scenario, run the round-trip against the clone, and delete the clone at the end. The shipped fixture is never touched.
2. **Exclude the test-bed file from the commit**: If you must run the scenario against a real fixture, copy the fixture to your scratchpad before the scenario, run the scenario, then copy it back and confirm with `cmp` before the orchestrator commits (no `git stash`, see Baseline-Failure Triage).
3. **Use the dedicated test-fixtures directory if one exists**: If the project has a `test-fixtures/` or `scripts/test-data/` directory meant for scratch round-trips, use that instead of a shipped example.

If the scenario-under-test requires the specific shape of a shipped fixture (e.g., "load content-22, add a section, save, verify"), still clone first — the verification step reads from the clone, not from the shipped path. Save-round-trip assertions against shipped fixtures are a pre-incident even when the current run happens not to commit the mutation; one forgotten restore step permanently corrupts the fixture.

When reviewing the generator's browser scenario list, flag any scenario that names a committed shipped fixture as its save target and recommend the scenario be rewritten to use a cloned copy.

### Browser Test Failure

If any browser checkpoint fails, capture screenshots showing the actual state and include them in the evaluator result. Set browser status to `failed` and proceed to write the result with verdict `iterate` (or `fail` on iteration 3).

### Playwright-Dispatch Variant (Phase 6+ Spec-Suite Tasks)

When `browser` is in the validations array AND the deliverable is a Playwright spec under `tests/e2e/` (rather than an interactive agent-browser scenario), use this variant instead of the agent-browser flow above. The Playwright suite executes through `npx playwright test --project=<project>` and produces structured artefacts (HAR, trace zip, screenshots) under `test-results/` rather than the inline agent-browser checkpoint stream.

Discovered patterns from automated-e2e-tests Phase 6 (e2e-6-1 iter-1 → iter-3) — each was a real diagnostic chain that cost wall-clock time on first encounter; codifying them here reduces re-derivation in future Playwright-dispatch tasks.

#### Dispatch-Set Determination: Changed-Value Substring Sweep

Before deciding WHICH specs to dispatch, determine the dispatch set by the changed string *values* in the diff — NOT by which spec files the diff touched, and NOT by the source-form interpolated literal. This is the mechanical fix for the failure class in lesson `string-rename-breaks-value-asserting-e2e-specs` (weight 3): a rename or rewrite changes a string that untouched specs assert *by value*, and both the diff-touched-file heuristic and a full-literal `rg -F` sweep are structurally blind to it (regex locators and concrete-argument literals never match either).

Procedure — run whenever the diff changes any user-facing string that reaches the rendered DOM (button labels, toasts, banners, alerts, empty-state copy):

1. For every user-facing string whose *value* changed in the diff, extract a **stable substring** — the human-readable stem with all interpolation placeholders (`${…}`, `%s`, sprintf tokens) and their surrounding punctuation stripped out. For `` `Add a section` `` the stem is `add a section`; for `` `Migration failed${sectionContext}: target field \`${to}\` isn't in the current config, so the value stays where it was.` `` a stable stem is `isn't in the current config, so the value stays where it was`.
2. `rg -i` each stem across the entire `tests/e2e/` tree (both `free/` and `premium/`), NOT scoped to diff-touched files. Search the stem, not the full literal — a spec that hardcodes a concrete argument (`nonexistent_path`) or matches via a regex locator (`getByRole('button', { name: /add component/i })`, `getByText(/…/)`) is found by the human-readable stem and missed by the full interpolated literal.
3. Every spec that matches is added to the dispatch set, **even if its file is untouched by the diff**. Also sweep for the OLD (pre-change) stem: a spec still asserting the old value is a stale-assertion finding that must be updated in lockstep before the gate can pass.
4. A non-empty match set **forces** a Playwright dispatch of the matched specs. It overrides any "no diff-touched spec asserts editor strings" or "no e2e-asserted string changed" skip — those skip rationales are exactly the ones that let sba-7-review's H1 (three premium specs, `/add component/i`) and H2 (one free spec, concrete `nonexistent_path` literal) reach the red phase-exit gate.

Record the swept stems and the resulting dispatch set in the evaluator handoff so the dispatch scope is auditable by structure. Reference: sek-brand-application sba-7-review (H1 + H2).

#### Flavour Detection: Spot-Check vs Kitchen-Sink

The Playwright-Dispatch Variant has two flavours with distinct characteristics. Detect the flavour from the deliverable shape and apply the matching budget + cleanup expectations.

**Spot-check flavour**: Independent specs (each spec exercises one save-path round-trip; tests within a spec are independent of each other). Per-project wall-clock budget **120,000 ms** (2 minutes). Cleanup invariant verified after the dispatch but not per-test (specs each clean up their own filesystem state via `afterEach`). Pre-dispatch environmental checks below apply uniformly.

Indicators a spec is spot-check flavour:
- File path matches `tests/e2e/{free,premium}/spot-check-*.spec.ts`.
- Spec contains zero `test.describe.configure({ mode: 'serial' })` invocations.
- Each test in the spec is independently runnable.

**Kitchen-sink flavour**: Serial-chain scenario specs (multiple `test.describe` blocks each with `test.describe.configure({ mode: 'serial' })`; tests within a chain are sequentially coupled). Per-project wall-clock budget **300,000 ms** (5 minutes). Per-chain cleanup invariant: every chain that mutates filesystem state has a matching `afterAll` cleanup; cross-chain state coupling is a finding. Per-chain wall-clock checked against the 60,000 ms (60s) chain-split heuristic — chains exceeding the threshold are findings (split-recommendation, not pass-blocking).

Indicators a spec is kitchen-sink flavour:
- File path matches `tests/e2e/{free,premium}/kitchen-sink*.spec.ts`.
- Spec contains 1+ `test.describe.configure({ mode: 'serial' })` invocations.
- Cross-environment chain-number correspondence is a documented property (Chain N free ↔ Chain N premium).

Record the flavour detection in the evaluator handoff alongside the wall-clock measurement so downstream readers can interpret the budget headroom in the right context.

#### Pre-Dispatch Environmental Checks

Run these BEFORE invoking `npx playwright test`. Any failure is a hard precondition gap; report and STOP rather than dispatch into a known-broken state.

0. **Project-name verification (ifm-7.5-review T3)**: BEFORE dispatching any `npx playwright test --project=<name>` command, Read `playwright.config.ts` and confirm the `<name>` exists in the `projects` array. The canonical source of project names is `playwright.config.ts`'s `projects: [{ name: '...' }, ...]` block — NOT the task prompt, NOT the evaluator template, NOT the failing run's error message. Common drift: a task brief or evaluator prompt names `--project=premium` when the canonical name is `spot-check-premium`; the dispatch fails with `Project not found` and the iteration cost is one re-dispatch.

   ```bash
   cd {working-directory} && rg -F "name:" playwright.config.ts
   ```

   Expected: a list of project entries with `name: '<canonical-name>'` strings. Cross-check the project name(s) the evaluator is about to dispatch against this list before the first `npx playwright test` invocation. If the brief-named project does not appear, use the canonical name from the config and surface the drift as a finding for the brief.

   Reference: Phase 7.5 of inactive-fields-and-migrations originated this discipline. ifm-7.5-e2e-1's evaluator-prompt named `--project=premium` (the project does not exist); the evaluator self-corrected to `--project=spot-check-premium` after reading `playwright.config.ts`. Pre-confirming via the config read up front removes the iteration cost.

1. **Permalink structure (both Docker sites)**: every `/wp-json/` REST request 404s when `permalink_structure` is the default empty value. Verify both sites have a non-default permalink structure set:
   ```bash
   docker exec wce_free_php_cli wp option get permalink_structure --url=<free-site-url>
   docker exec wce_premium_php_cli wp option get permalink_structure --url=<premium-site-url>
   ```
   Expected: a non-empty string (e.g., `/%postname%/`). Empty string = blocker; spec REST calls will hit the `Unexpected token '<'` failure shape (see `templates/evaluator/playwright-failure-taxonomy.md` entry 3).

   **Container-name reference (T4 — ifm-4-review).** The wp-cli-capable container in this project is `wce_${SITE}_php_cli` (NOT `wce_${SITE}_wp_cli`) — the `php_cli` container has the wp-cli binary plus the right PHP extensions. If `docker exec` reports "no such container", run `make ps SITE=<site>` to read the live container name; do not hardcode a guessed name. Reference: ifm-4-2 evaluator hit `wce_free_wp_cli`-not-found in iter-1 and iter-2 before discovering the correct `_php_cli` suffix.

2. **Container env-var propagation**: when the spec consumes a runner-set env var (e.g., `WCE_E2E_FIXTURES`, `WCE_E2E_FIXTURES_PATH`), verify the var is visible inside the PHP-FPM container:
   ```bash
   docker exec <php-fpm-container> sh -c 'env | grep -E "^WCE_E2E"'
   ```
   The in-container pipe uses `grep`, NOT `rg` (`shared/shell-hazards.md` hazard 4). The three-layer propagation chain (runner `process.env` → docker-compose `environment:` → PHP-FPM pool conf `env[]`) must align (lesson `docker-runner-env-var-propagation-is-three-layers`). A var visible at layer 1 but missing at layer 3 is the classic e2e-3-3 carry-forward S7 failure mode.

3. **Leftover mu-plugin check**: any test-only mu-plugin copy-mounted by `globalSetup` should NOT exist in the working tree before the dispatch. A leftover from a crashed previous run will activate the mu-plugin twice (or pin a stale version) and contaminate the run:
   ```bash
   ls site/web/app/mu-plugins/ 2>/dev/null | grep -E '<test-mu-plugin-name>' && echo "LEFTOVER" || echo "clean"
   ```
   A `LEFTOVER` result is a hard precondition gap — clean it up before dispatching, NOT during.

4. **Bundle-freshness check (Playwright + `.tsx` edits)**: if any `.tsx` or `.ts` source file in the generator's diff is newer than the most recent built bundle, the spec dispatches against a stale bundle and any iteration-1 fix to runtime code is invisible. This is the canonical `bundle-rebuild-precondition-for-typescript-regressions` lesson (weight 5).

   Verify with `stat -c` (NOT `ls -lt`) — the user's shell aliases `ls` to `eza`, which does not support `-lt` against a file argument the same way:

   ```bash
   stat -c "%y %n" site/web/app/plugins/section-editor-kit/dist/assets/main-*.js
   stat -c "%y %n" site/web/app/plugins/section-editor-kit-pro/dist/assets/main-*.js
   stat -c "%y %n" $(rg --files -g '*.tsx' -g '*.ts' src/ | head -20)  # spot-check recent sources
   ```

   If the bundle timestamp is OLDER than any modified source file in the diff, run `npm run build:free` (and `npm run build:premium` if the spec exercises premium routes) before dispatching. Reference: T3 in ifm-4-review; ifm-4-2 evaluator hit the `ls -lt` / `eza` incompatibility identically in iter-1 and iter-2.

5. **WP / WCE Pre-Flight Discovery Sub-Disciplines (ftc-9-review R1)**: When the spec creates posts via REST against a custom post type, opens a `post-object` field dropdown, queries `/wp/v2/search?subtype=…`, OR uses `[role="combobox"]` as a locator, the evaluator runs ALL four pre-flights below before dispatching. These mirror the generator-side sub-disciplines in `templates/generator/playwright-spec-multi-layer.md` (Reachability Pre-Flight section); the evaluator runs them as confirmatory checks against the spec's actual content (not the generator's stated intent). A failing pre-flight is a hard precondition gap — surface as an iter-N finding for the generator and STOP rather than dispatch into a known-broken state.

   The four sub-disciplines (each independent; run all that apply):

   - **5.a Subtype-routing pre-flight**: if the spec creates a post via REST POST against a custom post type AND opens a `post-object` field dropdown that queries `/wp/v2/search?subtype=…`, verify the consuming section fixture's `options.post_type` matches the spec's created post type.

     ```bash
     rg -F 'options.post_type' tests/e2e/fixtures/sections/<section-handle>.yaml
     rg -Fn 'getSubtypes' src/components/fields/PostObjectField.tsx
     ```

     Expected: the fixture has `options.post_type: <spec-created-post-type>`. Reference: ftc-9-1 iter-2 (Phase 9 L2 finding).

   - **5.b `exclude_from_search` pre-flight**: if the spec queries `/wp/v2/search?subtype=<type>` against a `public => false` post type, verify the mu-plugin's `register_post_type(...)` call has `exclude_from_search => false` in its args.

     ```bash
     rg -A 30 "register_post_type( '<post-type>'" tests/e2e/mu-plugin/wce-e2e-fixtures.php | rg -F 'exclude_from_search'
     ```

     Expected: `exclude_from_search => false` appears in the args block. WP's `register_post_type` defaults `exclude_from_search` to `true` for non-public post types, excluding them from the search index entirely. Reference: ftc-9-1 iter-4.

   - **5.c WP-core REST search-handler subtype-gate pre-flight**: if the spec queries `/wp/v2/search?subtype=<type>` against a `public => false` post type, verify the mu-plugin extends `WP_REST_Post_Search_Handler` via the `wp_rest_search_handlers` filter — the `exclude_from_search => false` flag alone is NOT sufficient on WP 6.9.1+ because the handler's subtype list is built from `get_post_types(['public' => true, ...])` at construction time.

     ```bash
     rg -F 'wp_rest_search_handlers' tests/e2e/mu-plugin/
     rg -rn 'rest_post_search_subtypes' site/web/wp/wp-includes/  # MUST return zero — filter does not exist in WP 6.9.1
     ```

     Expected: the mu-plugin extends the search handler via `wp_rest_search_handlers`; the WP-core grep returns zero hits (sanity check that the briefing has not named a non-existent filter). Before naming any WordPress filter hook in a finding, runtime-verify the filter exists in the installed WP version. Reference: ftc-9-1 iter-5.

   - **5.d Combobox-locator discrimination pre-flight**: if the spec uses `[role="combobox"]` as a locator inside a section that may render multiple Radix-based widgets, verify the locator discriminates between `input[role="combobox"]` (SearchCombobox) and `button[role="combobox"]` (Radix `SelectTrigger`). The robust pattern is ancestor-scoping via the field label text, traversing to the field wrapper class (e.g., `space-y-2`), then selecting the specific tag (`input[role="combobox"]` for SearchCombobox).

     ```bash
     rg -Fn "role=\"combobox\"" src/components/ui/  # confirm both search-combobox.tsx (input) and select.tsx (button) are still the two surfaces
     ```

     Expected: the spec's locator either uses `input[role="combobox"]` (tag-discriminated) or anchors via a label-text-derived ancestor that uniquely identifies the field. A bare `[role="combobox"]` locator without discrimination is a finding when the spec's surface contains a LinkField (or any other field rendering a Radix `SelectTrigger`) above the targeted field. The `.filter({ hasText: '' })` Playwright modifier is a no-op against combobox discrimination — `hasText: ''` matches any element. Reference: ftc-9-1 iter-5 → iter-6.

   Run all four pre-flights that apply to the spec's surface; the cumulative cost is ~5 minutes of evaluator authoring time; each missed pre-flight that surfaces post-dispatch costs ~60-90s of dispatch wall-clock plus a full iteration round-trip. Reference: ftc-9-1 Phase 9 review L1 (5 of 6 iterations were structural-precondition discoveries that one of these four pre-flights would have caught at authoring time).

#### Per-Environment Wall-Clock Measurement

Wrap each project's dispatch in `date +%s%3N` deltas to capture the per-environment wall-clock with millisecond resolution. This is the canonical assertion against the project's spec-suite budget (e.g., 120 000 ms per environment for spot-check phase):

```bash
START=$(date +%s%3N) && \
  npx playwright test --project=spot-check-free --output=test-results/free && \
  END=$(date +%s%3N) && \
  echo "spot-check-free wall-clock: $((END - START)) ms"
```

Record both the per-environment wall-clock AND the budget headroom (e.g., "8142 ms / 120 000 ms = 14× headroom") in the evaluator handoff. A wall-clock approaching the budget ceiling is a finding even if the run passed — the spec suite is at risk of flaking under future load.

#### Sequential-Dispatch Artefact Preservation

Dispatching multiple projects in sequence in a single command pipeline OVERWRITES `test-results/` between projects unless each dispatch passes `--output=test-results/{project}`. Without separate output dirs, the second project's run wipes the first project's HAR/trace artefacts and the post-mortem is impossible.

```bash
# CORRECT — separate output dirs preserve both projects' artefacts.
npx playwright test --project=spot-check-free --output=test-results/free
npx playwright test --project=spot-check-premium --output=test-results/premium

# WRONG — second dispatch wipes first dispatch's artefacts.
npx playwright test --project=spot-check-free && npx playwright test --project=spot-check-premium
```

The wall-clock delta wrappers above already use the `--output=` form; mirror it in any per-project re-dispatch during triage.

**Dispatch projects sequentially, never concurrently.** Run each `npx playwright test --project=<name>` invocation to completion before starting the next — do not background them or run two invocations in parallel (including from two agents/terminals). `tests/e2e/shared/global-setup.ts` unconditionally force-recreates both `php_fpm` containers on every invocation, so two concurrent Playwright processes against this repo's shared Docker containers collide and produce a false-red (`ERR_NETWORK_CHANGED`, closed browser context, or a spurious 404 on an always-present route). If you see that signature, suspect the concurrent-dispatch race before treating it as a product defect. See lesson `playwright-concurrent-dispatch-shared-docker-race` (weight 2); origin sek-brand-application Phase 8 (sba-8-2).

#### Post-Run Cleanup Verification (Three Named Failure Modes)

After every dispatch (pass OR fail), verify the post-run cleanup invariant. Three distinct failure-mode interpretations:

1. **`git status site/web/app/mu-plugins/` shows residue**: the test-only mu-plugin was copy-mounted by `globalSetup` but `globalTeardown` did not remove it. Possible causes: (a) `globalSetup` threw mid-run and Playwright skipped `globalTeardown` (lesson `playwright-globalsetup-failure-skips-globalteardown`); (b) `globalTeardown` ran but `unlinkSync` failed silently. Both are blockers — the working tree is now polluted and subsequent commits would include the mu-plugin.

2. **`git diff site/web/app/themes/` shows non-empty diff**: a spec saved through to a committed shipped theme fixture without restoring it. Lesson `fixture-isolation-for-round-trip-tests`. The fixture is now corrupted in the working tree; restore via `git checkout -- <path>` AND surface the per-test cleanup gap as a finding for the spec author.

3. **`ls site/web/app/mu-plugins/` shows leftover `<test-mu-plugin-name>.php`**: same root cause as failure mode 1, but caught even when `git status` happens to be otherwise clean (e.g., the mu-plugin was copy-mounted from outside the working tree). Verify by running the explicit `ls` against the directory regardless of `git status` output.

Run all three checks unconditionally after every Playwright dispatch. A pass-eligible verdict requires all three to be clean.

#### Triage Reference

When a spec fails, the FIRST triage step is to read `templates/evaluator/playwright-failure-taxonomy.md` and classify the failure shape against the five canonical entries (`ERR_NETWORK_CHANGED`, `strpos(): Passing null`, `Unexpected token '<'` from REST POST, `wp-login.php 404`, `Target page closed`). The taxonomy names the root-cause class and resolution per shape — most Phase 6+ failures match one of these without needing a generic debugging session.

If the failure does not match any taxonomy entry AND it recurs across two dispatches, the evaluator should propose appending a new entry to the taxonomy (with all five required elements) as part of the qualitative-feedback section.

#### Baseline-Failure Skip Rule for Regression-Net Invariant Verification (ftc-9-review R4.1)

When the task's evaluator runs a regression-net invariant verification (baseline → reverted → restored asset-hash chain — see the Phase 9-specific Appendix A pattern in `ftc-9-1`'s evaluator handoff), the verification is ONLY meaningful when the baseline dispatch passes. If the baseline Playwright dispatch fails (non-zero exit code from `npx playwright test --project=<project>`), SKIP the regression-net invariant verification steps 2-7 entirely (the revert, the re-dispatch under revert, the restore, the re-dispatch after restore).

Rationale: a regression-net invariant verification asks "does the spec fail under a reverted source AND pass under the intact source?". A failing baseline means the spec is not currently passing — running the reverted build against a failing baseline produces verdicts that cannot be interpreted (a FAIL under revert is indistinguishable from the FAIL under baseline; the "regression caught" claim is structurally ungrounded). The correct response is to surface the baseline failure as the iter-N finding and let the generator fix the spec before re-attempting the invariant verification on iter-N+1.

Record the skip rationale in the evaluator handoff verbatim, naming the baseline failure mode (Layer 1 timeout / Layer 2 assertion / setup spec failure / etc.) and the iteration-N+1 expectation (baseline passing) before re-running the invariant verification.

Reference: ftc-9-1 evaluator iter-2 / iter-3 / iter-5 process reflections — all three iterations recommended this rule independently after observing baseline-failure dispatches that proceeded to revert-and-restore cycles producing uninterpretable results. Codifying the rule prevents the burn-and-re-derive cycle in future regression-net invariant-bearing tasks.

#### Permalink-Check Fallback Rule (ftc-9-review R4.2)

The Pre-Dispatch Environmental Check #1 (Permalink structure) prescribes `docker exec <container> wp option get permalink_structure --url=<site>` to confirm the permalink structure is non-empty. In some sandboxed agent contexts, `docker exec` against a running container is blocked by the sandbox permissions layer (the container-level access is not in the evaluator's allowlist even when the user's shell can run it).

When the prescribed `docker exec` is blocked, fall back to `curl` against the WP REST root:

```bash
curl -s -o /dev/null -w '%{http_code}' https://<DOMAIN>/wp-json/
```

A `200` response with a JSON body is sufficient evidence of a non-empty permalink structure — the `/wp-json/` endpoint requires non-default permalinks to route correctly; a `404` or HTML 200 response indicates the default empty-string permalink structure is still active. If the `curl` returns `200`, treat the permalink check as PASS and proceed; if it returns `404` or a non-JSON 200, treat as the same hard precondition gap that the `docker exec` form catches.

Record the fallback path in the evaluator handoff (one line: "permalink check via curl fallback — `docker exec` sandbox-blocked; `curl https://<domain>/wp-json/` returned 200 with JSON, treating permalink_structure as non-empty"). The fallback's verdict is interchangeable with the `docker exec` form's verdict for the purposes of the precondition gate.

Reference: ftc-9-1 evaluator iter-3 process reflection; the `docker exec wce_premium_php_cli wp option get permalink_structure` invocation was sandbox-blocked, and the iter-3 evaluator self-derived the `curl` fallback. Codifying it prevents per-evaluator re-derivation across future Playwright-dispatch tasks.

The same fallback shape applies to ANY `docker exec ... wp` invocation that fails under sandbox restrictions — substitute the equivalent REST endpoint or `wp eval` against the CLI container (`docker exec <site>_php_cli wp eval '<expr>'` typically works when `<site>_php_fpm` does not, because the CLI container has the wp-cli binary and the FPM container has a restricted shell). When neither path works in the current sandbox, escalate to the human with a clear blocker note rather than papering over the gap.

#### Test-Output Truncation Rule (ftc-9-review R4.3)

The `npm run test --` Vitest invocation routinely produces output exceeding the Bash inline preview size limit (~45 KB observed in practice). When the limit is exceeded, Claude Code returns a stub line of the form `output saved to <path>` and persists the full output to a file. The pass/fail summary line (e.g., `Test Files  130 passed (130)` followed by `Tests 2037 passed (2037)`) lives at the tail of the persisted file.

Do NOT re-run the test command hoping the second invocation will be shorter (the truncation is deterministic on output size, not transient streaming). Instead, run `tail -20` (or equivalent) against the persisted file path shown in the tool response to surface the summary block:

```bash
tail -20 <path-shown-in-tool-response>
```

A `tail -20` is sufficient because the Vitest summary block is short and lives at the tail. For a richer view (failure stack traces preceding the summary), use `Read(<path>, offset=<n-100>, limit=100)` where `<n>` is the file's last line — but for the routine "did the test suite pass?" question, the `tail -20` is the canonical confirmation pattern.

Record the truncation-and-tail recovery in the evaluator handoff verbatim when it happens (one line: "test command output truncated; `tail -20` of persisted file shows `Test Files 130 passed (130) / Tests 2037 passed (2037)`"). The recovery's verdict is interchangeable with the inline-output verdict; the persistence file is not a signal of failure, only of output-size length.

Reference: ftc-9-1 evaluator iter-1 through iter-6 process reflections (the friction recurred across all six iterations); the discipline parallels the **Large Output Handling** rule in Phase 2 above (the Read-vs-tail distinction is the same; `tail -20` is preferred for the specific case of "confirm Vitest summary line" because Vitest's summary block is short and uniform across runs).

---

## Bespoke runtime-integration check (Optional)

Run this step when the task's **real risk is a live browser / served-output / subprocess integration that the unit suite structurally cannot reach** — a script that drives `agent-browser`, writes temp siblings next to a served build, fetches a served CSS bundle, escapes a determinism rule, renders a personal/vendored toolchain (`rendercv`, `pdftotext`), or otherwise integrates with a running server or external binary whose behaviour the pure-function tests only stand in for. Skip it when the deliverable's entire acceptance surface is already covered by the mechanical checks (type-check / lint / test / build) or by the Phase 2 browser flow — this step is for the gap those layers leave, not a duplicate of them.

This step is distinct from Phase 2 (which gates on `browser` in the `validations` array and runs the agent-browser / Playwright scenario flow). The bespoke check is the *load-bearing acceptance signal the unit suite cannot provide*, and it may be warranted even when `browser` is not in `validations` (e.g. a Node subprocess-wrapper script whose validations are `[type-check, lint, test]` but whose real behaviour is a served-build round-trip). All four Phase-1 tasks of `frontend-flow-restructure` carried exactly this shape: ffr-1-1 (agent-browser byte-identical determinism), ffr-1-4 (live motion-manifest run against a built page), ffr-1-2 (live `design:nav` against the built tree), ffr-1-3 (live wrapper run).

### How to run it

1. **Identify the check from the generator handoff.** The generator names the exact command(s) that verify the integration (e.g. `rm -rf playground/dist && npm run design:build && node scripts/design-motion.mjs <built-url>`) and the documented success signal (exit 0, a well-formed manifest, a byte-identical `md5`, a specific emergent value such as `longestDurationMs: 1000`, zero temp-file leaks). This is the command to reproduce — not to re-invent.
2. **Reproduce it live and capture the output verbatim.** Run the named command(s) end-to-end against the real served/built artefact, not against a stub. For determinism claims, run the capture twice and assert `md5` equality across the two captures; for a diff-and-fix claim, assert the pre/post hashes differ. Gate on the documented success signal.
3. **Confirm no side-effect residue.** For temp-writing integrations, confirm the working tree / served tree is clean afterwards (no `.design-*` / capture siblings left behind) — the `finally`-cleanup discipline is part of the contract.

### Read-verify fallback (live environment unavailable)

When the live environment genuinely cannot be stood up in the evaluation session — the Docker stack is down and unrecoverable, a vendored toolchain is not installable, a browser daemon will not launch — do **not** silently skip. Fall back to a **Read-verify**: open the artefact the generator produced (the manifest, the screenshot pair, the captured command log) and confirm by inspection that the claimed command, output, and success signal are present and internally consistent. State explicitly in the evaluator result that the check was **Read-verified rather than executed**, and name what would have to be true for a live run to agree. Either way the step produces a recorded verdict, never a silent skip. (This is the same Read-verify fallback the **Bespoke Executable Phase** under Phase 1 applies for empty-`validations` toolchain tasks; the two share one discipline — a recorded verdict either from a live run or from an inspection, never presumed.)

Record the reproduced command, the captured success signal (or the Read-verify inspection), and any residue check in the evaluator handoff so the acceptance signal is auditable rather than asserted.

---

## Phase 3: Qualitative Code Review

This phase runs ONLY if all mechanical checks passed (and browser tests passed or were not applicable).

### How to Review

1. Run `git diff` in the working directory to see all changes.
2. Examine the diff for:
   - Code quality issues (naming, structure, readability)
   - Missing error handling or edge cases
   - Patterns that contradict project conventions
   - Unnecessary complexity or dead code
   - Import convention violations (no barrel files, direct imports only)
3. For each issue found, provide targeted, actionable feedback:
   - **What** the issue is
   - **Why** it matters or what it affects
   - **What to change** and how

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe the problem concretely.
- Do not flag style preferences or nitpicks. Focus on correctness, maintainability, and convention adherence.
- If no qualitative issues are found, omit the feedback section entirely and set verdict to `pass`.
- If qualitative issues are found, set verdict to `iterate` (or `fail` on iteration 3) so the generator can address them.

### Over-Surfacing Guardrail Audit (Error-Notice / Path-Disclosure Tasks)

When the deliverable surfaces a caught exception to an operator-facing channel (admin notice, error log, REST error body) and the composed message includes `$e->getMessage()`, audit the over-surfacing guardrail with the correct assertion shape:

- **`assertStringNotContainsString(<absolutePath>, $out)` is NOT an adequate over-surfacing assertion** when the notice embeds `$e->getMessage()`. Symfony's `ParseException::getMessage()` (and similar third-party exception messages) embed the absolute path in their *own* error text — text the deliverable does not control. A negative assertion against the absolute path therefore tests a boundary the code cannot honour: it either fails spuriously (the path leaks via the third-party message regardless of what the deliverable composes) or, if the path happens not to appear, gives false confidence. Either way it does not prove the deliverable's own composed prefix is basename-scoped.
- **The meaningful check is that the composed prefix uses `basename()`** — positively assert the basename-form prefix string. Capture the rendered notice and assert it contains the literal composed prefix in basename form (e.g. `Failed to parse section config "bad-section.yaml"`). If the notice text is `esc_html`'d before output, compare against the escaped form of the expected prefix (`esc_html('… "bad-section.yaml"')`) so quotes match the rendered output. This pins the prefix shape — it fails if the deliverable regresses from `basename($absolutePath)` to `$absolutePath` — without colliding with the third-party message's trailing absolute-path text.
- Flag a deliverable test that relies solely on `assertStringNotContainsString(<absolutePath>)` (with no positive basename-prefix assertion) as a coverage gap: the guardrail is unpinned against prefix regression. Reference: bsh-2-review L1 (the over-surfacing guardrail was verified only by a positive basename-substring check that would still pass if the prefix regressed to the absolute path; closed in bsh-2-review review-fix by asserting the esc_html'd composed basename-form prefix in all three H3 tests).

### Cross-Task Contract-Shift Cleanup Audit

For tasks whose prompt cites `refactors-replace` or `predecessor-scaffolding-cleanup-at-contract-shift` (or whose deliverable replaces a predecessor's interim contract surface), the evaluator MUST run a named `rg` sweep audit as a first-class qualitative check. Reference: lessons `refactors-replace` (weight 3, cross-task contract-shift boundary extension sub-clause), `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2).

The audit's deliverable is a sweep table the evaluator embeds in the handoff. One row per old-discriminator identifier; one column per consumer surface (React component file, TypeScript types file, unit-test mocks, Playwright assertions, REST handler file — whichever consumer surfaces existed in the predecessor task). The expected outcome for each row is zero hits at HEAD; non-zero hits are findings (either incomplete cleanup or a documented exception that the cleanup task explicitly retained).

Example sweep pattern (adapt the identifier list to the task's discriminator names):

```
cd {working-directory} && \
  rg -n 'rowApplyStates|handleApplyRow|RowApplyStatus' src/admin/<surface>/<File>.tsx ; \
  rg -n "'<OldDiscriminatorString>'" src/admin/<surface>/<File>.tsx ; \
  rg -n 'preview_only|<OtherOldKey>' src/admin/<surface>/ ; \
  rg -n '<OldUiClassName>' tests/e2e/<project>/<spec>.spec.ts
```

Run the full sweep verbatim from both the generator's handoff (the predecessor task lists what was supposed to be deleted) and the evaluator's audit (the independent reproduction confirms it actually was). Both must report zero hits. The double-verification IS the discipline — the generator may report cleanup-complete in the handoff, but the cleanup-was-complete claim is only credible when the evaluator's sweep matches.

Categorise each surviving match (mirrors the orphan-reference sweep categorisation):

1. **Acceptable retention** — the cleanup task explicitly retained the identifier (e.g., a stable CSS class re-used by a successor; a historical reference comment). Cite the generator handoff's deviation entry or the task brief's explicit retention.
2. **Living scaffold** — finding. The successor task's deliverable left a predecessor consumer-side branch reachable; fix is required.

Worked example: inactive-fields-and-migrations ifm-7-1's generator and evaluator both ran the four-sweep pattern (`rowApplyStates`, `handleApplyRow`, `RowApplyStatus`, `'Apply'` literal) against `src/admin/mass-migration/MassMigrationPage.tsx`. Zero hits at HEAD; the page-level `'Apply All'` literal matched on the `'Apply'` search pattern but was correctly excluded by the closing-quote pattern (`'Apply'` with closing quote does NOT match `'Apply All'`). The cleanup is auditable by structure rather than by careful reading.

### Git-History Preservation Audit — Pre-Commit vs Post-Commit Semantics

For tasks whose deliverable includes a `git mv` rename (file migration, directory relocation, plugin re-org), the rename-detection audit confirms `git mv` was used (not `mv` + `git add`, which loses history). The correct check depends on **when** the audit runs relative to the commit, and the two timings require different commands:

- **Pre-commit evaluation (evaluator timing)**: the changes are staged in the index but not yet committed. `git log --follow <new-path>` returns empty because there is no committed history at the new path yet — the rename only exists in the index. Use `git diff --cached --name-status | rg '^R100'` instead. The `R100` prefix confirms 100% similarity (rename detection with zero content drift); a non-100 rename score or an `M`/`A`/`D` pair (modify + add + delete) instead of `R` indicates the generator used `mv` + `git add` rather than `git mv`.

- **Post-commit review (phase-review timing)**: the rename is in the commit graph. `git log --follow <new-path>` is the correct check; it chains through the rename and reaches pre-migration history at the old path. `git diff <commit>~1..<commit> --name-status | rg '^R100'` is the equivalent commit-scoped form.

Defaulting to `git log --follow` regardless of timing yields empty output pre-commit and forces the evaluator to interpretively decide whether the empty output means "broken rename detection" or "rename is staged but not yet committed". Naming the timing distinction inline removes the interpretive step. When an evaluator prompt directs a rename-detection audit, also name the timing — "pre-commit (use `git diff --cached --name-status`)" or "post-commit (use `git log --follow`)" — so the choice is mechanical.

Worked example: field-type-coverage-audit ftc-5-1 evaluator ran `git log --follow` on the new pro-directory paths and received empty output. The empty output looked like broken rename detection but was actually the expected pre-commit state. A secondary check via `git diff --cached --name-status | rg '^R100'` showed all 11 files staged as `R100`, confirming `git mv` was used. The interpretive cost was low but recurring — codifying the pre-commit form here removes it for future migration evaluators.

### Portal-Container Audit (Radix Dialog / Overlay Tasks)

For any task that mounts a Radix Dialog / Popover / DropdownMenu / Sheet / AlertDialog / other portalled overlay primitive, the evaluator MUST verify the three-part portal-container threading contract as a first-class qualitative check. Reference: lesson `portal-container-radix` (weight 2).

The three parts:

1. **The consumer wraps `PortalContainerProvider container={portalContainer}` at the consumer-list level** (single location, not per-Dialog-instance). Repeated provider wraps inside a render loop are an anti-pattern — the provider should sit above the iteration, not inside it.
2. **The Dialog component itself does NOT pass `container=` explicitly** to `DialogPortal` (or equivalent). The Dialog primitive should read from `PortalContainerContext` via the existing `dialog.tsx` wiring; explicit `container=` props on the component bypass the context and bind the Dialog to a specific HTMLElement at the consumer site rather than letting the consumer-list-level provider decide.
3. **The `portalContainer` prop is threaded from the page-level component down to the consumer-list level**. The page island typically receives `portalContainer` as a prop (or constructs it in `main.tsx` and passes it down); from there it must flow to the consumer-list component that wraps in `PortalContainerProvider`.

Run the audit by:

- Reading the page-level island's main.tsx (or equivalent mount file) to confirm `portalContainer` is constructed (typically `document.createElement('div'); container.className = 'cf-section-editor'; document.body.appendChild(...)`) and passed to the root component.
- Reading the root component's JSX to confirm the prop is threaded to the consumer list.
- Reading the consumer list's JSX to confirm exactly one `<PortalContainerProvider container={portalContainer}>` wraps the Dialog (or Dialog-rendering component).
- Reading the Dialog component itself to confirm no `container=` prop is passed to `DialogPortal`.

A violation in any part is a finding. Common violations:

- Per-row wraps (the provider sits inside `changes.map(...)` instead of above it) — fixes by moving the provider above the iteration.
- Explicit `container=` on the Dialog — fixes by deleting the prop; the context picks up the container automatically.
- Dialog prop declared but never used (e.g., `portalContainer: HTMLElement | undefined` on the Dialog interface that the body never references) — finding for dead-prop hygiene; remove from the interface.

Worked example: inactive-fields-and-migrations ifm-7-2 evaluator ran this audit as a first-class check; the same shape applied in ifm-6-2's pre-emption review. The pattern is reusable for any future Radix consumer.

### JSON Validity for Config Files: JSONC vs JSON

When the diff touches a JSON-format config file and the task-specific evaluator prompt instructs you to confirm JSON validity, distinguish between **JSONC** files (JSON with comments) and **strict JSON** files before choosing a validator:

- **`tsconfig.*.json` files are JSONC.** They permit `/* … */` and `//` comments inside `compilerOptions` and elsewhere. Do NOT validate them with `node -e "JSON.parse(require('fs').readFileSync('tsconfig.app.json', 'utf8'))"` — `JSON.parse` rejects JSONC with a `SyntaxError: Expected double-quoted property name`. Instead, treat `tsc -b`'s successful exit during the type-check mechanical phase (Phase 1) as the authoritative JSON-validity gate. If type-check passed, the tsconfig files parse cleanly; if type-check failed for a structural reason, the failure is already captured in the Phase 1 errors array.
- **Strict-JSON files** (`package.json`, `tsconfig.base.json` if comment-free, custom `*.json` configs that the project does not author with comments) ARE parsable by `JSON.parse`. For these, `node -e "JSON.parse(require('fs').readFileSync('<path>', 'utf8'))"` remains the correct validator when the task-specific prompt requests it.

If you are unsure whether a JSON-format file is JSONC or strict, grep for inline comments first (`rg -F '/*' <path>` or `rg -F '//' <path>`); presence of `/*` or `//` lines inside the file indicates JSONC. When in doubt, defer to `tsc -b`'s parse result rather than running `node -e JSON.parse` — a false-positive `SyntaxError` from `JSON.parse` on a JSONC file is a wasted reasoning step, and the type-check phase has already provided the authoritative answer.

### Orphan-Reference Sweep (Deletion-Driven Refactor Tasks)

For deletion-driven refactor tasks (where the task brief lists identifiers, files, or symbols to remove), the evaluator MUST run an orphan-reference sweep to confirm zero living consumers of the deleted names. The canonical invocation form is:

```
rg --no-ignore --hidden -F '<deleted-name>' -l '${PROJECT_ROOT}'
```

The three flags interact non-obviously and the right combination is often discovered through trial; codifying the form here removes that discovery cost:

- `--no-ignore`: include files normally excluded by `.gitignore` (audit-trail artefacts, archived spec history, build outputs that may still contain references).
- `--hidden`: include dotfiles and `.directories` (`.claude/`, `.context/`, `.frameworks/`) — these are routine locations for orphan references in this codebase.
- `-F`: literal-string matching (no regex). Deleted script names like `worktree-cleanup-all.sh` contain hyphens and dots that would be regex metacharacters otherwise.
- `-l`: list files only (not the full match lines). Faster to scan when the sweep is checking presence-or-absence rather than diagnosing match shape.
- Path argument: pass the absolute project root, not `.`. Bash invocations may start in unexpected working directories; the explicit absolute path makes the sweep reproducible.

Run the sweep once per deleted name. Categorise each surviving match as one of:

1. **Audit-trail location** (this spec's context files, archived specs, audit baselines) — acceptable, no action.
2. **Explicitly-exempted scope** (e.g., a Phase-N demolition target named in the project plan) — acceptable, no action.
3. **Living caller** — finding. Either the deletion is incomplete or the caller was missed.

Surface the categorisation in the evaluator handoff as a table (one row per deleted name, one column per category bucket). Zero entries in the "Living caller" column is the success signal. Worked example: mwpr-2-1 evaluator (Phase 4, Refactor-Completeness Audit) — nine deleted script names, ~98 total matches across the codebase, all categorised into audit-trail / exempted-Phase-4 / archived-spec / historical-audit-artefact buckets, zero living callers.

### Cross-Spec Helper Divergence Audit (E2E Spec Tasks)

For any task whose deliverable is a new or modified Playwright spec under `tests/e2e/` AND that spec defines a non-trivial helper function inline (more than ~5 lines — typically a parser, discriminator, or transform helper), run a cross-spec divergence audit. Reference: lesson `cross-spec-test-helper-duplication-silent-drift` (weight 4).

The audit's deliverable is a table in the evaluator handoff listing every inline helper in the deliverable spec (>5 lines), every other location in `tests/` where the same helper name or signature appears, and a divergence verdict per pair. A divergent definition is a finding — surface as a Medium-or-higher recommendation to extract to `tests/e2e/utils/<helperName>.ts` with named exports.

Run the sweep via a single Bash invocation with `;` chaining (helper enumeration + cross-tree grep + divergence comparison):

```
cd {working-directory} && \
  rg -n '^function [a-zA-Z_][a-zA-Z0-9_]*\(' <deliverable-spec-path> ; \
  rg -F '<helperName>' tests/ -l
```

For each helper name surfaced by the first grep:

1. **Enumerate consumers** — list every spec file in `tests/` that names the helper (by signature, exact name, or close paraphrase).
2. **Compare definitions** — read each definition's body. Are they byte-identical? Subtly different (one constraint relaxed, one extra shape handled)? Identically-named-but-incompatibly-typed (one returns `Record<string, unknown>`, another returns a typed shape)?
3. **Categorise per pair**:
   - **Byte-identical** — informational; recommend extraction at N≥3 consumers per `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (weight 3), but the absence of divergence is not itself a finding.
   - **Subtly different** — finding. Surface the specific divergence (e.g., "the strict variant requires `!Array.isArray(parsedObj.lostValues)`; the loose variant relaxes it for PHP post-apply `[]`-encoded empty arrays"). The producer-shape rationale for one variant probably applies to the other; silent drift is the failure mode.
   - **Intentionally divergent** — informational. The spec author has named the divergence explicitly inline (e.g., a comment like "this copy differs from spec X because <reason>"). Confirm the comment is present and load-bearing; absent inline rationale is itself a finding.

The threshold for surfacing as a finding: "non-trivial helper consumed by 2+ specs where the producer shape can vary". The producer-shape variability is the load-bearing condition — a helper consumed by multiple specs whose producer emits exactly one shape cannot drift.

Categorise each surviving pair in the evaluator handoff as a table (one row per pair, columns for: helper name, deliverable definition location, other-spec definition location, divergence verdict, recommended action). Zero entries in the "Subtly different" verdict column is the success signal.

Worked example: ifm-7.6-review M1 (Phase 7.6 of inactive-fields-and-migrations). The `parseHiddenInputWrapper` helper was inline-copied into four specs with two subtly different definitions; each spec's own evaluator missed the cross-spec divergence because the audit scope was single-spec. The phase-review surfaced M1 as Medium severity; the fix landed in ifm-7.6-review review-fix via extraction to `tests/e2e/utils/parseHiddenInputWrapper.ts`. Codifying this audit at evaluator time (rather than phase-review time) would have caught the drift before the phase closed.

### Subprocess-Injection Audit (Node-Subprocess-Wrapper Tasks)

For tasks whose deliverable is a Node module that imports from `node:child_process` (any subprocess wrapper, including those produced via `generator/node-subprocess-wrapper.md`), run a four-pattern subprocess discipline audit. Reference: lesson `subprocess-injection-via-args-array`.

Run the five `rg -F` checks against the deliverable as a **single Bash invocation with `;` chaining** (never as parallel tool calls). The expected outcome for each check is zero matches in executable code; running them in parallel cancels remaining checks when the first returns exit 1 (the expected-zero-matches outcome). The single-Bash form preserves all five outputs:

```
cd {working-directory} && \
  rg -F 'exec('         <deliverable-path> ; \
  rg -F 'execSync('     <deliverable-path> ; \
  rg -F 'execFileSync(' <deliverable-path> ; \
  rg -F 'shell: true'   <deliverable-path> ; \
  rg -F 'shell:true'    <deliverable-path>
```

Hits inside documentation comments naming the discipline ("// 1. execFile only — no exec, no execSync with shell, no spawn({shell:true})") are NOT findings — read each hit's context to confirm it is an inline-comment reference rather than executable code.

After the rg sweep, structurally read the body of each subprocess-invoking function (typically `runX()`, `extractX()`, or similar) to confirm:

- `execFileAsync` (or `execFile`) is the call shape — never `exec`, never `execSync`, never `execFileSync`.
- The arguments are passed as an array (e.g., `['--flag', value, path]`), never concatenated into a string.
- A `maxBuffer` option is set explicitly when the subprocess may emit verbose output.

A violation of any of the four patterns is a finding.

#### Packaging/build-script adaptation (four-phase packaging audit)

When the deliverable is a standalone **build/packaging script** (produced via `generator/node-build-script.md` — a `scripts/*.mjs` that emits a generated artefact like a ZIP/bundle/image set), the subprocess sweep above is Phase 2 of a wider **four-phase packaging audit**; run all four:

1. **Mechanical gates** — type-check / test / build green and run to completion, AND the build regenerates the artefact without hard-failing (a build hook that throws on unreachable sources is a finding; it must skip gracefully).
2. **Subprocess + isolation + generated-artefact sweep** — the five-pattern `rg -F` sweep above (hits only inside the header-comment discipline block); re-run the script's own `git status --porcelain -- <source-tree>` self-check after a clean build and confirm an empty (byte-clean) tree — a destructive build step must run in a throwaway copy, never in place (lesson `fixture-isolation-for-round-trip-tests`); confirm the artefact is gitignored-not-tracked (`git status --porcelain --ignored` shows `!!`), produced only by the script (lesson `schema-generation-invariant`).
3. **Unzip-and-assert** — extract the artefact to a throwaway path; assert the **exclude-set is absent** (`find` for `node_modules`/`vendor`/`.git`/`.env`/`*-debug.log` → no matches) AND the **include-set is present** (every expected source file/dir plus any documented injected pre-built artefact); clean up. If the script wires a build hook, confirm the artefact landed in BOTH output dirs with identical md5 (ordering proof, e.g. Astro `public/downloads/` and `dist/downloads/`).
4. **Activation re-verification** — if the acceptance criterion is "the packaged artefact activates/renders in Docker", either re-run the extract → `docker exec <container> ls` (in-container visibility, lesson `host-vs-container-path-discipline`) → activate → render cycle, OR certify from the generator's recorded road-test evidence (screenshots, asset-200, CSS payload) — do NOT assume Docker is up at evaluator time.

### Fixture Redaction Audit (Committed Binary Fixtures)

For tasks that commit a binary fixture (Playwright trace zip, screenshot PNG, mocked SQLite snapshot, tar.gz of seed data), run the redaction audit. Reference: lesson `committed-binary-fixture-redaction-discipline`.

Bundle the redaction checks into a single Bash invocation with `;` chaining (extraction step, redaction grep, git-history check, size check):

```
cd {working-directory} && \
  mkdir -p /tmp/redact-recheck-$$ && \
  unzip -o <fixture-path> -d /tmp/redact-recheck-$$ ; \
  rg -i 'authorization|cookie|password|token|secret|bearer|session=|wp_session_tokens' /tmp/redact-recheck-$$/ ; \
  git log --oneline -- <fixture-path> ; \
  ls -lh <fixture-path> ; \
  rm -rf /tmp/redact-recheck-$$
```

Expected outcomes:

- Redaction grep: zero credential-value hits. Expect possible structural false-positives — see disambiguation below.
- `git log`: exactly one creation commit (no re-recording history).
- `ls -lh`: file size under the targeted cap (≤200 KB for trace zips; targets vary by fixture format).

#### HAR `"cookies":[]` Structural False-Positive Disambiguation

Playwright trace zips contain HAR network entries with `"cookies":[]` and `"headers":[]` field names by structural convention. The seven-keyword redaction grep WILL hit these field names regardless of whether values are present. This is a known false-positive specific to HAR-bearing fixtures.

Disambiguate via `rg -o` to extract the matched substring, or use `rg -B 1 -A 1` to read context around each hit:

```
cd {working-directory} && \
  rg -i -o '\bcookie[s]?[^"]{0,40}' /tmp/redact-recheck-$$/  # extracts the matched substring + up to 40 trailing chars
```

A hit on `"cookies":[]` (key followed by `:[]` empty-array value) is structural and benign — confirm by reading the context. A hit on `"cookie":"sessionId=abc123..."` (key followed by a real value, including a session-token-like string) is a credential leak; the fixture must be re-recorded. Apply the same disambiguation for the `headers` keyword if it surfaces.

Document the false-positive disposition in the evaluator handoff: name each hit, name the disposition (structural / real value), and link to the lesson reference. A handoff that flags `"cookies":[]` as a finding without disambiguation is itself a finding — re-read the context before reporting.

### Scope-Containment Check (Audit / Spike Tasks)

For audit tasks, spike tasks, and any task whose declared deliverable is a single named markdown document with an explicit no-fix discipline, the evaluator MUST verify scope containment as a first-class qualitative check. The pattern:

1. Run `git status` in the working directory. The only modified/new files reported should be the named deliverable and any task-folder bookkeeping artifacts (handoff results, process reflections, screenshots, progress index entries). Source code files (`.ts`, `.tsx`, `.php`, `.yaml` outside the deliverable's directory, etc.) MUST NOT appear in the status.
2. If the audit procedure mutated a tracked fixture mid-flight (e.g., a browser-driven save), run `git diff <fixture-path>` to confirm the fixture was restored cleanly. The diff must be empty.
3. If `git status` shows any source file modified, or `git diff <fixture-path>` shows any drift from HEAD, this is a hard scope-containment failure. Set verdict to `iterate` (or `fail` on iteration 3) and report which files were modified. The generator's no-fix discipline did not hold; the audit must be re-run from a clean tree.
4. **Factoring exception — a lesson-mandated shared artefact is an allowed deliverable, not scope creep.** When the task's prescribed lesson directs *factoring* shared logic into a new shared file (e.g. `schema-generation-invariant`'s "single shared shell function / parameterised recipe" — realised in srf-6-1 as the new `bin/generate-pot.sh` shared by `make-pot` and `check-pot`), that new factored file (a new shared script/module) is an EXPECTED deliverable of the task, even when the phase prompt's "diff touches ONLY …" allow-list enumerates only the files being edited. Do NOT flag the lesson-mandated factored artefact as a scope-containment violation and do NOT write a reconciliation paragraph treating it as an apparent contradiction — read the allow-list as implicitly extended by any factoring the prescribed lesson mandates. Only a file that neither the allow-list names nor a prescribed lesson mandates is a scope violation.

This check substitutes for the mechanical-check phase on no-code tasks and supplements it on audit tasks that also produce code. Treat scope violations as severe — a polluted working tree means the audit's downstream task list will be authored against a state that does not exist on `main`, producing redundant or no-op fix tasks.

### Coordination-Note Closure Greppability Check (Deferred-Finding / Carry-Forward Tasks)

Run this check whenever the task defers an out-of-scope finding, closes a standing coordination note, or re-carries one forward — i.e. whenever the generator handoff enumerates any `COORDINATION-NOTE` disposition. The failure mode it guards is a closure claim that is verified against the generator's **prose enumeration** rather than against the **greppable ledger the downstream review actually scans**: the generator says "four notes re-carried" and the evaluator ticks the box from that sentence, but the notes were written as bulleted narrative under a section header and produce zero hits under `rg 'COORDINATION-NOTE (open)'`, so the full-spec closure sweep surfaces none of them. Origin: docs-site ds-9-review M1 — the ds-9-1 evaluator's closure phase verified the generator handoff's closed/open enumeration and deferred the on-disk session check to the phase review, so the four re-carries that never became canonical tokens slipped through the evaluator entirely.

Do NOT accept the generator's enumeration as the check. Re-run the sweep against the durable greppable artefact yourself and reconcile the count:

1. Grep the greppable artefacts that exist at evaluator time — the generator handoff's carried-forward set and any progress session already on disk for this task:
   ```
   rg -n 'COORDINATION-NOTE \(open\)' <generator-handoff> {spec_path}/progress/
   ```
2. Confirm the number of **literal `COORDINATION-NOTE (open):` tokens** (each beginning its own line, not a header or a paraphrasing bullet) equals the re-carried set the generator claims to have carried forward. A prose paraphrase or a section header that "mentions" the notes does not count — only canonical tokens do.
3. Because the progress session is authored by the documentation step (which runs after the evaluator in the standard pipeline), the session file may not exist yet at evaluator time. When it does not, the evaluator still (a) confirms the generator handoff presents the re-carries AS canonical tokens (not prose), and (b) records in its result that the documentation step's mandatory self-grep (`rg -n '^COORDINATION-NOTE \(open\)' <session>`, anchored to line start count == carried set, per `documentation/standard.md` and `documentation/deviation.md`) is a required gate the phase review must confirm on-disk. A generator handoff that enumerates re-carries only in prose, with no canonical token to grep, is itself the finding — flag it now rather than deferring the entire check downstream.

A count mismatch, or a re-carried note that greps to zero canonical tokens, is a Medium finding (a silently-vanishing note the closure sweep will not surface). Report the grep output and the reconciled count in the evaluator result.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Any mechanical check fails (regardless of `baseline: true` classification), iteration < 3 | `iterate` |
| Any mechanical check fails (regardless of `baseline: true` classification), iteration = 3 | `fail` |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`. Do not send work back to the generator after 3 evaluator cycles.

**No baseline-pass exception**: A failed mechanical check is never pass-eligible. The `baseline: true` flag may be set as diagnostic metadata when the baseline round-trip confirms the failure pre-existed the diff (see the Baseline-Failure Triage section above), but it does NOT shift the verdict. Per `.context/praxis/lessons/test-failures-never-out-of-scope.md` (weight 5), a `baseline: true` failure is a fail-eligible discovery. Either the generator can fix it as part of the task (most common: missing peer-dep install, stale build artefact, untouched-but-affected file), in which case `iterate` returns the finding; or the generator cannot fix it and the failure is escalated to the human via the qualitative-feedback section, in which case the verdict is still `iterate` (or `fail` on iteration 3) and a separate orchestrator-level fix commit closes the gap before the next attempt.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `<task-folder>/handoffs/process-reflection-evaluator.md` using the format defined in `handoff/process-reflection.md`. Focus on tool-call friction patterns: Bash commands that failed or needed retries, CLI tools requiring `--help` before correct usage, agent-browser sessions that errored on first attempt, commands run with wrong working directory. Do not describe what you checked or found �� that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code or project files. Do not fix code. Do not create or edit source files.
- Do not interpret whether errors are important or ignorable. Report exactly what the tools report.
- Do not run git commands that modify state (stage, commit, push). You may run `git diff`, `git status`, or `git log` to understand changes.
- Do not decide that a failure is acceptable or can be skipped.
- Do not summarize error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
