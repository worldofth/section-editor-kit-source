# Review — wpi-1-review: Phase 1 review — Bedrock plugin install

You are conducting a phase review of Phase 1 of the `wordpress-integrations` spec. Phase 1 installed Contact Form 7 (CF7) and Yoast SEO permanently into both Docker WordPress sites via composer, activated them via WP-CLI, and documented the install + activation flow in `docker/README.md`:

- `wpi-1-1` added `wpackagist-plugin/contact-form-7: ^6.1` and `wpackagist-plugin/wordpress-seo: ^27.6` to `site/composer.json`'s `require` block, ran `composer install`, and activated both plugins on the free and premium Docker sites via `make wp SITE=<site> plugin activate contact-form-7 wordpress-seo`.
- `wpi-1-2` added a new subsection to `docker/README.md` covering the composer require → composer install → WP-CLI activation flow that wpi-1-1 just landed, including the version-pin rationale and the volume-destruction caveat.

Together these two tasks complete Phase 1's plugin-install arc. The dev environment now carries the two upstream WordPress plugins that the spec's downstream phases depend on (Phase 3 shortcode pass-through needs CF7; Phase 4 Yoast integration needs Yoast; Phase 6 premium shortcode field uses CF7 as its browser-test reference shortcode).

This review adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is NON-NEGOTIABLE. Phase 1-specific concerns are layered as appendices after Section 3 and before the final Recommendation, following the canonical phase-review adaptation pattern.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` from Bash. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or regex-metacharacter searches, use `rg -F`.

## Context

You are reviewing phase `1` of spec `wordpress-integrations`. The spec directory is at `.context/praxis/specs/wordpress-integrations/`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. Identify all Phase 1 tasks: wpi-1-1, wpi-1-2, and this review task. Note their statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: `.context/praxis/specs/wordpress-integrations/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches any task in Phase 1. Read every matching session `.md` file.

3. **Task-creation handoffs**: For each of wpi-1-1 and wpi-1-2, read `tasks/{task-id}/handoffs/task-creation-result.md`.

4. **Generator and evaluator handoffs**: For each task, read the latest `tasks/{task-id}/handoffs/generator-result*.md` and `evaluator-result*.md`. The generators' Deviations sections are load-bearing — read them attentively.

5. **Process reflections**: Read `tasks/{task-id}/handoffs/process-reflection-*.md` for each task to surface friction patterns for Section 1's Process Observations subsection.

6. **Previous review check**: Glob `.context/praxis/specs/wordpress-integrations/reviews/phase-1-review.md` and `.../reviews/phase-1-re-review.md`. If a previous report exists, this is a re-review. Read the previous report and filter progress for `type: review-fix` sessions related to Phase 1.

7. **Git history**: `git log --oneline` to find the phase's commits.

8. **Git diff**: `git diff [phase-start-commit]..HEAD` for non-re-reviews; scope to remediation commits for re-reviews.

9. **Lessons**: `.context/praxis/lessons/index.yaml` for summaries. Phase 1 prescribed no lessons at the task level — confirm by reading wpi-1-1 and wpi-1-2's `lessons` arrays in the task index. Do not invent lesson applications.

10. **Config**: `.context/praxis/config/commands.json` (the validation commands; relevant for the Composer Install Verification appendix).

