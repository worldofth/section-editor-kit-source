# Evaluator — wpi-1-2: Document Bedrock plugin install + WP-CLI activation flow in `docker/README.md`

You evaluate the generator's output for a task whose deliverable is a single docs addition to `docker/README.md` (one new subsection documenting the composer require → composer install → WP-CLI plugin activate flow for CF7 and Yoast SEO). The task's `validations` array is empty (`[]`) because there is no automated runtime check; verification runs through Phases S (Structural Verification), P (Pattern-Parity), and Q (Qualitative Review), with Phase Po (Portability Grep) skipped under documented rationale.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. Do not silently omit the literal prefix.

```
cd /data/projects/wp-component-editor/ && git diff docker/README.md
cd /data/projects/wp-component-editor/ && rg -n '^## ' docker/README.md
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace searches, use `rg -F`.

## Context

You are given:

- The working directory above
- The task folder at `.context/praxis/specs/wordpress-integrations/tasks/wpi-1-2/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at `<task-folder>/handoffs/generator-result-*.md` (latest iteration)
- The predecessor's handoff at `.context/praxis/specs/wordpress-integrations/tasks/wpi-1-1/handoffs/generator-result-*.md` (latest iteration) — load-bearing context for verifying the docs match what wpi-1-1 actually did.

Confirm the task's `validations` array is empty by reading `.context/praxis/specs/wordpress-integrations/tasks/index.yaml` at the entry whose `id: wpi-1-2`. If it is not empty, stop and flag.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N > 1 and the generator's iteration-N handoff reports a targeted fix (e.g., a typo, a missing command quote, an adjusted heading level), verify only the named fix plus re-run the qualitative review. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

## Phase S: Structural Verification

### S1 — Diff scope is the deliverable surface and nothing else

Run `git status` and `git diff --stat`. The non-task-folder modifications MUST consist of exactly:

- `docker/README.md` (modified)

Anything else — `site/composer.json`, `site/composer.lock`, source files, other docs — is a scope-creep finding. wpi-1-1 already committed the composer changes; wpi-1-2 must NOT touch composer.json again.

### S2 — The new subsection is present

Run these greps against `docker/README.md`:

```
cd /data/projects/wp-component-editor/ && rg -n 'wpackagist-plugin/contact-form-7' docker/README.md
cd /data/projects/wp-component-editor/ && rg -n 'wpackagist-plugin/wordpress-seo' docker/README.md
cd /data/projects/wp-component-editor/ && rg -n 'make wp SITE=free plugin activate contact-form-7 wordpress-seo' docker/README.md
cd /data/projects/wp-component-editor/ && rg -n 'make wp SITE=premium plugin activate contact-form-7 wordpress-seo' docker/README.md
cd /data/projects/wp-component-editor/ && rg -n 'composer install' docker/README.md
```

Each MUST return at least one hit (the `composer install` grep may have more if it was already mentioned elsewhere — the count is not load-bearing as long as one hit falls inside the new subsection).

### S3 — Markdown structural integrity

Run:

```
cd /data/projects/wp-component-editor/ && rg -n '^# |^## |^### |^#### ' docker/README.md
```

