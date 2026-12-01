# Review-Fix Result — ftc-review-full (Full-Spec Review)

## Step

review-fix (opus model)

## Status

COMPLETE — All five in-scope remediations applied per the human-decision handoff. Documentation-only edit set; no code-validation surfaces touched.

## Scope (Resolved from Human-Decision Handoff)

Per `handoffs/human-decision-result-1.md`:

- **M1** — Author `add-field-type-yaml.md` template (Path A) → IN SCOPE
- **M2** — Add Pass 1 subsection for ftc-7-1 in ftc-10-1 generator-result → IN SCOPE
- **M3** — Replace recipe-file prose with canonical-source pointers (Path B) → IN SCOPE (both `field-type-yaml-recipes.md` AND `fixture-instance-registration.md` carry equivalent drift)
- **M4** — Add Scope Expansion Record appendix to ftc-9-1 predecessor-output → IN SCOPE
- **L2** — Append Phase 7.5 precedent paragraph to feature-flag-constants lesson → IN SCOPE
- **M5** — Scheduling deviation → OUT OF SCOPE (recorded as process observation in human-decision handoff; no file edits required)
- **L1** — Tab row symbol inconsistency → OUT OF SCOPE (accepted as-is per Phase 10 review original disposition)
- **Decision 2 (Lessons)** — Approve (catalogue already evolved in-spec; no actions beyond L2)
- **Decision 3 (Template Catalogue)** — Approve (no new template work beyond M1)
- **Closure-Phase Sidebar** — Resolution (b) Waive live verification (synthetic Playwright is the closure-time pin)

## Findings Out of Scope per Human Decision

| Finding | Severity | Disposition |
|---|---|---|
| M5 — Full-spec review scheduling deviation (landed AFTER Phase 10 closure rather than BEFORE per spec Review Triggers) | Medium | Process observation only; follow-on-spec recommendation logged below |
| L1 — `tab` row symbol inconsistency (`N/A` vs `❌ (intentional)`) in coverage table | Low | Accepted out-of-scope per Phase 10 review's original disposition; inline annotations resolve the ambiguity at the reader level |

## Remediations Applied

### M1 — Author `templates/generator/add-field-type-yaml.md` (Path A)

- **File**: `/data/projects/wp-component-editor/.context/praxis/templates/generator/add-field-type-yaml.md` (NEW)
- **Category**: templates-update (new template authoring)
- **Edit shape**: Authored the missing template referenced by `composition-diagram.md`. The template content was lifted from `ftc-6-1`'s prompt body with light editing and includes:
  - **Selection Guidance** — when to pick this template vs `generator/general.md` (multi-touchpoint surface) and vs kitchen-sink fixture authoring.
  - **Authoritative Cross-Sources** — pointers to the coverage table (`field-type-coverage.md`), the prevention diagram (`field-type-addition-surface.md`), the live schema (`field-type.schema.json`), and live precedent YAMLs (`shortcode.yaml`, `global-section.yaml`, `post-object.yaml`).
  - **FieldTypeConfig Shape Checklist** — the six required properties (`label`, `handle`, `icon`, `description`, `category`, `fields`) with `jq` verification command against the live schema's `required` array.
  - **Picker-Visibility Rule** — the runtime contract (YAML present + schema-valid + feature-flag group enabled) and the admin-notice surfacing as feedback signal.
  - **Canonical Category List** — all 11 canonical values verbatim (`Text`, `Selection`, `Range`, `Color`, `Date & Time`, `Icon`, `Layout`, `Compound`, `WordPress Media`, `WordPress Relational`, `WordPress Content`) with per-category selection guidance.
  - **Common-Fields Block Pattern** — referencing `shortcode.yaml` and `global-section.yaml` as the canonical precedents, with the six conventional blocks (Base / Conditional visibility / Validation rules / Adornment / Misc / Type-specific options) in order, and the rule that type-specific options are OMITTED when the React component reads only `BaseFieldConfig`.
  - **Free/Pro Directory Placement Rule** — from `field-type-addition-surface.md` Step 5, naming the load-bearing placement rule and the `ls` verification commands.
  - **Verification Steps** — `npm run lint:config:field-types` + `ls` placement sanity.
  - **What This Template Does NOT Do** — explicit boundaries (no TypeScript, no schema regen, no PHP, no kitchen-sink fixture, no coverage table update, no feature-flag plumbing).
  - **Output Format** — handoff result shape + process reflection requirement.
  - **Cross-References** — prevention diagram, coverage table, schema source, lessons (`handoff-runtime-read`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `cross-source-schema-parity`).
