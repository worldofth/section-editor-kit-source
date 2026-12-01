# Human Decision — Phase 6 Review

This step pauses the pipeline for human review. The orchestrator presents the Phase 6 review report's findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The review report is at `.context/praxis/specs/wordpress-integrations/reviews/phase-6-review.md`.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from `phase-6-review.md` Section 1 Critical, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

Phase 6's expected attention areas (likely to surface as findings):

- **Trust-model disposition** (Appendix F): wpi-6-4 removed wp_kses_post from wce_text. Is the trust model defensible as-is, or does it warrant a more prominent surface (Setting, per-field flag, stricter default + opt-out)?
- **Cross-plugin dependency direction** (Appendix B): wpi-6-3 has free→premium dependency direction. Acceptable as-is or refactor toward a registry pattern?
- **Cross-phase remediation completeness** (Appendix A): wpi-6-4 fixed wpi-3-1's bug. All artefacts updated (helpers.php, HelpersTest.php, spec.md A7, browser evidence)?
- **A6 verdict** (Appendix E): freeform attribute editor sufficient v1 OR refinement needed?

### Options

**APPROVE** — No code issues need fixing. Continues past review-fix to documentation.

Use when:
- No critical or high-severity findings exist.
- All findings are minor and acceptable to defer.
- The overall quality meets your standards.

**REQUEST_CHANGES** — Issues need fixing. Continues to the review-fix step.

Use when:
- High-severity findings exist that should be addressed now.
- Pattern inconsistencies need correction before they propagate to the full-spec review.
- The review identified issues that would compound in later phases (full-spec, premium-release).

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip lows as "cosmetic" unless explicitly scoping.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked `status: failed` in the task index. Human intervention required before the pipeline can continue.

Use when:
- Critical security vulnerabilities were found (e.g., the trust-model decision proves untenable on review and needs in-task remediation).
- Architectural problems undermine the spec's goals (e.g., the 5-touchpoint integration has a fundamental break the review-fix scope can't address).
- The CF7 functional submission evidence is missing or contradicted by the dist-side bundle output.

### Response Format (Decision 1)

Reply with one of:

- `APPROVE` — optionally with brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, M2; skip M3")
- `BLOCK` — with brief explanation

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments, summary rewrites, deprecations, merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation from Section 2 Suggested Actions, or "None"]

Phase 6's anticipated lesson candidates:

- New lesson around "cross-phase remediation framing" if wpi-6-4's pattern (correcting a prior phase's latent bug in-scope vs spinning a separate spec) proves reusable.
- Weight adjustment on `acceptance-criteria` (weight 4) — Phase 6 exercised it twice (wpi-6-4 + wpi-6-7); if both applications were unambiguously load-bearing, consider increasing to 5.
- Weight adjustment on `barrel-files` (weight 3) — wpi-6-6 applied cleanly without friction; consider whether the weight is calibrated correctly.
- Potential new lesson around "5-touchpoint discipline for new field types" if wpi-6-6's experience suggests the touchpoint list should be codified as a lesson rather than a template-embedded checklist.

For each recommendation, respond:

- **Approve** — apply as written
- **Modify** — apply with modifications (specify)
- **Skip** — do not apply

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change weight from 5 to 4
L3: Skip
```

If no recommendations: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns, modifications, deprecations.

**Present recommendations from the review report here:**

- [list each from Section 3 Specific Recommendations, or "None"]

Phase 6's anticipated catalogue candidates:

- Codify the cross-phase remediation framing as a documented template pattern (under `documentation/` or `generator/`).
- Codify the cross-plugin field-type discovery infrastructure pattern as a new `generator/cross-plugin-loader-extension.md` if the architecture proves a reusable shape.
- Update `react-component.md`'s new-field-type 5-touchpoint discipline to include COMPOUND_FIELD_TYPES as a sixth touchpoint (the current 5 don't explicitly call it out; wpi-6-6 had to embed it as a "bonus touchpoint" in the prompt).

For each recommendation, respond:

- **Approve** — apply to catalogue as written
- **Modify** — apply with modifications (specify)
- **Skip** — do not apply

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope to React-component tasks only
T3: Skip
```

If no recommendations: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three, the orchestrator routes:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step.