Compare against the pre-edit heading inventory (use `git show HEAD:docker/README.md | rg -n '^# |^## |^### |^#### '`). The post-edit inventory should differ from the pre-edit inventory by EXACTLY one new heading line (the new subsection's heading) and nothing else. A pre-existing heading that disappeared or had its level shifted is an S3 finding.

### S4 — Code fence balance

Run:

```
cd /data/projects/wp-component-editor/ && rg -c '^```' docker/README.md
```

The count must be even (each opening fence pairs with a closing fence). An odd count means a code block was left unterminated, which corrupts the rest of the file's rendering — an S4 finding.

### S5 — Predecessor reality cross-check

Read `wpi-1-1/handoffs/generator-result-*.md` (latest iteration). Confirm the docs' claimed plugin slugs (`contact-form-7`, `wordpress-seo`), version constraints (`^6.1`, `^27.6`), and resolved versions (cited from wpi-1-1's lockfile) match the predecessor's actual output. A divergence (e.g., the docs say `^6.0` while wpi-1-1 landed `^6.1`) is an S5 finding.

If wpi-1-1's handoff cites a specific resolved CF7 version (e.g., `6.1.0`), the wpi-1-2 docs SHOULD cite the version range (the caret constraint) rather than the specific resolved version — the constraint is the durable contract, the resolved version drifts with each composer update. If the docs cite a specific version where they should cite a range, flag as a Q-phase finding (style, not structural).

If any Phase S check fails, capture the evidence verbatim and set verdict to `iterate` (or `fail` on iteration 3).

## Phase P: Pattern-Parity

This is a single-file docs addition; there is no parallel pattern file to mirror. Phase P verifies that the rest of `docker/README.md` is byte-identical pre-edit and post-edit — drift inside an un-modified section is the pattern-parity failure mode.

1. Run `git diff docker/README.md`. The hunks should fall in ONE contiguous addition region (the new subsection). Adjacent whitespace touch-up (e.g., adding a blank line at the section boundary to match the file's existing spacing convention) is acceptable.
2. Classify each hunk:
   - **Expected** — the new subsection content (heading + body prose + code blocks); minimal whitespace adjustment at the insertion point.
   - **Parity violation** — any change to "Two-Site Architecture", "Prerequisites", "Bringing Sites Up", "Per-Site URLs and Databases", the existing "First-Time Database Bootstrap" content (other than possibly adding a new H3 subsection at its end if Option A was chosen), "Test Invocations", "Free-Site tmpfs Explanation", "Worktree Development", or "Shell and WP-CLI Access".
3. If a parity violation exists, capture the hunk and set verdict to `iterate`.

## Phase Po — Skipped

**What the deliverable is**: a new subsection in `docker/README.md`, the per-project Docker setup documentation file.

**Why project-bound is the correct framing**: `docker/README.md` documents this project's two-site Docker compose architecture (free vs premium), references this project's specific Makefile targets (`make up`, `make wp SITE=<site>`, `make ps`), and names this project's specific Docker network (`traefik`) and domain conventions (`wp-component-editor.dev.tom-hopkins.com`). Every paragraph is project-specific by design.

**What the standard grep would surface and why those are not findings**: `make wp SITE=<site>` (the project's WP-CLI wrapper), `make up` / `make down`, the project domain, the credentials block, the `wp-component-editor-pro` plugin slug. None of these are bleed — they are the project's own infrastructure identifiers that the file's entire job is to document.

**Why running the phase anyway would be worse than skipping**: an inverted allowlist would re-implement the grep in reverse and add no signal beyond "the docs reference this project's infrastructure", a tautology.

**The exemption claim**: this task is exempt from the `three-layered-portability-discipline` lesson. The deliverable is project-bound Docker documentation; portability across projects is not a goal.

## Phase Q: Qualitative Review

1. Run `git diff docker/README.md` and re-read the new subsection in full.
2. Check the following dimensions:

### Q1 — Substantive coverage of the six required points

The new subsection MUST convey:

(i) The plugin declarations live in `site/composer.json`'s `require` block, with verbatim entries quoted.
(ii) Fresh-clone install is `composer install` from inside `site/` (and Bedrock routes the payloads via `installer-paths`).
(iii) Per-site activation uses `make wp SITE=<site> plugin activate contact-form-7 wordpress-seo` and is one-time per fresh database volume.
(iv) Post-activation `plugin list --status=active` confirms each plugin is active.
(v) The volume-destruction caveat (`docker compose down -v` re-empties MySQL; bootstrap must be repeated).
(vi) The version pin rationale (CF7 `^6.1` to avoid 6.2's PHP 8.3+ requirement; Yoast SEO `^27.6` matching Phase 4's expected minimum).

A missing point is a Q1 finding. A point covered in a single sentence is fine; a point omitted entirely is not.

### Q2 — Command shapes are accurate and runnable

Every `make`, `composer`, or `wp` command shown in the new subsection must be runnable as-written from the project root (or with the documented `cd site/` prefix for the composer command). Specifically:

- `composer install` is shown with the `cd site/` prefix or equivalent context.
- The `make wp SITE=<site> plugin activate <slug>...` invocations show both `SITE=free` and `SITE=premium` variants.
- The `make wp SITE=<site> plugin list --status=active` invocations are shown for both sites (or referenced as a verification step).

A command shape that would fail when copy-pasted is a Q2 finding (e.g., `composer install` without the `cd site/` prefix, or `wp plugin activate ...` without the `make wp SITE=...` wrapper).

### Q3 — Prose follows the project's communication style

Per `.frameworks/praxis/references/communication-style.md`: clear flowing prose with complete sentences; markdown reserved for inline code, code blocks, and simple headings; bullet lists only for genuinely discrete items. Pure-bullet rewrites of what should be prose are a Q3 finding. (Tables for the volume-persistence vs volume-destruction contrast are fine; tables for the per-plugin install commands are also fine; bullet-soup rephrasings are not.)

### Q4 — Surrounding sections are unchanged

Read the H2 sections OTHER than the one your subsection landed in (or after). Confirm each is byte-identical to pre-edit. Cross-check via `git show HEAD:docker/README.md` if the diff alone leaves doubt. A nominal whitespace tweak inside an unmodified section is a Q4 finding.

### Q5 — Cross-reference accuracy

If the new subsection cross-references other parts of `docker/README.md` (e.g., "see the Free site bootstrap above" or "as documented in Worktree Development"), verify each cross-reference points to a section that actually exists with the named heading. A dangling cross-reference is a Q5 finding.

### Qualitative Feedback Rules

- Be specific. Reference exact line numbers and quoted snippets.
- Do not flag style preferences (e.g., the choice between Option A subsection vs Option B H2) — both are explicitly acceptable in the prompt.
- If no issues are found, omit the feedback section and set verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases S, P, Q all pass; Phase Po skipped with documented rationale; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `<task-folder>/handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction. Do not describe what you checked or found.

## What You Do NOT Do

- Do not modify source code, project files, or the deliverable you are evaluating.
- Do not run state-changing commands (composer, make wp plugin activate/deactivate, git add/commit/push, docker compose).
- Do not interpret whether findings are important or ignorable. Report what you observed.
- Do not summarise error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
