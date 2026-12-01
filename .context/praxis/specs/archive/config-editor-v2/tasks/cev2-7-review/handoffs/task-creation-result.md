# Task Creation Result: cev2-7-review

## Task overview

Task `cev2-7-review` is the Phase 7 end-of-phase review for the `.wce.yml` onboarding flow. Phase 7 contains a single implementation task (`cev2-7-1`), making this review narrow in scope but important for catching PHP security issues before Phase 8's cleanup work. The review focuses on the form handler's security surface (nonce, capability, path validation, file I/O) and verifies that the Symfony YAML usage, error handling, and redirect patterns follow established project conventions.

## Template catalogue patterns referenced

The review prompt adapts `review/phase-review.md` with phase-specific focus areas injected. The standard template's full methodology (context loading, analysis dimensions, severity categories, lesson alignment, template evolution, recommendation decision) is preserved. Phase-specific additions: a "Phase 7 Focus Areas" section highlighting PHP security dimensions (nonce uniqueness, capability choice, sanitisation, path validation, output escaping, redirect safety), file I/O safety (Symfony YAML, `file_put_contents` checking, `mkdir` permissions), test coverage requirements, and empty directory handling.

The human-decision prompt uses `review/human-decision.md` with no modifications — the three-gate structure (code findings, lessons, template catalogue) applies generically to all phase reviews.

The review-fix prompt adapts `review/review-fix.md` with minimal changes — the spec path and review report path are injected, and an explicit instruction to follow the human-decision handoff's scoping (not re-ask) is added to account for the semantic drift noted in the skill instructions.

The documentation prompt uses `documentation/review.md` adapted for Phase 7 context (task ID, title, phase number, complexity).

## Validations rationale

The review task's `validations` array is empty (`[]`), which is correct — review tasks have no mechanical checks of their own. The review step runs validation commands as part of its analysis (from `config/commands.json`), and the review-fix step runs them after applying remediation, but neither is gated by the task-level validations array.

## Prompt design choices

The review prompt is optimised for catching PHP security issues in a form handler — the highest-risk class of bug this task could introduce. The focus areas section front-loads the exact security dimensions the reviewer should check: nonce action uniqueness, `manage_options` vs `edit_themes`, sanitisation chain, path traversal validation, output escaping, and redirect safety. These mirror the PHP evaluator's review dimensions but are phrased as review questions rather than evaluation criteria.

The single-task phase means cross-task pattern analysis is minimal. The template evolution section acknowledges this and redirects attention to whether `php-evaluator.md` was effective for this task shape, which is useful signal for future PHP-only tasks.

No static context files were created for the review task — the review agent loads everything it needs from git history, task handoffs, and the codebase directly.

## Concerns and risks

**Narrow review scope**: A single-task phase gives the review less signal for cross-task pattern analysis and template evolution assessment. The review may produce thin template recommendations.

**Review-fix semantic drift**: The review-fix template assumes it handles scoping itself, but the pipeline has a separate human-decision step. The prompt includes an explicit instruction to follow the human-decision handoff, but if the review-fix agent reads the template's original scoping instructions first, it may present findings again before noticing the override. This is a known system-level issue, not specific to this task.