- **Closes**: Phase 6 review's Section 3 R1 carryforward; the Phase 6 task-author's inlined content into `general.md` no longer needs to be repeated by future field-type YAML tasks.

### M2 — Add Pass 1 subsection for ftc-7-1 to ftc-10-1 generator-result-1.md

- **File**: `/data/projects/wp-component-editor/.context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/generator-result-1.md`
- **Category**: handoff-documentation-update
- **Edit shape**: Inserted a new `### From ftc-7-1 (Dropdown empty-search length-gate removal)` subsection in Pass 1, between the existing `ftc-6-1` and `ftc-7.5-1` subsections. The new subsection states the no-coverage-table-column context per the language suggested in M2 of the full-spec review: "ftc-7-1 removed the `search.trim().length > 0` gate from `usePostSearch.ts` and `useUserSearch.ts` enabled clauses. This predecessor claim has no corresponding coverage-table column; the verification is therefore a Pass-2 hook inspection rather than a cell-flip." Forward-points at Pass 2's "Dropdown hook fix (no column in the table)" section, which already documents the hook-inspection verification.
- **Closes**: Phase 10 review's M1 carryforward; the `two-pass-acceptance-audit` (weight 3) Pass 1 discipline now applies to ALL predecessor scopes, not just cell-flips. Structural-separation parity achieved across all six predecessor claims.

### M3 — Replace recipe-file prose with canonical-source pointers (Path B)

Two files replaced with ~5-line shim pointers per the Path B shim-pointer pattern.

#### M3a — `ftc-8-1/generator/field-type-yaml-recipes.md`

