# Human Decision Result — skt-review-full (Full-spec review)

Recorded by the orchestrator directly from the main-conversation transcript (type: human gate).

## Decision 1 — Code Findings: REQUEST_CHANGES (fix all)

The human reviewed the reviewer's APPROVE recommendation, all findings (0 Critical, 0 High, 2 Medium, 6 Low), and the six Phase-999 appendix verdicts (A–F all PASS), and chose **REQUEST_CHANGES — fix all**. "Fix all" per the human-decision prompt means every severity: Medium (M1, M2) and Low (L1–L6).

**Live-verification resolution (closure sidebar):** path (a) — a fresh live agent-browser spot-check was already performed by the reviewer at review time (both sites `make isAccessible` → HTTP 200; Appendix E corroborated from live renders, not paper). Live verification is satisfied; no additional live pass requested at the gate.

Findings routed to review-fix:
- **M1** — canonical `npm run test` (Vitest) RED at HEAD: `scripts/design-motion.test.ts` ENOENT on stale `playground/dist/website/...` path (built page now at `playground/dist/starterkit/...`). Repoint the stale path `website/` → `starterkit/`.
- **M2** — `meta.deviation_tracking.tasks_with_deviations` stale (lists 8; reconciled truth 15). Reconcile the meta list to the 15 tasks with non-empty `deviations:` arrays.
- **L1** — dead `VITE_GOOGLE_MAPS_KEY=` line in `.env.example`; delete for hygiene.
- **L2** — vocabulary artifact still `fieldwork-vocabulary.md` (reasoned skt-8-1 carve-out, referenced from `demo-content/images/manifest.yaml`).
- **L3** — editor icon-picker sprite fetch 404 (`src/hooks/useSvgSprite.tsx`), pre-existing plugin bug (session-021), outside theme scope.
- **L4** — `kitchen-sink.blade.php` `ksSwitch` naive truthy check (session-023), in the `sage` dev/test theme, outside this spec.
- **L5** — git rename-similarity residue on two `style.css` files; history recoverable via `-M20%`. Informational.
- **L6** — live showcase renders literal raw-shortcode text for unregistered tags; partly addressed by DemoShortcodes.php; marketing-capture decision.

review-fix must apply every actionable remediation and, where a literal "fix" is inappropriate or impossible (e.g. rewriting committed git history for L5, or an edit that would break a reasoned carve-out), document the disposition explicitly rather than silently skip.

## Decision 2 — Lessons: APPROVE

The human approved the reviewer's recommendation: **no new lessons, no weight changes.** The two emerging lessons this spec authored (`cross-theme-section-embedding-scoped-to-active-theme`, `mirror-canonical-persistence-write-not-post-coupled-saver`) stay at weight 2 (emerging), promote on a third cross-spec instance. No lesson-index edits required.

## Decision 3 — Template Catalogue: APPROVE

The human approved all three template recommendations:
- **Rec 1 (provisioning-runbook.md)** — already landed in-spec (Phase 8 review-fix, session-050). Reaffirm only; no action.
- **Rec 2 (`templates/evaluator/php-evaluator.md`)** — replace stale `wce_*` container names with `sek_free_php_cli` / `sek_premium_php_cli`; note `make test` defaults `SITE=premium` (free suite runs in the premium container) and record Bedrock paths (`/wp/wp-login.php`, `/app/themes/...`). review-fix applies inline.
- **Rec 3 (`.context/praxis/config/commands.json` + ripgrep convention note)** — pin the `agent-browser screenshot --full <path>` flag shape (+ `--full-page` silent-failure symptom), the `_sek_data` manual-seed contract (full envelope, no `--format=json`, `content_tab` tab key), and the `rg -r`/`-rn` `--replace` footgun. review-fix applies inline.

## Routing

Decision 1 REQUEST_CHANGES → review-fix (code remediation, all severities). Decisions 2/3 Approve → review-fix also applies the template-catalogue edits inline (no lesson-index edits). After successful review-fix remediation, documentation advances `current_phase` 8 → 999 and sets `next_task` → `skt-final`. No diagram-status flip (no prescriptive spec-owned diagram).
