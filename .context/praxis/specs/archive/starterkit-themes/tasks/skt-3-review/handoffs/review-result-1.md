# Review Result — skt-3-review (Phase 3: Theme-agnostic live preview)

**Recommendation: REQUEST_CHANGES**

Full report: `.context/praxis/specs/starterkit-themes/reviews/phase-3-review.md`

## Verdict rationale

Phase 3 is high-quality, disciplined branch surgery on the render/preview subsystem. Both PHPUnit suites pass (free 513 / premium 257, reviewer-re-run), the Sage paths are byte-identical (the phase's top risk — directly verified against pre-phase commit `0a3ed1c4`), the classic branches are observationally equivalent to their consumers at every parity point, the injectors are byte-identical (89/0 diff), the five-part traversal gate is complete, and live conformance is honestly deferred to Phase 6. No Critical or High findings; the production code is correct as written.

REQUEST_CHANGES (not APPROVE) because both findings are cheap test/documentation-only fixes on the phase's designated security surface and assumption record, and this is a spec-designated review trigger ("load-bearing plugin surgery") where traversal-hardening test completeness is the weighted security boundary. Neither finding touches production logic; both fit a single review-fix pass with no Sage-path re-verification needed. No task marked `failed` (no BLOCK-level issue).

## Finding counts by severity

| Severity | Count |
|----------|-------|
| Critical | 0 |
| High | 0 |
| Medium | 1 |
| Low | 1 |

## Findings (route to review-fix)

- **M1 (Medium, test-coverage / security-boundary)** — `resolveTemplateFile`'s realpath-under-theme-base *escape* vector has no dedicated rejection test. The `..` traversal test is caught at step 2 (`containsDangerousToken`) and never reaches the step-3 `str_starts_with($resolvedCandidate, $resolvedBase . DIRECTORY_SEPARATOR)` boundary — so the `/theme-evil`-cannot-pass-`/theme` refinement (the spec's load-bearing hardening line) is dead-untested; a refactor dropping `. DIRECTORY_SEPARATOR` would keep the suite green. The check itself is present and correct and the exploit path is narrow (requires an in-theme symlink; `..` already blocked earlier) — hence Medium, not the prompt's default-High for a missing rejection test. Compounding: **session-010's AVL audit over-claims this test exists** ("tested both for containment and escape rejection (sibling traversal)") — code evidence contradicts it. Fix: add `test_resolveTemplateFile_rejects_symlink_escaping_theme_base` (symlink under `blocks/` targeting a `.php` outside the registered base → assert `null`); correct the session-010 wording.
- **L1 (Low, spec bookkeeping)** — spec.md AVL rows A1/A2 remain `Pending` with empty `Validation Method`/`Outcome` cells despite this phase landing + unit-testing both primitives. Leaving status `Pending` is correct (live closure is a genuine Phase-6 deferral), but the empty cells under-record the Phase-3 partial advancement that session-010 captured narratively. Fix (spec-only): annotate the A1/A2 cells with the partial advancement, keep `Current Status: Pending`. This is under-recording, not over-claiming — hence Low.

## Coordination-note dispositions

- **skt-3-1 → skt-3-2/skt-3-3 primitive-contract note (session-010):** CLOSED (resolved-in-phase). Both consumers added the seams delegating to `SectionRenderer::renderMode()`; skt-3-2 also consumed `resolveTemplateFile()`. Token flipped to `(closed: phase-3-review)` in `progress/session-010.md`.
- **skt-3-3 → skt-6-1 classic `page.php` obligations note (session-012):** RE-CARRIED, stays `(open)` — target task skt-6-1 (Phase 6) has not run. Not a finding; correct deferral.

## Focus-area verdicts (all PASS except where noted)

1. Filter-selected render mode, not `view()`-sniffing — **PASS** (one docblock hit only; both seams route through `SectionRenderer::renderMode()`).
2. Complete five-part traversal hardening — **PASS on code**, one uncovered rejection test (**M1**).
3. Classic↔Sage byte-parity (`cross-source-schema-parity`) — **PASS** (see Preview Seam Parity table, Appendix A — all cells PASS).
4. Blast-radius coverage (REST `/render-content`, popup caller) — **PASS**.
5. No Sage-path regression — **PASS** (byte-identical, directly verified).
6. Both PHPUnit suites run on default `make test` — **PASS** (513 free + 257 premium; nothing gated).
7. Live conformance correctly deferred, not over-claimed — **PASS**.

## Lesson alignment

- skt-3-2 & skt-3-3: `cross-source-schema-parity` (w5) and `premium-suite-default-test` (w2) — both prescribed, self-reported, and confirmed by code. No discrepancies. No weight changes recommended.
- skt-3-1: `lessons: []` — noted, no alignment finding invented.
- No new lessons recommended.

## Template-catalogue recommendations (2)

- **Rec 1 (medium)** — pin the namespaced Sage-mode oracle assertion shape (try/catch + two `assertStringContainsString` on `undefined function` / `view()`, NOT a single regex) in the classic/Sage seam-pair generator adaptation. Evidence: skt-3-2 iteration-2 failure + skt-3-3 near-miss, same root cause.
- **Rec 2 (low)** — in `evaluator/php-evaluator.md`, note that an executable-anti-pattern zero-match grep may legitimately hit an intentional docblock; scope it to exclude comments. Evidence: skt-3-1 evaluator friction + reviewer re-hit.

## Next action

Human-decision gate: present M1 + L1 and this REQUEST_CHANGES verdict. On approval, run review-fix (PHP test add + spec.md AVL edit + session-010 wording correction — no production code change, no Sage-path re-verification). Phase is APPROVE-ready once both land.
