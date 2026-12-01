# Human Decision: e2e-5-review (Phase 5)

Decision recorded: 2026-05-08T12:42:00Z

## Decision 1: Code Findings

**REQUEST_CHANGES** — fix all six code findings:
- M1 (recent_actions semantics drift between TS implementation and SKILL.md prose)
- M2 (e2e-5-1's `unzip -p` substitution for `adm-zip` not recorded in deviations array)
- M3 (pre-existing trace-output-directory drift inherited from e2e-3-3 / e2e-4-1)
- L1, L2, L3 (low-severity findings — fix all)

Routing: review-fix runs with scope = {M1, M2, M3, L1, L2, L3}.

## Decision 2: Lessons

**ACCEPT** all lesson recommendations from review-result-1.md Section 2:
- Promote `handoff-runtime-read` from weight 3 → 4
- Add new lesson candidates: `subprocess-injection-via-args-array`, `committed-binary-fixture-redaction-discipline`
- Sharpen `cross-source-schema-parity` summary with N-source framing

## Decision 3: Templates

**ACCEPT** all template recommendations from review-result-1.md Section 3:
- New: `generator/node-subprocess-wrapper.md`
- New: `generator/praxis-route-update.md`
- Evaluator template: bundle subprocess-injection rg checks into single Bash with `;` chaining; document HAR `"cookies":[]` disambiguation

## Routing

review-fix → documentation. No BLOCK.
