# Review-Fix Result: e2e-4-review (Phase 4 Remediation)

## Verdict

**COMPLETE** — All scoped remediations from `human-decision-result-1.md` applied. Decision 1 (L1, L2) and Decision 3 (R1, R2, R3, R4) all closed. No scope creep, no out-of-scope changes.

## Findings Remediated

### Decision 1 — Code Findings (REQUEST_CHANGES, fix all)

**L1 — "run the tests" trigger phrase dropped from both sources.**

- `.frameworks/praxis/routes/run-e2e/SKILL.md` line 3 (frontmatter `description:` field, `Trigger phrases:` clause) — removed `"run the tests", `. Six remaining phrases preserved verbatim: `"run e2e", "run end-to-end tests", "kitchen-sink", "spot-check", "trigger e2e suite", "check for regressions"`.
- `.frameworks/praxis/routes.md` line 25 (run-e2e entry, `Trigger phrases:` clause) — removed `"run the tests", ` to keep parity with the SKILL.md frontmatter. Six remaining phrases now byte-identical between SKILL.md and routes.md (verified via `rg -o`, see Verifications).

**L2 — Wall-clock cost acknowledgement added to default-behaviour rationale.**

- `.frameworks/praxis/routes/run-e2e/SKILL.md` line 36 (`Rationale for this default` paragraph) — extended the rationale clause with: "...at the cost of up to ~14 minutes wall-clock (kitchen-sink runs to ten minutes total across both environments; spot-check adds up to two minutes per environment). Pass `spot-check` for the fast path when you want a quick regression read rather than the full suite." The clause names the trade-off explicitly (most-conservative default vs. wall-clock cost) and points to `spot-check` as the fast path per the human-decision directive.

### Decision 3 — Template Catalogue (ACCEPT all four)

**R1 (medium) — Cross-Source Schema Parity directive promoted into `skill-implementation.md`.**

Added a new `### Cross-Source Schema Parity Directive` section after the Predecessor Output Runtime-Read Pattern section. The section codifies the three-layered defence as proven at e2e-4-1:

1. **Layer 1 — Prompt directive** identifying the schema-overlap surface as a small table of identifiers + canonical sources, with the requirement to draft against canonical text and run a generator-side `rg -F` self-check.
2. **Layer 2 — `predecessor-briefing.md`-style static context file** quoting canonical text verbatim with line-number/filename anchors and a "live files win" override clause (briefing drift handling).
3. **Layer 3 — Acceptance Reasoning enumeration** with per-element cross-source parity claims, naming this as the layer the evaluator's Phase Q `rg -F` confirms or refutes.

The recipe is sourced from e2e-4-1's prompt section "3. Cross-Source Schema Parity discipline" and `predecessor-briefing.md`, generalised into template-level guidance so future skill-implementation tasks do not re-derive the directive structure per task. Cited the e2e-4-1 application explicitly in the new section's preamble.

**R2 (low) — "Phase Po Skip Rationale" template note added to `evaluator/prompt-markdown-only.md`.**

Added a new `### Phase Po Skip Rationale` subsection inside Phase Po (immediately after the "Pre-existing matches in untouched regions..." paragraph and before Phase C). Covers:

