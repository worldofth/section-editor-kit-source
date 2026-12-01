# Human-Decision Result — fr-review-full (Full-spec review)

**Spec**: frontend-framework
**Step**: human-decision (Phase 999 closure gate — terminal)
**Review report**: `.context/praxis/specs/frontend-framework/reviews/full-spec-review.md`
**Review handoff**: `handoffs/review-result-1.md`
**Decided**: 2026-08-06T15:48:44Z

The human walked all three decision gates in the main conversation thread. Recorded verdicts below.
Review-fix must honour this scoping verbatim and NOT re-ask.

## Decision 1 — Code Findings: REQUEST_CHANGES ("fix all")

**Verdict: REQUEST_CHANGES — fix all findings.**

The review surfaced zero Critical, zero High, zero Medium findings and three Low portability-polish
findings. The human elected to fix all three rather than accept them as approved framing. Scope for
review-fix (all three, every severity present = all Low):

- **L1** (Appendix D) — `.frameworks/frontend/routes.md` `## Status` section is stale: it states the
  five route SKILL directories do not exist and "every link below dangles until its owning phase
  lands." At closure all five exist. Fix: update the Status section to reflect the shipped reality
  (all five routes present, links live).
- **L2** (Appendix D) — Portable route prose and the `.frameworks/README.md` registry entry name the
  authoring project's downstream stack concretely ("Blade templates, SEK YAML config", "real
  Blade/SEK theme") where the durable `pin-rationale.md` template already genericised it to "the
  project's production templating language." Fix: genericise the downstream-stack naming in the
  portable route prose + README registry entry to stack-agnostic phrasing, matching the
  already-genericised `pin-rationale.md` (honour `three-layered-portability-discipline`'s
  downstream-production-stack-names clause). Do NOT touch `pin-rationale.md` (already correct); do NOT
  scrub the permitted infra tokens (`playground` / `design:dev` / `agent-browser`).
- **L3** (Appendix D) — Portable route prose cross-references sibling routes by this spec's phase
  numbers ("design (Phase 6)", "library (Phase 7)"), meaningless in a copied project. Fix: replace the
  phase-number cross-references with route-name references in the portable prose.

All three are prose/portability scrubs in the portable `.frameworks/frontend/` tree (+ the README
registry entry). No pin-schema drift, no gate-polarity break, no diagram inaccuracy, no missing phase
review — Appendices A/B/C were all PASS, so none of those fix surfaces apply.

### Diagram-flip authorisation: GRANTED

The review confirmed `.context/praxis/diagrams/architecture/frontend-framework-flow.md` accurately
depicts the shipped flow at every edge (including the fr-7-1 brownfield redirect LIB→DES, commit
`43d6ba8a`). This REQUEST_CHANGES is scoped to portability polish only — there is NO diagram finding.
The diagram flip to `implemented` remains authorised; the documentation step performs it after
review-fix (review-fix does not flip it).

## Decision 2 — Lessons: APPROVE (no changes)

**Verdict: Approve as-is — no lesson-index changes.**

The review recommended no new lessons and no weight changes. All prescribed lessons were applied and
confirmed. `inline-embedded-infra-copy-drifts-without-a-seed-directory` stays weight 2;
`cross-source-schema-parity` stays weight 5. Nothing for review-fix to apply to `lessons/index.yaml`.

## Decision 3 — Template Catalogue: APPROVE (all three recommendations)

**Verdict: Approve all three — review-fix applies them inline.**

- **Rec 1** (medium, single-template) — `.context/praxis/templates/generator/session-skill.md`: add a
  note that re-deriving the four-element contract into task-appropriate elements for a
  non-question-corpus route is the *expected* resolution (not a countable deviation); the discipline
  to preserve is "four independently spot-checkable elements," not the generic element names.
- **Rec 2** (medium, single-template) — `.context/praxis/templates/generator/session-skill.md`: add a
  behavioural-validation-evidence section (or an explicit pointer to `general.md`'s
  "Conversational-vs-Autonomous Validation" section), which three conversational-validation tasks
  hand-grafted from `general.md`.
- **Rec 3** (low, cross-template documentation hygiene) — apply the four sub-items:
  (a) `review/phase-review.md`: require each Section-3 recommendation to cite a concrete `file.md` +
  `## Heading`;
  (b) `generator/general.md` (+ documentation-step template): note a `cat`/`sed`/`grep` view does not
  satisfy the Edit/Write read-before-write precondition;
  (c) agent-browser MEMORY notes: record the absolute-screenshot-path requirement and the
  kill-then-port-probe teardown discipline;
  (d) `.context/praxis/templates/documentation/deviation.md`: change the AVL grep example from the
  `^## `-anchored pattern to a plain substring (survives the project's level-3
  `### Assumption Validation Log` heading).

If any template file is added / renamed / removed, sync `.context/praxis/templates/composition-diagram.md`
(none of the above adds/renames/removes a file — all are in-place edits — so no composition-diagram sync
is expected).

## Routing

Decision 1 = REQUEST_CHANGES → **review-fix runs**, honouring the L1/L2/L3 scope verbatim, and applies
the Decision 3 template edits inline (Decision 2 is a no-op). After review-fix, the documentation step
runs (flips the diagram to `implemented`, writes the progress note, updates task status). Next task
after this one closes: `fr-final`.
