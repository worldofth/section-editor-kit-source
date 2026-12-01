# Human Decision Result — Phase 8 review (skt-8-review)

Recorded by the orchestrator from the main-thread transcript (type: human gate).

## Decision 1: Code Findings — REQUEST_CHANGES (fix all)

Human verdict: **REQUEST_CHANGES — "fix all"** (every severity, including Low).

Findings to remediate:
- **L1** — git `--follow` under-detects the two `style.css` renames (fieldwork-classic → starterkit-classic R049; fieldwork → starterkit R060) because the `style.css` header edits (Theme Name / Text Domain) landed in the same commit as the `git mv`, dropping similarity below git's default 50% rename-detection threshold. History IS recoverable via `git log --follow -M20%`. Audit-trail-accuracy concern, not lost history.
- **L2** — the standing "screenshot-ready" showcase pages render literal raw-shortcode text from the demo fixture's intentionally-unregistered shortcode tags (e.g. `[sek_newsletter_signup ...]`). Documented/expected fallback behaviour; cosmetic for marketing capture.

Routing: → `review-fix` step runs for code/audit remediation. agent-browser is the gate for any live-deployment fix; the fixture-isolation inversion holds (any fix leaves both sites running).

## Decision 2: Lessons — approved (none recommended)

No lesson recommendations in the review. `No lesson recommendations — proceeding.` Human said "approve"; nothing to apply.

## Decision 3: Template Catalogue — Approve

- **T1: Approve** — create `templates/generator/provisioning-runbook.md`. Both skt-8-2 and skt-8-3 departed from `general.md` toward the same uncodified ops/runbook shape and explicitly proposed it. review-fix applies this catalogue addition.

## Next step

`review-fix` (Decision 1 REQUEST_CHANGES + Decision 3 Approve both feed it).