11. **Deliverables themselves**: Read the post-phase files in full before drafting findings:
    - `site/composer.json` (the two new wpackagist entries inside `require`)
    - `site/composer.lock` (the resolved versions for both plugins)
    - `docker/README.md` (the new subsection on composer-driven plugin installs)
    - `.context/praxis/specs/wordpress-integrations/spec.md` (the Requirements section's "Plugin installation (Phase 1)" subsection is the contract this phase satisfies)

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Composer entries match the spec**: Does `site/composer.json` contain exactly `"wpackagist-plugin/contact-form-7": "^6.1"` and `"wpackagist-plugin/wordpress-seo": "^27.6"` inside the `require` block? Are the version constraints byte-identical to the spec's stated pins? Are surrounding fields (`name`, `repositories`, `php` constraint, `composer/installers`, `installer-paths`, `allow-plugins`) byte-identical to pre-edit?
- **composer.lock resolution is in-range**: Does the resolved CF7 version stay within `6.1.*` (NOT 6.2.x, which would force PHP 8.3+)? Does the resolved Yoast SEO version stay within `^27.6` (i.e., 27.6.0 or higher within the caret range)? A 6.2.x CF7 resolution is a Critical or High finding because it would either break the PHP 8.2 docker stack or force a PHP bump the spec deliberately defers.
- **Both Docker sites have both plugins active**: Re-run `make wp SITE=free plugin list --status=active` and `make wp SITE=premium plugin list --status=active`. Both invocations must show `contact-form-7` and `wordpress-seo` with `status: active`. Compare the live output to wpi-1-1's captured output in its generator-result handoff — a divergence (e.g., one site has deactivated since the task ran) is an environment-state finding.
- **Plugin payloads are gitignored**: Run `git status` and confirm `site/web/app/plugins/contact-form-7/` and `site/web/app/plugins/wordpress-seo/` do NOT appear as untracked. If they do, Bedrock's `installer-paths` is misrouted or `.gitignore` is missing the relevant pattern.
- **docker/README.md subsection coverage**: Does the new subsection cover the six required points (composer declarations with verbatim entries, fresh-clone install command, per-site activation commands, plugin-list verification, volume-destruction caveat, version-pin rationale)? Are command shapes runnable as-written from the project root (or with the documented `cd site/` for composer)? Does the prose follow the project's communication style (flowing prose over bullet soup)?
- **Surrounding `docker/README.md` content is unchanged**: Re-read every H2 section other than the one wpi-1-2's subsection lives in (or after). Each must be byte-identical to pre-Phase-1 state. Cross-check via `git show <phase-start-commit>:docker/README.md` if the diff alone leaves doubt.
- **Cross-task continuity**: wpi-1-2's docs claim certain things about wpi-1-1's output (composer entries, version constraints, verbatim plugin-list shape). Verify the docs and the actual landed state agree. A docs claim that drifted from reality is a Medium finding.
- **Assumption validation log audit**: Phase 1 does not directly validate any assumption row (A1-A7 are downstream-phase surfaces; A2 was already Invalidated at plan-time). Confirm the spec.md Assumption Validation Log is untouched by Phase 1's documentation steps. A row advanced without supporting evidence from Phase 1 would be a Medium finding.

### Task Design Assessment

For each of wpi-1-1 and wpi-1-2, compare the task author's intentions in `task-creation-result.md` against actual execution:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite process reflections.
3. **Template catalogue usage**: Was `generator/general.md` adapted appropriately for both tasks? Was `evaluator/prompt-markdown-only.md` the right choice given empty validations and a config/docs deliverable?
4. **Static context choices**: Both tasks declined to place static context files in their folders, relying on runtime reads of live source. Was that the right call, or did the absence of a static context file (e.g., a frozen pre-edit snapshot of `site/composer.json`) leave the generator under-equipped?

Findings inform Section 3.

### Process Observations

Read all `process-reflection-*.md` files from each task's `handoffs/` directory (typically six files: generator + evaluator + documentation for each of wpi-1-1 and wpi-1-2). Aggregate friction patterns into Section 1's Process Observations subsection.

### Severity Categories

- **Critical (C)**: a CF7 resolution at 6.2.x that would force PHP 8.3+ on this PHP 8.2 stack; a missing plugin payload on disk (composer install partially failed and was not reported); an inactivated plugin on either Docker site that the docs claim is active; an `allow-plugins` mutation in composer.json that the generator did not declare as a deviation.
- **High (H)**: a version-pin drift away from the spec's caret constraints (`^6.1` and `^27.6`) without declared rationale; an incomplete docs subsection missing one or more of the six required points; a command shape in the docs that would fail when copy-pasted; a parity violation in `composer.json` outside the `require` block; a parity violation in `docker/README.md` outside the new subsection; a missing or malformed entry in `composer.lock`.
- **Medium (M)**: a docs claim that drifted from wpi-1-1's actual output (e.g., cites a specific resolved version where it should cite a caret range); an inaccurate cross-reference inside the new docs subsection; a documentation gap where a fresh-clone developer would be left guessing; an assumption-log row advanced without supporting Phase 1 evidence; bullet-soup phrasing that should have been prose.
- **Low (L)**: style preferences; minor wording variations; cosmetic markdown formatting issues.

### Lesson Alignment Verification

Phase 1 prescribed no lessons at the task level for either wpi-1-1 or wpi-1-2 — confirm by reading the tasks' `lessons: []` arrays in the task index. If either task's documentation step recorded `lessons_applied: [<id>]`, that's an inconsistency to flag (the task did not prescribe the lesson; how was it applied?). For Phase 1, the expectation is `lessons_applied: []` across the board.

### Running Validation

Phase 1's deliverables are configuration JSON, a lockfile, and a docs addition. The task `validations` arrays are empty. The Composer Install Verification (Appendix A) and Documentation Verification (Appendix B) ARE the validation.

For completeness, run:

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat HEAD~3..HEAD -- site/composer.json site/composer.lock docker/README.md
```

The first confirms no stray modifications outside the deliverable surface; the second confirms the diff stat for the three expected files (composer.json, composer.lock, docker/README.md) plus the task-folder bookkeeping.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: composer.json contains both wpackagist entries with the correct caret pins; composer.lock entries are in-range; both Docker sites show both plugins active; the docs subsection covers all six points with runnable commands; surrounding sections are unchanged. Minor issues (Low severity) can be deferred.
- **REQUEST_CHANGES**: issues must be fixed before Phase 2 starts. A version-pin drift, a missing docs point, an inaccurate command, or a parity violation outside the deliverable surface is the archetypal trigger.
- **BLOCK**: critical issues must be resolved immediately. A CF7 6.2.x resolution (PHP 8.2 incompatibility) or an inactivated plugin on a Docker site is the archetypal BLOCK. Mark the most relevant task as `status: failed`.

## Output Format

Save the report to `.context/praxis/specs/wordpress-integrations/reviews/phase-1-review.md`. If this is a re-review, save to `.../reviews/phase-1-re-review.md`.

The report has three equally prominent sections, followed by Phase 1-specific appendices, then the final decision. Do not subordinate any section.

```markdown
# Code Review: wordpress-integrations — Phase 1: Bedrock plugin install (CF7 + Yoast)

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| site/composer.json | added CF7 and Yoast SEO require entries | PASS/WARN/FAIL |
| site/composer.lock | composer install regenerated lockfile with both plugins | PASS/WARN/FAIL |
| docker/README.md | new subsection documenting composer install + WP-CLI activation | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | no TypeScript change in Phase 1 |
| Lint | N/A | no source-code change |
| Tests | N/A | no source-code change |
| Build | N/A | no JS source change |
| PHP-test | N/A | no PHP source change |
| Composer install verification | PASS/FAIL | see Appendix A |
| Documentation verification | PASS/FAIL | see Appendix B |

## What's Good
[Positive aspects]

---

## Section 1: Code Findings

### Critical (C)
[Or "None."]

### High (H)
[Or "None."]

### Medium (M)
[Or "None."]

### Low (L)
[Or "None."]

### Process Observations

#### Common Friction Points
[Issues across the process reflections]

#### Effective Patterns
[Things that consistently went well]

#### Prompt Improvement Recommendations
[Specific prompt changes based on aggregated reflections]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[Phase 1 prescribed no lessons at task level. Confirm lessons_applied: [] across both tasks. If a lesson surfaced unexpectedly during execution (e.g., the generator hit a composer prompt and applied refactors-replace-style discipline), note it here. Otherwise: "No lessons prescribed for Phase 1; no lessons applied."]

### Suggested Actions
[Specific actionable suggestions, or "No new lessons recommended" with rationale. Phase 1 is a deterministic config + docs phase; new-lesson surface area is low. If composer's `allow-plugins` prompt behaviour, or Bedrock's `installer-paths` routing surface a recurring pattern worth codifying, propose it here.]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[Per-task assessment]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| wpi-1-1 | standard-pipeline.yaml | N | brief summary |
| wpi-1-2 | standard-pipeline.yaml | N | brief summary |

### Pattern Observations
[Customisation candidates, context removal candidates, etc. Both Phase 1 tasks declined static context files in favour of runtime reads. If that pattern holds and proves clean, it may be worth codifying as a default for small surgical-edit tasks against canonical project files (composer.json, package.json, docker/README.md).]

### Specific Recommendations
[Per recommendation: Template, Change, Evidence, Rationale, Priority. Or "None."]

---

## Phase 1-Specific Analyses

### Appendix A — Composer Install Verification

Re-run the composer install verifications independently of the task evaluators' runs. Capture verbatim output for each command.

1. Confirm the two wpackagist entries are present in `site/composer.json` with the correct caret pins:

   ```
   cd /data/projects/wp-component-editor/ && rg -n '"wpackagist-plugin/contact-form-7": "\^6\.1"' site/composer.json
   cd /data/projects/wp-component-editor/ && rg -n '"wpackagist-plugin/wordpress-seo": "\^27\.6"' site/composer.json
   ```

   Expected: one hit each. A different caret pattern (e.g., `^6.0`, `~6.1`, `>=6.1`) or a pinned version is a High finding.

2. Confirm the lockfile contains entries for both plugins and the resolved CF7 version stays within `6.1.*`:

   ```
   cd /data/projects/wp-component-editor/ && rg -n -A1 '"name": "wpackagist-plugin/contact-form-7"' site/composer.lock | rg -n '"version"'
   cd /data/projects/wp-component-editor/ && rg -n -A1 '"name": "wpackagist-plugin/wordpress-seo"' site/composer.lock | rg -n '"version"'
   ```

   Expected: CF7 resolves to a `6.1.x` version (a `6.2.x` resolution is a Critical finding — it forces PHP 8.3+). Yoast SEO resolves to `27.6.x` or higher within the caret range.

3. Confirm plugin payloads exist on disk:

   ```
   cd /data/projects/wp-component-editor/ && ls site/web/app/plugins/contact-form-7/ | head -3
   cd /data/projects/wp-component-editor/ && ls site/web/app/plugins/wordpress-seo/ | head -3
   ```

   Both directories must list files. An empty or missing directory means composer install partially failed.

4. Confirm plugin payloads are gitignored:

   ```
   cd /data/projects/wp-component-editor/ && git status site/web/app/plugins/contact-form-7/
   cd /data/projects/wp-component-editor/ && git status site/web/app/plugins/wordpress-seo/
   ```

   Both should produce no output (or "nothing to commit") — the plugin directories are untracked-but-ignored. A "Untracked files:" listing under either path is a High finding (the Bedrock installer-paths route is misconfigured, or `.gitignore` is missing the relevant rule).

5. Confirm both Docker sites have both plugins active (live):

   ```
   cd /data/projects/wp-component-editor/ && make ps SITE=free
   cd /data/projects/wp-component-editor/ && make ps SITE=premium
   cd /data/projects/wp-component-editor/ && make wp SITE=free plugin list --status=active --fields=name,version,status
   cd /data/projects/wp-component-editor/ && make wp SITE=premium plugin list --status=active --fields=name,version,status
   ```

   If `make ps` shows a site is down, `make up SITE=<site>` first. The `plugin list` output for EACH site MUST include `contact-form-7` and `wordpress-seo` with `status: active`. A deactivated plugin on either site is a Critical finding (the docs claim activation; live state says otherwise).

6. Optional admin-UI confirmation: load each site's `/wp-admin/plugins.php` in agent-browser (per the WordPress login flow in `.context/praxis/config/commands.json`). Both plugins should appear with "Deactivate" buttons (signalling they are active). Both plugins' admin menus (CF7's "Contact" menu; Yoast's "Yoast SEO" menu) should appear in the admin sidebar. Capture screenshots if helpful; this is supporting evidence, not the primary verification.

Paste each command's output verbatim. Any failure is a finding categorised per the severity table.

### Appendix B — Documentation Verification

Confirm the `docker/README.md` subsection is well-formed and covers the six required points.

1. Locate the new subsection's heading:

   ```
   cd /data/projects/wp-component-editor/ && rg -n '^### |^## ' docker/README.md
   ```

   Compare against `git show <phase-start-commit>:docker/README.md | rg -n '^### |^## '`. The diff should show exactly one new heading entry; nothing else moved or removed.

2. Verify the six load-bearing identifiers are present in the new subsection:

   ```
   cd /data/projects/wp-component-editor/ && rg -n 'wpackagist-plugin/contact-form-7' docker/README.md
   cd /data/projects/wp-component-editor/ && rg -n 'wpackagist-plugin/wordpress-seo' docker/README.md
   cd /data/projects/wp-component-editor/ && rg -n 'composer install' docker/README.md
   cd /data/projects/wp-component-editor/ && rg -n 'make wp SITE=free plugin activate contact-form-7 wordpress-seo' docker/README.md
   cd /data/projects/wp-component-editor/ && rg -n 'make wp SITE=premium plugin activate contact-form-7 wordpress-seo' docker/README.md
   cd /data/projects/wp-component-editor/ && rg -ni 'down -v|destroy.*volume|volume.*destroy' docker/README.md
   ```

   The first five must each return at least one hit. The sixth (the volume-destruction caveat) may already appear elsewhere in the file's First-Time Database Bootstrap context; what matters is the new subsection references the caveat coherently (either directly or by cross-referencing the existing section).

3. Fresh-clone-developer simulation: read the new subsection in isolation, then assess whether a developer following the prose end-to-end could (i) understand where the plugin declarations live, (ii) install them on a fresh clone, (iii) activate them on each Docker site, (iv) verify the activation, (v) understand what happens after `docker compose down -v`, and (vi) know why the version pins are what they are. Any gap is a Medium or High finding depending on severity.

4. Code-fence balance:

   ```
   cd /data/projects/wp-component-editor/ && rg -c '^```' docker/README.md
   ```

   The count must be even. An odd count means a code block was left unterminated and the file's rendering is corrupt below the broken block.

5. Surrounding-section invariance: run `git diff docker/README.md` against the phase-start commit. The hunks should fall in ONE contiguous region (the new subsection) plus possibly a minor whitespace adjustment at the section boundary. Any other hunk is a parity violation.

6. Cross-reference accuracy: if the new subsection cross-references other parts of `docker/README.md` (e.g., "see the bootstrap section above"), confirm each cross-referenced section actually exists with the named heading. A dangling cross-reference is a Medium finding.

Record each check's outcome in the appendix as Pass/Fail with cited evidence.

---

## Recommendation
[APPROVE / REQUEST_CHANGES / BLOCK with rationale]
```

## Boundaries

You do NOT modify source files or deliverables. You do not run state-changing composer commands. You do not deactivate plugins on either Docker site. You do not commit. Your output is the review report.

You do not collapse the three-section spine into a flat numbered list. Section 1, Section 2, Section 3 are mandatory and equally prominent. Phase-specific concerns are appendices after Section 3, never inside Sections 1-3 unless their content is genuinely Code Findings / Lesson Recommendations / Template Catalogue Recommendations.

Empty subsections keep their headings. "No new lessons recommended" is a valid Section 2 outcome, but Section 2 must still appear in the report.

You do not spawn sub-agents. You are a single review agent operating in your own context.