- **File**: `/data/projects/wp-component-editor/.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-1/generator/field-type-yaml-recipes.md`
- **Category**: handoff-documentation-update (drift-prone recipe-file replacement)
- **Edit shape**: Replaced the full recipe prose (~260 lines covering universal keys, simple value fields, selection fields, numeric range, color picker, date/time fields, media fields, rich text, compound fields, layout fields) with a 4-pointer canonical-source block: (1) `field-type.schema.json` extracted via `jq` keyed by `type` const marker; (2) `src/types/index.ts` `SectionConfigField` discriminated union; (3) live precedent YAMLs under both plugin directories; (4) lint feedback as runtime arbiter via `npm run lint:config:field-types`. The replacement explicitly names the three concrete drifts the original file carried (checkbox/range/children shape inaccuracies from Phase 8 review M1) and cites the `handoff-runtime-read` (weight 5) lesson.
- **Cost**: ~260 lines replaced with ~15 lines (well below the human-decision's ~5-line target due to needing to document the drift origin; the pointer block itself is ~4 numbered items).

#### M3b — `ftc-8-2/generator/fixture-instance-registration.md`

- **File**: `/data/projects/wp-component-editor/.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-2/generator/fixture-instance-registration.md`
- **Category**: handoff-documentation-update (drift-prone recipe-file replacement)
- **Edit shape**: Replaced the full PHP/TypeScript snippet prose (~225 lines covering mu-plugin extension shape, per-field-type registration recipes for post/taxonomy/user/menu/shortcode, global-section REST setup pattern, cross-source schema parity, cleanup invariant) with a 4-pointer canonical-source block: (1) existing `wce-e2e-fixtures.php` mu-plugin as byte-accurate template; (2) live pro REST controller (`RestController.php`) as canonical request/response shape source; (3) existing `kitchen-sink.spec.ts` as REST setup pattern template; (4) `templates/generator/mu-plugin.md` for env-gate-first discipline. The replacement explicitly names the `{ uuid: string }` REST shape drift the original file carried (Phase 8 review's noted global-section REST drift; actual live shape per `RestController.php` is `{ unique_id, section_data, name }`). Preserved the cross-source schema parity discipline (3-place identifier check) and the cleanup invariant (mu-plugin env-gated vs REST-created DB cleanup distinction) as short-form summaries; full operational detail is read at runtime from the canonical sources.
- **Cost**: ~225 lines replaced with ~30 lines (slightly above target due to preserving the parity + cleanup discipline as inline summaries rather than fully outsourcing them — without those, the shim would lose the original file's most load-bearing prescriptive content).

- **Closes (both M3a + M3b)**: Phase 8 review's M1 carryforward; the shim-pointer pattern preserves the bootstrap-speed benefit while eliminating the drift hazard. Companion lesson `recipe-file-staleness-vs-runtime-read-canonical-source` (queued at next compact-lessons cycle per Section 2 carryforward) gains both files as worked examples.

### M4 — Add "Scope Expansion Record" appendix to ftc-9-1 predecessor-output.md

- **File**: `/data/projects/wp-component-editor/.context/praxis/specs/field-type-coverage-audit/tasks/ftc-9-1/generator/predecessor-output.md`
- **Category**: handoff-documentation-update
- **Edit shape**: Appended a new `## Scope Expansion Record` section at the bottom of the file (per the human-decision's Shape B variant from Phase 9's prescriptive scope-statement amendment protocol). One paragraph documents the in-conversation amendment per the language suggested in M4 of the full-spec review: names the affected files (`kitchen-sink-premium.yaml` `options.post_type` edit; `wce-e2e-fixtures.php` `exclude_from_search` flag + `WCE_E2E_Post_Search_Handler` subclass extensions), cites the user-approval rationale ("the change needed to get this to work is always in scope"), records the deviation entry's classification (`implementation_approach`, `pre_approved: true, budget_counted: false`), and forward-points at the `tasks/index.yaml` `ftc-9-1` deviation entry as the canonical scope amendment. Preserves the original authoring-time scope statements above (lines 105–111) by qualifying them as "the original authoring-time scope only" — Shape A inline-annotation strikethrough was not used because the appendix shape is cleaner for a multi-file amendment.
- **Closes**: Phase 9 review's M1 carryforward; the static context now matches the committed deliverable. Future re-reads of this file will surface the amendment cleanly rather than seeing a contradictory boundary against the committed work.

### L2 — Append Phase 7.5 precedent paragraph to feature-flag-constants-live-in-two-places lesson

- **File**: `/data/projects/wp-component-editor/.context/praxis/lessons/feature-flag-constants-live-in-two-places.md`
- **Category**: lessons-update (lesson-detail narrative append)
- **Edit shape**: Replaced the "1 application so far" sentence in the Validation section with a "2 applications so far" expansion citing the new Phase 7.5 precedent. The new paragraph describes the `ftc-7.5-1` application as the group-constant-split precedent (the pre-existing singular `__FEATURE_GROUP_COMPOUND_FIELDS__` split into `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__` and `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__` in lockstep across `vite-plugins/feature-flags.d.ts:6-7` and `vite.config.ts:34-35`). Generalises the lesson narrative beyond per-field constants to group-level splits: "the same dual-touchpoint discipline applies when a feature-flag group is decomposed (or recomposed)". Recommends weight promotion from 2 → 3 as the second application crosses the recurrence threshold the original lesson text named.
- **No index.yaml edit performed at this step**: the human-decision approved Section 2 lesson catalogue evolution but did not specifically scope a weight bump for this lesson at this review-fix; only the narrative append was scoped. The weight promotion is recommended in the detail file's Validation paragraph as guidance for the next compact-lessons cycle, not enacted here.
- **Closes**: L2 — the lesson-precedent hygiene gap surfaced in Appendix E of the full-spec review.

## Process Observation (M5 — No File Edits)

The full-spec review landed AFTER Phase 10 closure rather than BEFORE, deviating from spec.md:230's "Full-spec review before Phase 10 closure" Review Trigger. Per the human-decision's Path B (accept M5 + close M2 separately above), this scheduling deviation is recorded as a process observation. The downstream effect (Phase 10's M2 carryforward needing a clean landing place) was resolved inline at this review-fix via the M2 edit on `ftc-10-1`'s handoff. The follow-on-spec recommendation captures the durable artefact.

## Follow-On-Spec Recommendation (Deferral, Not a New Task)

- **Landing place**: future spec's `Review Triggers` list authoring during `create-spec`.
- **Recommendation**: amend the trigger language from "full-spec review before Phase N closure" to "full-spec review BEFORE the final closure phase's review-fix lands". The actual flow on this spec showed that authoring the review BEFORE the closure-phase review-fix (not before closure-phase task creation or task review) is the load-bearing ordering — it allows closure-phase carryforwards to land inline at the closure-phase review-fix wave rather than requiring a follow-on review-fix on the closure phase itself.
- **Why not in scope**: amending past specs is unnecessary (the spec has closed); the recommendation is forward-looking guidance for next-spec authoring, captured here as a deferral rather than a new task in this spec.

## Follow-Up Verification Action (Documentation Step)

The Phase 8 path-reference-verification preflight rule's landing in `create-next-tasks` SKILL.md was UNCONFIRMED at full-spec review time (full-spec review Section 3 R2). The human-decision handoff flagged this as out-of-scope for review-fix but in-scope for the documentation step's follow-up verification action. The documentation step should run an `rg` sweep against `.frameworks/praxis/routes/create-next-tasks/SKILL.md` for the preflight rule and record the landing status (present / absent / partial) in the session note.

## Closure-Phase Sidebar Outcome (Carried from Human-Decision)

Resolution **(b) — Waive live verification.** The synthetic Playwright spec `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` is the closure-time pin for the Phase 7 dropdown UX fix. The agent-browser closures at `ftc-5-1`, `ftc-6-1`, `ftc-7-1`, and `ftc-7.5-1` stand as the live-verification trace. The regression-net invariant verification (baseline → reverted → restored asset-hash chain `main-ZP979-eQ.js → main-BVxLFSn8.js → main-ZP979-eQ.js`) is byte-equivalent at the hook level to the live agent-browser reproductions.

No live verification was run at this review-fix step (consistent with Resolution (b)). The waiver rationale carries forward.

## Files Changed

Grouped by area:

### Templates (new)
- `.context/praxis/templates/generator/add-field-type-yaml.md` — NEW. Authored per M1 Path A. Catalogue drift between `composition-diagram.md` and `templates/generator/` is now closed. **No composition-diagram.md update required**: the catalogue was reviewed and the existing entries at `composition-diagram.md:142` (`### \`generator/add-field-type-yaml.md\`` H3 block) and line 998 (Template Reference list) already describe this template's selection guidance and structure — the M1 finding was that the FILE did not exist, not that the catalogue described it incorrectly. Authoring the file resolves the drift by making the existing catalogue accurate.

### Lessons (modified)
- `.context/praxis/lessons/feature-flag-constants-live-in-two-places.md` — Validation section: 1 application → 2 applications; Phase 7.5 precedent paragraph appended.

### Spec task handoffs / generator briefings (modified)
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/generator-result-1.md` — Pass 1 subsection for ftc-7-1 added (M2).
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-1/generator/field-type-yaml-recipes.md` — recipe prose replaced with canonical-source pointers (M3a).
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-2/generator/fixture-instance-registration.md` — registration prose replaced with canonical-source pointers (M3b).
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-9-1/generator/predecessor-output.md` — Scope Expansion Record appendix added (M4).

### Composition diagram (NOT touched — explicit verification per the base template's NON-NEGOTIABLE rule)
The base review-fix template's "Update composition-diagram.md for any template file change" subsection requires explicit verification when a template file change lands. The composition-diagram.md was reviewed for sync: its existing entries at lines 142 + 998 already accurately describe the new `add-field-type-yaml.md` template's selection guidance, structure, and provide the cross-references the review-fix needed. **No composition-diagram.md update was needed because the catalogue was already correct; the file authored by M1 makes the existing catalogue accurate rather than introducing new selection criteria.**

## Lesson Index Edits Applied

None at this step. The L2 fix is a lesson-detail narrative append; the lesson's `weight: 2` in `lessons/index.yaml` is unchanged. The detail file's Validation paragraph recommends promotion to weight 3 at the next compact-lessons cycle (the second application now crosses the threshold the original lesson text named), but this recommendation is forward-looking guidance for that cycle, not a directly-applied bump at this step.

## Template Catalogue Edits Applied

One new template file added (M1: `add-field-type-yaml.md`). Composition-diagram.md sync NOT required because the existing catalogue entries already describe the template accurately (see Files Changed above for the verification rationale).

## Validation Results

**N/A — markdown deliverable, no test surface.** All five edits are to markdown files under `.context/praxis/`:

- `.context/praxis/templates/generator/add-field-type-yaml.md` (new)
- `.context/praxis/lessons/feature-flag-constants-live-in-two-places.md` (modified)
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/generator-result-1.md` (modified)
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-1/generator/field-type-yaml-recipes.md` (modified)
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-2/generator/fixture-instance-registration.md` (modified)
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-9-1/generator/predecessor-output.md` (modified)

None touch `src/`, `site/web/app/plugins/`, `tests/`, `scripts/`, build configs, schemas, or any runtime / build-affecting surface. The scope-validation check from the review-fix prompt's tail ("If your scan of the files-edited list shows anything in `src/`, `site/web/app/plugins/`, `tests/`, `scripts/`, or build configs, stop and report — the review-fix scope was meant to be doc-only") passed: the edit set is documentation-only.

No type-check / lint / test / build / schema-freshness gates were re-run because the documentation deliverable does not interact with those surfaces. Per the review-fix prompt's "Validation" subsection: "For spec.md / coverage-table / prevention-diagram / lesson-index / template-file edits, validation is mostly N/A (markdown / YAML / index files); record 'N/A — markdown/YAML deliverable, no test surface' in the handoff."

## Re-Review Recommendation

**NO** — re-review not required. The remediations are documentation-only (≤30 lines of doc edits across each file, with the two M3 shim replacements being net reductions). No substantive code changes landed. Per the review-fix prompt's "Recommend Re-Review" subsection: "For documentation-only fixes (spec.md updates, A-row flips, prose tweaks), a re-review is usually NOT needed — the documentation step's commit records the closure and the spec moves to `ftc-final`."

The documentation step should:
1. Author the closure session note recording the five inline remediations + M5 process observation + L1 acceptance.
2. Run the follow-up verification action on the path-reference-verification preflight rule landing in `create-next-tasks` SKILL.md (per the follow-up action recorded above).
3. Author the commit message for the closure commit.

## Summary

Full-spec review-fix executed cleanly within the human-decision scope. Five inline remediations applied (M1 template authored, M2 Pass 1 subsection added, M3a + M3b recipe-file prose replaced with canonical-source pointers across two files, M4 scope expansion record appended, L2 lesson precedent paragraph appended). One process observation recorded (M5 scheduling deviation, no file edits). One low finding accepted out-of-scope (L1 tab row symbol inconsistency). One follow-on-spec recommendation logged (future Review Triggers list language). One follow-up verification action flagged for the documentation step (Phase 8 path-reference-verification preflight rule landing).

All five edits are markdown / documentation files under `.context/praxis/`. Zero code-validation surfaces touched. No validation re-run required. Closure-Phase Sidebar Resolution (b) carried forward verbatim.

Iteration: 1. Next step: documentation.
