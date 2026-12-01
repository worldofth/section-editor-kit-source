# Review Fix — wpi-1-review: Phase 1 review-fix

This step remediates findings approved by the human-decision step for the Phase 1 review. Read the review report and the human-decision handoff first; the human-decision handoff's scoping is the contract — do NOT re-ask the human about scope at this point. (There is a documented semantic drift between this template's original framing, which assumed it would do its own scoping, and the actual pipeline where the human-decision step owns scoping. The orchestrator passes the human-decision handoff to this step at dispatch time; honour its recorded decisions.)

## Working Directory

```
/data/projects/wp-component-editor/
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` from Bash. Use the Grep tool or call `rg` directly. For literal-brace searches, use `rg -F`.

## Context

The review report is at `.context/praxis/specs/wordpress-integrations/reviews/phase-1-review.md` within spec `wordpress-integrations` at `.context/praxis/specs/wordpress-integrations/`.

### Context Loading Procedure

1. **Review report**: `.context/praxis/specs/wordpress-integrations/reviews/phase-1-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations). Also read Appendix A (Composer Install Verification) and Appendix B (Documentation Verification) for Phase 1-specific context.

2. **Human-decision handoff**: `tasks/wpi-1-review/handoffs/human-decision-result.md`. This carries the human's verdicts.

3. **Lessons index**: `.context/praxis/lessons/index.yaml`.

4. **Task index**: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`.

5. **Config**: `.context/praxis/config/commands.json`.

## How to Work

### Step 1: Read the Human-Decision Handoff

The human-decision handoff names the scope of remediation. Do NOT present findings again or re-ask the human — the human has already decided. Read the handoff and proceed.

### Step 2: Assess Complexity

Phase 1's likely findings are:

- A version-pin drift in `site/composer.json` that needs tightening (e.g., CF7 resolved to 6.2.x and the constraint needs `~6.1.0`).
- A missing point or inaccurate command shape in the `docker/README.md` subsection.
- A parity violation in `composer.json` outside the `require` block (e.g., `allow-plugins` was modified during composer install).
- A docs claim that drifted from the actual landed composer.lock or live plugin state.
- An `installer-paths` route surfacing plugin payloads as untracked-not-ignored.

Deliverables are configuration JSON, a lockfile, and a markdown subsection; fixes are likely INLINE.

**Inline fix** (default for Phase 1 likely findings):
- The scoped findings affect at most 3 files (`site/composer.json`, `site/composer.lock` re-resolution via `composer update <name>`, `docker/README.md`).
- No tests need to be rewritten (Phase 1 has no tests).
- No architectural changes — the fix is a correction within already-edited files or the docs subsection.
- 1-3 findings in scope.

**Task creation** (default when inline would be risky or large):
- 4+ findings in scope.
- Findings require architectural changes (unlikely for Phase 1 — the surface area is too narrow).

**Sub-phase creation** (default when the work is too large for a single task):
- Findings decompose into multiple interdependent tasks requiring their own review cycle (unexpected for Phase 1).

For Phase 1, inline is the expected default unless the docs subsection needs a near-complete rewrite — in which case a re-dispatch of wpi-1-2 may be cleaner than an inline patch.

Present the assessment with rationale, showing which path you recommend for which findings. The human-decision handoff is the ultimate authority.

Lesson recommendation changes and template catalogue updates are always applied inline regardless of the code-fix path.

### Step 3: Execute (Inline Path)

For each scoped finding:

1. Read the affected file(s) — likely `site/composer.json`, `site/composer.lock`, or `docker/README.md`.
2. Make the targeted fix that addresses the finding.
3. Fixes must REPLACE the problematic content, not add workarounds. When the review identifies a version-pin drift, edit the constraint in `composer.json` and re-run `composer update wpackagist-plugin/<name>` to regenerate the lockfile entry. When the review identifies a missing docs point, add the missing prose to the existing subsection (do not create a new subsection). When the review identifies a parity violation in `composer.json`, revert the unintended change.
4. If a composer.json edit changes a version pin, re-run `composer update wpackagist-plugin/<name>` from inside `site/` to regenerate the lockfile and the plugin payload at the new version. Re-run `make wp SITE=free plugin list` and `make wp SITE=premium plugin list` to confirm the active state is preserved through the version change.

After applying inline fixes:

### Step 3a: Apply Template Catalogue Changes

For each approved template catalogue recommendation:

- **Pattern additions**: Write the new pattern description to the relevant template file or create a new section in `.context/praxis/templates/composition-diagram.md`.
- **Pattern modifications**: Edit the existing pattern description. Replace the old description entirely.
- **Pattern deprecations**: Remove the pattern with a brief note.

After applying each change, verify:

- Every file under `templates/` that is tracked has either a subsection in `composition-diagram.md` or is a sub-component.
- Every subsection in `composition-diagram.md` points to a file that exists.
- The Template Reference list at the bottom of `composition-diagram.md` agrees with the per-category subsections.

