# Review Fix — fr-6-review: Phase 6 (design route)

Applies the human-approved Section 2/3 changes from the Phase 6 review. Per the human-decision handoff (**APPROVE all**), scoping was already settled — the human owns scoping for this step and it was not re-asked. There are **zero Section 1 code/content findings**, so no SKILL, evidence, screenshot, pin-template, or spec.md edit was made and **no scenario/agent-browser re-run was performed** (nothing in the SKILL or evidence changed). `.frameworks/frontend/routes/design/SKILL.md` was not touched.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| Section 1 (code/content) | — | None | Review surfaced zero C/H/M/L; nothing to remediate |

## Deferred Findings

None. (No code findings existed to defer.)

## Lesson Changes Applied

None — Decision 2 was APPROVE-all with **no new lessons and no weight changes**. The one deferred optional sharpening (browser-leg evidence-shape note on `conversational-skill-validation-discipline`) was, per the human decision, handled as a **template-side change** (Template Recommendation 3 below), not a lesson-text edit. `lessons/index.yaml` was reviewed and left unchanged.

## Template Catalogue Changes Applied

Decision 3: APPROVE all three low-priority recommendations + record the template-provenance note.

### Recommendation 1 — Name the infra-driving-route portability variant (APPLIED, two files)

- **`.context/praxis/templates/evaluator/prompt-markdown-only.md`** (Phase Po guidance, after the three-strata token set): added an **"Infra-driving-route variant (narrower stratum-2 sweep)"** paragraph. It states that a conversational route which legitimately drives framework-standard, project-agnostic infra (a render surface via an `init`-added npm script such as `design:dev` serving `playground/`, a generic CLI such as `agent-browser`) **permits** those infra tokens (scrubbing them would break the route); stratum 2 then bans only the project's own tooling/environment identifiers and any baked *literal* target/page/pin-id (which must appear only as `{target}`/`{page}`/`{pin-id}` parameters); stratum 1 identity stays a hard ban. It requires a **positive Boundaries statement** in the SKILL so the exemption is self-documenting, cites fr-6-1 (`design`) as the worked example, and notes that a bare infra token *without* such a positive statement is treated as an ordinary stratum-2 hit to disposition.
- **`.context/praxis/templates/generator/session-skill.md`** (generator side, new `## Portability for Infra-Driving Routes` section inserted after Cross-Source Schema Parity): a three-point authoring rule mirroring the evaluator variant — keep identity tokens/literal ids out (parameterise), retain the framework-standard infra tokens, and state the exemption positively in Boundaries — with the `frontend/routes/design/SKILL.md` worked example and a cross-reference to the evaluator Phase Po variant.
- *Target-fidelity note:* the review named "`session-skill.md` (portability-check guidance) and the evaluator Phase Po guidance". `session-skill.md` had no pre-existing portability section (portability discipline is inherited from `generator/skill-implementation.md`), so the generator-side note was added as a new, self-contained section rather than an edit to a non-existent section — a concrete, minimal landing consistent with the recommendation's intent (give a future infra-driving route, e.g. fr-7-1 `library`, a named home so it doesn't re-derive the calibration).

### Recommendation 2 — Two agent-browser environment notes (APPLIED, MEMORY.md)

- **`/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md`** (appended two terse one-liners under the existing `## Agent-Browser Patterns` section, matching house style):
  1. `agent-browser screenshot` needs an **absolute** output path — a repo-relative path fails silently (exit 1, no file) because it resolves against the browser session's cwd, not the shell's.
  2. Confirm a backgrounded `design:dev`/vite server is stopped by **probing the port** (curl → connection refused), NOT by `pgrep -f "playground/vite.config.ts"` (which matches the probe's own command line = false positive); keep `pkill`/`rm` as separate statements so a failed kill can't abort cleanup.
- This file lives outside the git repo (`~/.claude/...`), so it does not appear in `git status`/`git diff` — expected.

### Recommendation 3 — Require the browser-leg evidence shape on the generator side (APPLIED)

- **`.context/praxis/templates/generator/general.md`** (Conversational-vs-Autonomous Validation section, new **"Browser-leg evidence shape"** bolded paragraph after simulated-user-input discipline 3): requires a behavioural validation with a browser leg to carry (1) a reproducible **determinism assertion** (`md5sum` equality across two captures of the same unchanged variant) and (2) a concrete **diff-and-fix loop** (observed defect → exact edit → re-screenshot, corroborated by a differing `md5` on the fixed capture), not merely "screenshots taken" — mirroring the evaluator's Phase Br so the generator authors what the evaluator will check. Cites fr-6-1's determinism md5 (`5b5a29d8…`) and the `variant-c`/`variant-c-fixed` hash inequality (`w-fit` CTA fix) as the worked example.
- *Target-fidelity note:* the review named "`session-skill.md` behavioural-validation section (or the lesson text — prefer the template)". `session-skill.md` has no behavioural-validation section; the actual behavioural-validation authoring discipline lives in **`general.md`'s Conversational-vs-Autonomous Validation** section — which is precisely the section fr-6-1's generator combined with `session-skill.md` for the behavioural record. Landing the note there is the concrete, non-duplicative home (adding a parallel section to `session-skill.md` would fork the discipline and risk drift). The reviewer's "prefer the template over the lesson" instruction is honoured; the lesson text was left unchanged.

### Template-provenance note (RECORDED, not a defect)

fr-6-1's evaluator was authored against `templates/evaluator/prompt-markdown-only.md` (with grafted Phase Br + Phase Pin-Parity + a narrower Phase Po + a Runtime-Re-verification-Embedding check) where project-plan line 214 named `evaluator/prompt.md`. This is recorded for the audit trail as an **improvement, not a drift**: the deliverable is a markdown SKILL with no code build, so the standard `prompt.md`'s type-check/lint/test/build machinery would be all-`not-applicable` and would bury the load-bearing behavioural / browser-evidence / pin-parity verification under vacuous mechanical rows. No file edit is required for this note; it is the audit-trail record itself.

### Composition-diagram sync

`.context/praxis/templates/composition-diagram.md` was **reviewed, no changes needed.** No template file was created, renamed, or removed, and no template's purpose or applicability changed materially — all three edits add a calibration note *within* existing templates (`session-skill.md` still suits conversational session-skill tasks; `general.md` and `prompt-markdown-only.md` still suit the same task classes). There is no new/removed selectable template for `create-next-tasks` to discover, so the catalogue is unchanged.

## Validation

N/A in the code-build sense — the changed files are praxis-framework markdown templates + one out-of-repo memory file; there is no type-check/lint/test/build surface. Verification was by re-reading the review report's Section 3 for exact targets and confirming each edit lands the recommended wording. `git diff --stat` confirms only the three intended in-repo template files changed (plus the orchestrator's own `handoffs/index.yaml`); no SKILL/evidence/spec/pin-template file was touched. No agent-browser or scenario re-run (no behaviour-bearing change was made).

## Notes for the documentation step

- No progress session was written by this step — per the orchestrator's scoping (outputs limited to this handoff + the process reflection) and the pipeline routing (review-fix → documentation), the following documentation step owns the progress-session/AVL-audit write and the commit. No `git add`/`git commit` was run.
- Files edited: `evaluator/prompt-markdown-only.md`, `generator/session-skill.md`, `generator/general.md` (all under `.context/praxis/templates/`), and `MEMORY.md` (out-of-repo). All under review-approved scope.