1. **When to skip Phase Po** — project-bound-by-design content (typically `.frameworks/<framework>/` content authored AT a project FOR that project's workflow); skip is NOT warranted for cross-project portable content.
2. **What the rationale clause must explicitly state** for reviewer auditability — five required elements: artefact name + path; why project-bound is the correct framing; what the standard grep would surface and why those are not findings; why running the phase anyway would be worse than skipping; the exemption claim against `three-layered-portability-discipline`.
3. **The alternative the human can mandate at phase review** — config-reference externalisation against `.context/praxis/config/commands.json`, with a pointer to the new "Externalise Project Identifiers via Config Lookup" forward-debt section in `generator/skill-implementation.md` (R4).

The proven shape was sourced from e2e-4-1's evaluator prompt at `.context/praxis/specs/automated-e2e-tests/tasks/e2e-4-1/evaluator/prompt.md` lines 88–96 ("## Phase Po — Skipped" section) and generalised into template guidance.

**R3 (low) — NEW catalogue note `skill-frontmatter-conventions.md` authored.**

Created `.context/praxis/templates/skill-frontmatter-conventions.md`. Codifies:

- Angle brackets `<...>` for required arguments; square brackets `[...]` for optional.
- Multi-argument acceptable when the dispatch surface naturally requires it.
- `argument-hint` is informational guidance for the human invoker, NOT a routing constraint — routing matches user phrases against `description:`.
- Per-route variation cited explicitly: `work-next` `<spec-path>`, `create-plan` `<spec-path>`, `create-next-task` `<spec-path>`, `run-e2e` `[suite] [env]`.

Also updated `.context/praxis/templates/composition-diagram.md`'s Template Reference section: added a new `### Catalogue Notes` group at the bottom, listing `skill-frontmatter-conventions.md` with a one-line summary so future praxis-route authors discover the catalogue note via the composition-diagram.

**R4 (low, forward-debt) — "Externalise Project Identifiers via Config Lookup" section added to `skill-implementation.md`.**

Added a new `### Externalise Project Identifiers via Config Lookup (Forward-Debt)` section in `generator/skill-implementation.md`, immediately after the Cross-Source Schema Parity Directive section (R1). Marked explicitly as forward-debt — invoked only when a future review mandates project-portability for a praxis route or other framework artefact. Codifies:

1. The three-step recipe: replace literal identifiers with config-references against `.context/praxis/config/commands.json`; use `{{ commands.<key> }}` reference syntax; extend the config schema if the externalisation surfaces values not yet keyed.
2. The distinction from the project-bound default path (the e2e-4-1 framing — content project-bound by design — remains acceptable; do not pre-emptively externalise).
3. Reference forward to the Phase Po Skip Rationale section (R2), which names externalisation as the alternative the human can mandate at phase review.

Both R1 and R4 live in the same template (`generator/skill-implementation.md`) but address orthogonal concerns: R1 is the active discipline applied per-task; R4 is the forward-debt path triggered by future portability mandates.

## Files Modified

| File | Decision | One-line summary |
|---|---|---|
| `.frameworks/praxis/routes/run-e2e/SKILL.md` | D1 (L1, L2) | Frontmatter `Trigger phrases:` minus `"run the tests"`; default-behaviour rationale extended with wall-clock cost clause |
| `.frameworks/praxis/routes.md` | D1 (L1) | run-e2e entry's `Trigger phrases:` clause minus `"run the tests"` to keep parity with SKILL.md frontmatter |
| `.context/praxis/templates/generator/skill-implementation.md` | D3 (R1, R4) | Added `### Cross-Source Schema Parity Directive` section (R1) and `### Externalise Project Identifiers via Config Lookup (Forward-Debt)` section (R4) after the Predecessor Output Runtime-Read Pattern |
| `.context/praxis/templates/evaluator/prompt-markdown-only.md` | D3 (R2) | Added `### Phase Po Skip Rationale` subsection inside Phase Po, codifying when to skip / required rationale elements / externalisation alternative |
| `.context/praxis/templates/skill-frontmatter-conventions.md` | D3 (R3) | NEW file — catalogue note documenting praxis-route YAML frontmatter conventions and per-route argument-hint variation |
| `.context/praxis/templates/composition-diagram.md` | D3 (R3) | Template Reference list extended with new `### Catalogue Notes` group naming `skill-frontmatter-conventions.md` |

Six files modified total; one is a new file authored.

## Sweep Table (Cross-Deliverable Coordination)

L1 required coordinated edits across two files. Both lists must remain byte-identical so the routing-protocol's `description:` field and the routes-index `Trigger phrases:` clause stay in sync.

| Site | Edit | Disposition |
|---|---|---|
| `.frameworks/praxis/routes/run-e2e/SKILL.md` line 3 | Removed `"run the tests", ` from frontmatter `description:` `Trigger phrases:` clause | applied |
| `.frameworks/praxis/routes.md` line 25 | Removed `"run the tests", ` from run-e2e entry's `Trigger phrases:` clause | applied |
| Both | Confirm byte-identical six-phrase list | verified via `rg -o` (see Verifications) |

L2 was a single-file edit in SKILL.md (no cross-file coordination required).

R1 + R4 both edit `generator/skill-implementation.md` but the sections are independent (different headings, different concerns); no coordination required beyond placing them in a sensible order (R1 first as active discipline, R4 second as forward-debt).

R3 required adding a new catalogue note AND updating `composition-diagram.md` to reference it — coordinated change applied in both sites.

## Verifications Re-Run

### L1: "run the tests" eliminated

```
$ rg -F "run the tests" .frameworks/praxis/routes/run-e2e/SKILL.md .frameworks/praxis/routes.md
(no output, exit code 1)
```

Zero hits — finding closed.

### L1: Six-phrase list byte-identical across both sources

```
$ rg -o '"run e2e", "run end-to-end tests", "kitchen-sink", "spot-check", "trigger e2e suite", "check for regressions"' .frameworks/praxis/routes/run-e2e/SKILL.md .frameworks/praxis/routes.md
.frameworks/praxis/routes.md:"run e2e", "run end-to-end tests", "kitchen-sink", "spot-check", "trigger e2e suite", "check for regressions"
.frameworks/praxis/routes/run-e2e/SKILL.md:"run e2e", "run end-to-end tests", "kitchen-sink", "spot-check", "trigger e2e suite", "check for regressions"
```

Both lists hit verbatim, byte-identical.

### L2: Wall-clock cost clause present in rationale paragraph

```
$ rg -n "Rationale for this default|14 minutes|spot-check for the fast" .frameworks/praxis/routes/run-e2e/SKILL.md
36:**Rationale for this default**: omitting arguments signals "full regression check", which is the most conservative and most useful default when invoking from a task boundary or phase review context — at the cost of up to ~14 minutes wall-clock (kitchen-sink runs to ten minutes total across both environments; spot-check adds up to two minutes per environment). Pass `spot-check` for the fast path when you want a quick regression read rather than the full suite.
```

Clause landed at line 36 (was line 36 before edit per the review report's L2 location).

### Cross-source schema parity sanity check (defence-in-depth)

The L1/L2 edits did not touch identifier text. Confirmed all ten `cross-source-schema-parity` identifiers still present in SKILL.md verbatim:

| Identifier | Hit count in SKILL.md |
|---|---|
| `setup-free` | 2 |
| `setup-premium` | 2 |
| `kitchen-sink-free` | 7 |
| `kitchen-sink-premium` | 7 |
| `spot-check-free` | 7 |
| `spot-check-premium` | 6 |
| `WCE_E2E_FIXTURES` | 2 |
| `WCE_E2E_FIXTURES_PATH` | 2 |
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | 1 |
| `site/web/app/mu-plugins/wce-e2e-fixtures.php` | 3 |

All ten present (counts include cross-source pin-sentence references; these counts may differ from the review report's at-review counts because the L2 edit added one occurrence of `spot-check` in the rationale paragraph, but the project-name identifiers were untouched).

### Predecessor-artefact existence checks

```
$ ls .frameworks/praxis/routes/run-e2e/SKILL.md
.frameworks/praxis/routes/run-e2e/SKILL.md  (exists)

$ ls .context/praxis/templates/skill-frontmatter-conventions.md
.context/praxis/templates/skill-frontmatter-conventions.md  (exists)
```

Both files present. The routes.md link target (`.frameworks/praxis/routes/run-e2e/SKILL.md`) still resolves; no dangling-link risk introduced by the L1 edit.

## Out-of-Scope Observations

None. The remediations stayed within the human-decision scope. No issues surfaced during the edits that suggest cascaded fixes outside Decision 1 / Decision 3.

The L2 edit added one occurrence of `spot-check` in prose context (the wall-clock-cost clause references `spot-check` as the fast path). This does not affect any cross-source schema parity claim — `spot-check` (without the `-free`/`-premium` suffix) is the suite name from the dispatch contract, not a Playwright project name; the SKILL.md already uses `spot-check` in this prose sense in multiple places (suite-selector table, default-behaviour paragraph, interaction matrix). No new identifier is introduced.

## Lessons Updated

None. Decision 2 explicitly approved no lesson changes (`cross-source-schema-parity` remains weight 5; `acceptance-criteria` remains weight 4; no merges, deprecations, or new lessons). The R1 / R2 changes are *template-level* promotions of patterns the lessons already capture — they do not modify the lessons themselves.

## Templates Updated

Four template-catalogue changes applied:

- `generator/skill-implementation.md` — added Cross-Source Schema Parity Directive section (R1) and Externalise Project Identifiers via Config Lookup forward-debt section (R4).
- `evaluator/prompt-markdown-only.md` — added Phase Po Skip Rationale subsection inside Phase Po (R2).
- `skill-frontmatter-conventions.md` — NEW catalogue note authored (R3).
- `composition-diagram.md` — Template Reference list extended with a new Catalogue Notes group naming the new conventions note (R3 visibility update).

All four template changes follow the human-decision directive verbatim. None introduces new abstractions or scope creep beyond what the recommendation specified.
