agent_step: review-fix
predecessor_reads:
  - task_id: "ifm-4-review"
    handoff: "handoffs/review-result-1.md"
    notes: "Read the M-finding list, severity classifications, and recommended fix shapes for each Medium."
  - task_id: "ifm-4-review"
    handoff: "handoffs/human-decision-result.md"
    notes: "Authoritative scoping for code (M1–M4 only, skip Lows), lessons (no changes), and templates (apply T1–T6 verbatim)."
  - task_id: "ifm-4-review"
    handoff: "reviews/phase-4-review.md"
    notes: "Full review report — read for severity-rationale prose, especially M1's contract-broadening argument and T1/T2's specific evidence citations."
tool_friction:
  - pattern: "Target template did not exist as a global template at the path the recommendation named"
    detail: "T1 and T2 both named `templates/generator/integration-sites.md` as the target file, but this file did not exist as a global template — only per-task instances existed under tasks/<id>/generator/integration-sites.md. The composition-diagram catalogues a description of the file shape under `architectural-decision-context.md`'s entry but not as a separate template. Resolution: created `templates/generator/integration-sites.md` as a new top-level static-context-file-template (mirroring the shape of `architectural-decision-context.md`), with T1 and T2 codified as Companion Callouts. Documented in the review-fix-result-1.md under T1."
    count: 1
  - pattern: "Container-name discrepancy between evaluator template and reality"
    detail: "Recommendation T4 said the wp-cli container is `wce_${SITE}_php_cli`. The existing `templates/evaluator/php-evaluator.md` references `wce_php_cli` (no SITE prefix) and `wce_premium_php_cli`. Verified the actual running containers via `docker ps --format '{{.Names}}'` — concrete names are `wce_free_php_cli` and `wce_premium_php_cli`. Updated `evaluator/prompt.md` to use the concrete site-prefixed names (matching reality) and added a callout naming both the trap (`_wp_cli` vs `_php_cli`) and the live-discovery fallback (`make ps SITE=<site>`)."
    count: 1
clean_runs:
  - "Validation gates all passed on first run: type-check, lint, vitest, schema-freshness, build:free, make test, Playwright. No baseline failures, no retries."
  - "Edit tool calls on the four template files (T3 / T4 / T5 / T6) all succeeded on first attempt; old_string blocks were unambiguous."
  - "Deletion of usePathOptions.ts + usePathOptions.test.tsx was clean — no orphan references remained in src/ (only the comment I subsequently added in MigrationPathField.tsx referencing the related getPathOptions surface)."
suggestions:
  - "When a review recommendation names a template file that does not yet exist as a global template, the human-decision step should surface this as a question rather than letting it land on review-fix as an interpretation call. The orchestrator's review-fix prompt could include 'verify target template files exist before applying; if a recommended target does not exist, escalate the discrepancy rather than silently creating a new template' — gives the human a chance to confirm the create-new-template intent."
  - "The evaluator prompt's Pre-Dispatch Environmental Checks section had a `<wp-cli-container>` placeholder that's been propagating through tasks. T4 effectively fixed it. Future template authors should prefer concrete-and-explicit (e.g., `wce_free_php_cli` plus `wce_premium_php_cli` both named) over single-placeholder forms, since the placeholder loses the site-prefix discipline that T4 codified."