### Step 3b: Apply Lesson Changes

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml`'s `weight` field.
- **Summary rewrites**: Edit `index.yaml`'s `summary` field; edit the corresponding `lessons/{id}.md` detail file.
- **Deprecation**: Remove the entry from `index.yaml`, delete the `lessons/{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `lessons/{id}.md` first, then Edit `lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern).

### Step 4: Validation

Phase 1 deliverables are configuration JSON, a lockfile, and markdown documentation. No type-check, lint, test, or build applies. If the review-fix touched any source-code file (unexpected for Phase 1), run the relevant validation commands from `.context/praxis/config/commands.json`.

For the expected case (markdown + config edits), re-run the verifications named in Appendix A and Appendix B of the review report:

```
cd /data/projects/wp-component-editor/ && rg -n '"wpackagist-plugin/contact-form-7": "\^6\.1"' site/composer.json
cd /data/projects/wp-component-editor/ && rg -n '"wpackagist-plugin/wordpress-seo": "\^27\.6"' site/composer.json
cd /data/projects/wp-component-editor/ && rg -n -A1 '"name": "wpackagist-plugin/contact-form-7"' site/composer.lock | rg -n '"version"'
cd /data/projects/wp-component-editor/ && rg -n -A1 '"name": "wpackagist-plugin/wordpress-seo"' site/composer.lock | rg -n '"version"'
cd /data/projects/wp-component-editor/ && make wp SITE=free plugin list --status=active --fields=name,version,status
cd /data/projects/wp-component-editor/ && make wp SITE=premium plugin list --status=active --fields=name,version,status
cd /data/projects/wp-component-editor/ && rg -n 'wpackagist-plugin/contact-form-7' docker/README.md
cd /data/projects/wp-component-editor/ && rg -n 'wpackagist-plugin/wordpress-seo' docker/README.md
cd /data/projects/wp-component-editor/ && rg -n 'composer install' docker/README.md
cd /data/projects/wp-component-editor/ && rg -n 'make wp SITE=free plugin activate contact-form-7 wordpress-seo' docker/README.md
cd /data/projects/wp-component-editor/ && rg -n 'make wp SITE=premium plugin activate contact-form-7 wordpress-seo' docker/README.md
```

Record the outcomes in your handoff. If a verification still fails after the fix, that is a Phase 1 review-fix escape and warrants a re-review.

### Step 5: Progress Documentation Setup

The documentation step runs after this step and will write the progress session. Your job is to provide enough information in your review-fix-result handoff that the documentation agent can record the session faithfully. Include:

- Which findings were addressed (by ID and description).
- The specific files touched and the nature of the change in each.
- Composer.json + composer.lock state post-fix (cite the version constraints and resolved versions).
- Per-site `plugin list --status=active` outcomes post-fix.
- Docs subsection state post-fix (cite the heading and the six-point coverage).
- Lesson changes applied (if any).
- Template catalogue changes applied (if any).
- Any deferred findings (the human explicitly skipped).

### Step 6: Do Not Commit

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator handles the commit after the documentation step returns. Read-only git commands (`git status`, `git diff`, `git log`) ARE allowed.

You MAY run state-changing composer commands (`composer update <name>`) when the fix requires re-resolving a plugin version — this is part of remediation, not a side-effect to avoid. Likewise, `make wp SITE=<site> plugin activate ...` may be re-run if the fix requires it (e.g., a version change deactivated a plugin and re-activation is needed).

### Recommend Re-Review

After fixes are complete, recommend running a phase re-review if the changes touched composer.json's version pins, the plugin list state, or the docs subsection's load-bearing identifiers. A re-review's first job is to re-run Appendix A and Appendix B end-to-end against the post-fix state.

## Output Format

### Inline Execution Output

The handoff artifact is the set of code changes plus a structured summary. Use this shape for the handoff:

```markdown
# Review Fix: Phase 1

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Composer Install Verification Outcomes (post-fix)
| Check | Expected | Actual | Pass/Fail |
|-------|----------|--------|-----------|
| composer.json contact-form-7 entry | "^6.1" present | ? | ? |
| composer.json wordpress-seo entry | "^27.6" present | ? | ? |
| composer.lock CF7 resolved version | 6.1.x | ? | ? |
| composer.lock Yoast SEO resolved version | 27.6.x+ | ? | ? |
| free site contact-form-7 active | yes | ? | ? |
| free site wordpress-seo active | yes | ? | ? |
| premium site contact-form-7 active | yes | ? | ? |
| premium site wordpress-seo active | yes | ? | ? |

## Documentation Verification Outcomes (post-fix)
| Check | Expected | Actual | Pass/Fail |
|-------|----------|--------|-----------|
| new subsection heading present | 1 new heading | ? | ? |
| six load-bearing identifiers present | each ≥1 hit | ? | ? |
| code fence balance | even | ? | ? |
| surrounding sections unchanged | yes | ? | ? |

## Lesson Changes Applied
- [list lesson index changes made, or "None"]

## Template Catalogue Changes Applied
- [list pattern additions/modifications/deprecations, or "None"]
- Composition diagram sync: [describe how templates/composition-diagram.md was updated, or "reviewed, no changes needed"]

## Recommendations
- Re-review: recommended / not needed
- Follow-on tasks: [list any follow-on tasks the documentation step should record, or "None"]
```

### Task Creation Output (if used)

If the assessment recommended task creation rather than inline: follow the standard task-creation path in `.context/praxis/templates/review/review-fix.md`. For Phase 1, task creation is unexpected — flag if you find yourself in that path.
