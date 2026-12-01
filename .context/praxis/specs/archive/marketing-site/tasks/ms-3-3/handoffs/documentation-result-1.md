# Documentation Result — ms-3-3

## Core Information

**session_file**: `.context/praxis/specs/marketing-site/progress/session-015.md`

**session_number**: 15

**commit_message**:
```
[ms-3-3]: feat - Build Article route, hide article surfaces with single flag, thread all external URLs through config

Implemented the Article route unlinked and noindex-gated, authored a single SHOW_ARTICLES feature flag that gates both the Home ArticlesTeaser and five article-reference links discovered in the composed MechanismSpine component tree, and threaded every external URL and in-site CTA through the centralized config module via enumerate-then-reconcile discipline.

Five deviations recorded: (1) spec-assumption correction verified against live composed tree rather than page-source alone, discovering article-reference links in MechanismSpine; (2) two additional deliberate href="#" exemptions (StarterKitHero and ConvertBand "Download" buttons—first-party downloads outside Deliverable 3's external-host bar); (3) updated stale starter-kit.astro comment reflecting that ms-3-3 is exactly where link threading happens; (4) maintained voice-gate allowlist line numbers in no-emdash.test.ts to match two new frontmatter imports in index.astro; (5) reworded article.astro header comment to avoid banned-term gate self-trip on the word "block".

All validations pass: marketing-type-check (0 errors), marketing-test (50/50 green), marketing-build (clean, 5 routes), browser road-test (Article noindex confirmed, article surfaces correctly gated, URL config threading live in rendered output).

Phase 3 implementation complete (ms-3-1, ms-3-2, ms-3-3 all passed). Next task is ms-3-review.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Task Status

**task_status_intent_received**:
```yaml
status: passed
failure_count: 0
reason: ""
```

**task_status_change**:
```yaml
from: pending
to: passed
```

## Phase and Workflow

**phase_completed**: null (task completion does not trigger phase completion; the Phase 3 review task will mark phase completion)

**phase_note**: All Phase 3 standard implementation tasks (ms-3-1, ms-3-2, ms-3-3) are now passed. Next task is ms-3-review (the phase review task), which depends on all three implementation tasks. Phase 3 implementation is complete.

## Deviations

**deviations_recorded**: 5

1. **Spec-assumption correction** (pre_approved: false, budget_counted: false)
   - Description: The prompt assumed how-it-works might carry no article links to gate. The live composed tree (MechanismSpine.astro) carries five such links. Gated them rather than reporting false "none exist" — verified against the live composed tree, not just page source, per spec-assumption-verification lesson.

2. **Two additional deliberate `#` exemptions** (pre_approved: false, budget_counted: false)
   - Description: StarterKitHero.astro and ConvertBand.astro "Download the starter kit" buttons are first-party, on-site downloads with no built endpoint yet (ZIP packaging is downstream deliverable ms-6-1), not external hosts, so they sit outside Deliverable 3's external-host bar. Documented exemption inline at both sites rather than silently leaving unexplained.

3. **Updated stale header comment** (pre_approved: false, budget_counted: false)
   - Description: Updated stale comment in starter-kit.astro: previously said full link-threading was "ms-3-3, not this task" (written from ms-3-2's perspective). Clarified that ms-3-3 is exactly where threading happens, now done.

4. **Voice-gate allowlist line-number maintenance** (pre_approved: false, budget_counted: false)
   - Description: Adding two frontmatter imports to index.astro shifted two pre-existing block-term allowlist entries in no-emdash.test.ts (60→62, 70→72). Updated line numbers to keep the voice gate's line-keyed contract, preventing the gate from failing on an unrelated line-shift.

5. **Voice-gate self-trip reword** (pre_approved: false, budget_counted: false)
   - Description: article.astro header comment used bare word "block", legitimately caught by banned-term gate. Reworded to "page-owned `<style>` tag" rather than allowlisting, since the collision was trivially avoidable — the sentence didn't need the word.

All deviations are corrections or housekeeping (not scope expansions). None increment `meta.deviation_tracking.current_count`, which remains 7.

## Diagrams

**diagram_updates**: null (task has no diagrams; `diagrams: []` in index.yaml)

## Assumption Validation Log Audit

**AVL present**: Yes, `.context/praxis/specs/marketing-site/spec.md` contains `### Assumption Validation Log` with 6 rows (A1–A6).

**Rows reviewed**: All 6 rows scanned. Task exercises no rows directly.

**Disposition**: 
- **No row closes for ms-3-3**. The task makes no deliveries that would validate an AVL assumption. 
- **Incidental A3 evidence**: A3 (Widened banned-word gate does not over-trigger legitimate copy) is already Confirmed from ms-3-2. This task adds running context: one in-scope voice-gate self-trip (the bare word "block" in article.astro header comment) was caught by the generator, reworded rather than allowlisted, and fixed before handoff. This reinforces A3's confirmation (the gate's structural soundness remains solid) but does not change A3's status.
- **All other rows**: A1 (Sage pre-built renders on activation) – Pending, deferred to Phase 6 live activation. A2 (Fonts API self-hosts cleanly) – Confirmed from Phase 1 (ms-1-3). A4 (Copy-by-copy token internalization safe) – Pending, full validation deferred to later phases. A5 (PostHog cookieless, no banner) – Pending (follow-up spec). A6 (Kit non-functional until wp.org live, accepted) – Confirmed from maker decision at spec authoring.

**AVL reference**: No edits to `spec.md` Assumption Validation Log table required. Task produces no new evidence that would change any row status.

## Validation Summary

All validations passed per evaluator result:

- **marketing-type-check**: PASS (0 errors, 0 warnings, 0 hints across 39 files)
- **marketing-test**: PASS (50/50 tests passed; voice gate + smoke green after the one in-scope "block" reword)
- **marketing-build**: PASS (clean static build, 5 routes generated including `/article/index.html`)
- **browser road-test**: PASS
  - Home (`/`): ArticlesTeaser absent; footer hrefs correct (no article link rendered)
  - `/article`: reachable, `<meta name="robots" content="noindex">` present, full page render confirmed
  - `/how-it-works`: "Read the article" text absent, zero `/article` anchors in DOM
  - `/compare`: threaded external hrefs live (wp.org, freemium, docs placeholders)
  - `/starter-kit`: both "Download" buttons confirmed `href="#"` (intentional exemptions)

## Lessons Applied

Per generator handoff and verified in session-015.md:

1. **`handoff-runtime-read` (weight 5)** — Read live landed files at session start; discovered MechanismSpine article-link surface this way.
2. **`spec-assumption-verification` (weight 3)** — Verified prompt's assumption against live composed tree, not page source alone.
3. **`enumerate-then-reconcile-for-completeness-contracts` (weight 3)** — Pre-sweep for `https?://` and `href="#"`, built Sweep Table (24 rows), reconciled each to disposition.
4. **`test-failures-never-out-of-scope` (weight 5)** — Fixed voice-gate self-trip and maintained test line numbers in-scope.

## Next Steps

- Orchestrator commits this session with the commit message above.
- Next task is `ms-3-review` (Phase 3 review task), which depends on ms-3-1, ms-3-2, and ms-3-3 (all now passed).
- Phase 3 implementation is complete; Phase 3 review will assess the deliverables as a whole and advance `current_phase` to 4.
