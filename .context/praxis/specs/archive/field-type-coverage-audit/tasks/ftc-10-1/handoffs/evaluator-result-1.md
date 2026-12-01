# Evaluator Result: ftc-10-1

## Mechanical Results

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

_No mechanical checks are configured for this task (`validations: []`). The deliverable is markdown-only._

---

## Phase S — Structural Verification

### S1 — File exists and is modified

```
$ ls -la .context/praxis/diagrams/architecture/field-type-coverage.md
rw-r--r-- 15k tom 28 May 13:31 .context/praxis/diagrams/architecture/field-type-coverage.md
```

File exists and was modified today (2026-05-28). Passed.

### S2 — Git status scope

`git status` shows:

```
modified:   .context/praxis/diagrams/architecture/field-type-coverage.md
modified:   .context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/index.yaml
untracked:  .context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/generator-result-1.md
untracked:  .context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/process-reflection-generator.md
```

No source code files (`.ts`, `.tsx`, `.php`, fixture YAML, build profile, configuration) appear in `git status`. The addition-surface diagram was NOT modified (git status shows clean for that file, consistent with the handoff's claim that it required no update). Scope is fully contained to the coverage table and task-folder bookkeeping. Passed.

### S3 — Full file read

- **Frontmatter intact**: `title`, `type`, `status`, `created`, `updated`, `spec`, `changelog` all present.
- **`updated:` field**: `2026-05-28` — matches today's date. Passed.
- **`changelog:` new entry**: ftc-10-1 entry present with `date: 2026-05-28` and descriptive reason text. Passed.
- **Column Glossary table**: 10 rows (one per touchpoint column: Tier, Eager/Lazy, React component, ALL_KNOWN_FIELD_TYPES, COMPOUND_FIELD_TYPES, Feature flag ambient, Feature flag define, Feature group, YAML location, Kitchen-sink coverage). Passed.
- **Coverage Table row count**: 43 rows (confirmed via `rg -c "^\| \`"` returning `43`). Passed.
- **Notes section**: Three Notes subsections present — "Notes on wysiwyg tier", "Notes on section-picker COMPOUND classification", "Notes on eager fields in FIELD_GROUPS (feature-flag columns)". The first two cover intentional N/A cells as required. Passed.

Phase S: **passed**.

---

## Phase P — Pattern-Parity

### P1 — Column count unchanged

The table header row has 11 columns: field type handle + 10 touchpoint columns. No column was added or removed. Matches Phase 1 baseline and Phase 7.5 increment shape. Passed.

### P2 — Row count is 43

`rg -c "^\| \`" .context/praxis/diagrams/architecture/field-type-coverage.md` returned: `43`. Passed.

### P3 — Row identifiers match FieldType union

`rg -nA 30 "export type FieldType" src/types/index.ts` enumerates 43 union members. Cross-referencing against the table rows (all 43 listed in the output of `rg -n "^\| \`"`):

Union members confirmed present in table: `address`, `auto-uuid`, `block-padding`, `button-group`, `calendar`, `checkbox`, `children`, `color`, `date-range`, `datetime`, `email`, `file`, `gallery`, `global-section`, `hidden`, `icon`, `image`, `link`, `location`, `map`, `menu`, `migration-path`, `number`, `oembed`, `password`, `post-object`, `radio`, `range`, `repeater`, `section-picker`, `sections`, `select`, `shortcode`, `switch`, `tab`, `tabs`, `taxonomy`, `text`, `textarea`, `time`, `url`, `user`, `wysiwyg` — all 43. No missing handles, no extra handles. Passed.

### P4 — Cell symbol conventions

All cells use the prescribed symbols: ✅, ❌, N/A, and the approved sub-labels — `(free)`, `(premium)`, `(both)`, `compound-fields-free`, `compound-fields-premium`. No rows use non-standard notation (e.g., `OK`, `YES`). Intentional ❌ cells carry inline parenthetical annotations, not bare ❌. Passed.

Phase P: **passed**.

---

## Phase Po — Skipped

Rationale: The deliverable is `.context/praxis/diagrams/architecture/field-type-coverage.md`, an audit artefact authored AT this project FOR this project's field-type touchpoint surface.

1. The diagram is project-bound by design. It references this project's 43 `FieldType` union members, plugin directory paths (`site/web/app/plugins/wp-component-editor/`, `site/web/app/plugins/wp-component-editor-pro/`), build profiles (`build-profiles/free.yaml`, `build-profiles/premium.yaml`), and kitchen-sink fixture paths. These are the diagram's subject matter, not portability leakage.
2. Running the portability grep would surface dozens of expected hits on project-identifiers. Flooding findings with expected hits or implementing an evaluator-level allowlist would both be worse than skip with documented rationale.
3. This task is exempt from the `three-layered-portability-discipline` lesson — the diagram is project-bound by design and does not ship across projects.

Phase Po: **skipped with rationale**.

---

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff Substantiveness

**Not boilerplate.** The "Pass 1 — Predecessor Claims" section maps specific cells to specific evidence in predecessor-task format (`previously X → expected Y (per ftc-N)`), not summary language. It enumerates each cell individually. Passed.

**Maps the spec's Phase 10 contract.** The Acceptance Reasoning section states: "The coverage table … now contains no bare ❌ cells. Every previously-❌ cell is either flipped to ✅ … or annotated with an explicit intentional-absence note." The enumeration of flipped cells and annotated cells is present and traceable back to specific predecessor scopes. Passed.

**Six predecessor scopes — finding.** The evaluator prompt requires Pass 1 to reference all six predecessor scopes: ftc-5-1, ftc-6-1, ftc-7-1, ftc-7.5-1, ftc-8-1, ftc-8-2. The handoff's Pass 1 section has dedicated subsections for ftc-5-1, ftc-6-1, ftc-7.5-1, ftc-8-1, and ftc-8-2. However, **ftc-7-1 is absent from Pass 1**. The ftc-7-1 predecessor claim (the dropdown hook fix — removing the `search.trim().length > 0` gate from `usePostSearch.ts` and `useUserSearch.ts`) appears only in Pass 2 (line 148–153 of the handoff) and in the Deviations summary — not in the Pass 1 predecessor-claims enumeration.

This is a structural gap in the two-pass discipline. Pass 1 should enumerate ALL predecessor claims before any source files are opened. Including ftc-7-1 only in Pass 2 collapses the two-pass separation for that scope: the claim and the verification are interleaved rather than sequenced. The correct structure would be:

_Pass 1: "ftc-7-1 claimed the `search.trim().length > 0` gate was removed from both hooks' enabled clauses."_
_Pass 2: "Verified: `rg -n 'enabled' src/hooks/usePostSearch.ts | rg -F 'search'` returned one line (line 39, a destructuring assignment, not the enabled clause). No gate present. Agrees with Pass 1."_

Note, however, that ftc-7-1 has no coverage-table column (there is no "Dropdown UX" column in the table). The handoff correctly explains this context and the fix is verified in Pass 2. The gap is in the two-pass structural discipline of the handoff document, not in the underlying verification work or the final table state.

**Pass 2 evidence is present.** The "Pass 2 — Independent Verification" section lists `ls`, `rg`, and `Read` commands with the observed results for each claim. Commands are cited with return values, not summary statements. Passed.

### Pass 2 — Independent Verification of the File

#### Sampled cell verification (8 cells)

1. **`post-object.YAML location` → `pro ✅`**: `ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/post-object.yaml` — file exists. Table cell at line 68 shows `pro ✅`. Handoff claim confirmed.

2. **`email.Kitchen-sink coverage` → `✅ (free)`**: `rg -n 'type: email' tests/e2e/fixtures/sections/kitchen-sink-free.yaml` returned line 26: `type: email`. Table cell at line 53 shows `✅ (free)`. Handoff claim confirmed.

3. **`link.Kitchen-sink coverage` → `✅ (both)`**: `rg -n 'type: link' tests/e2e/fixtures/sections/kitchen-sink-free.yaml` returned line 249. `rg -n 'type: link' tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` returned line 19. Table cell at line 60 shows `✅ (both)`. The tier-mismatch annotation is gone (Phase 7.5 state `✅ (premium) ⚠️ tier-mismatch` → Phase 10 state `✅ (both)`). Handoff claim confirmed.

4. **`global-section.YAML location` → `pro ✅`**: `ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml` — file exists in pro directory listing. Table cell at line 56 shows `pro ✅`. Handoff claim confirmed.

5. **`icon.Kitchen-sink coverage` → `✅ (free)`**: `rg -n 'type: icon' tests/e2e/fixtures/sections/kitchen-sink-free.yaml` returned line 254. Table cell at line 58 shows `✅ (free)`. Handoff claim confirmed.

6. **`block-padding.YAML location` → `free ✅`**: Free directory listing includes `block-padding.yaml` (29 files confirmed present). Table cell at line 45 shows `free ✅`. Handoff claim confirmed.

7. **`shortcode.Kitchen-sink coverage` → `✅ (premium)`**: `rg -n 'type: shortcode' tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` returned line 72. Table cell at line 75 shows `✅ (premium)`. Handoff claim confirmed.

8. **`wysiwyg.Kitchen-sink coverage` → `✅ (free)`**: `rg -n 'type: wysiwyg' tests/e2e/fixtures/sections/kitchen-sink-free.yaml` returned line 166. Table cell at line 85 shows `✅ (free)`. Handoff claim confirmed.

All 8 sampled cells confirmed.

#### Intentional ❌ cell annotations (4 handles)

- **`auto-uuid.YAML location`**: `❌ (intentional — system field, no picker exposure)` — annotation is specific. Confirmed at table line 44.
- **`auto-uuid.Kitchen-sink`**: `❌ (intentional — system field, excluded from kitchen-sink by design)` — specific. Confirmed at table line 44.
- **`migration-path.YAML location`**: `❌ (intentional — system field, no picker exposure)` — specific. Confirmed at table line 64.
- **`migration-path.Kitchen-sink`**: `❌ (intentional — system field, excluded from kitchen-sink by design)` — specific. Confirmed at table line 64.
- **`section-picker.YAML location`**: `❌ (intentional — internal layout field, no picker exposure)` — specific. Confirmed at table line 72.
- **`section-picker.Kitchen-sink`**: `❌ (intentional — internal layout field, excluded from kitchen-sink by design)` — specific. Confirmed at table line 72.
- **`tab.Kitchen-sink`**: `❌ (intentional — control-plane internal, consumed by tabs; no standalone kitchen-sink coverage by design)` — specific. Confirmed at table line 77.

All intentional ❌ cells carry specific inline annotations. No bare ❌ cells found in the table. Passed.

#### Changelog frontmatter entry

`rg -n "ftc-10-1" .context/praxis/diagrams/architecture/field-type-coverage.md` returned:
- Line 14: changelog entry (`reason: "ftc-10-1: Two-pass audit closure…"`)
- Line 19: introductory prose (expected reference, not a duplicate changelog entry)

Changelog entry present and dated `2026-05-28`. Handoff claim confirmed.

#### Introductory prose updated

The `git diff` shows the introductory paragraph changed from "This table is a **baseline snapshot**…" to "This table is the **final closure state**…". The prose now reflects Phase 10 completion and describes the audit as closed. Passed.

#### Row count cross-reference

`rg -c "^\| \`"` returned `43`. `rg -nA 30 "export type FieldType" src/types/index.ts` enumerates 43 union members (manually counted: 3+5+5+6+3+1+1+1+1+1+1+1+1+1+1+1+1+1+1+1+1+1+1+1 = 43). Counts match. Passed.

### Contradiction Findings

None. Pass 2 confirms every handoff claim structurally. No cell that the handoff claims as ✅ still shows ❌ in the file. The changelog entry is present as claimed. The row count is 43 as claimed. The pro directory has 10 YAMLs and the free directory has 29 as claimed.

### Phase A Verdict

Pass 2 confirms all handoff claims and no contradictions found. The structural gap in Pass 1 (ftc-7-1 absent from the predecessor-claims enumeration) is a two-pass discipline finding, but it does not create a contradiction between Pass 1 and Pass 2 — the verification still ran in Pass 2. The table itself is correct. This is a handoff-quality finding rather than a correctness failure.

Phase A: **passed** (with noted structural gap in Pass 1 scope enumeration; reported in feedback below).

---

## Phase Q — Qualitative Review

### Scope containment

`git diff .context/praxis/diagrams/architecture/field-type-coverage.md` confirms changes are limited to: `updated` date, new changelog entry, introductory paragraph replacement (baseline → closure), and 41 table rows where kitchen-sink cells were flipped from `❌` to `✅ (free)`/`✅ (premium)`/`✅ (both)`, plus 4 YAML-location cells changed from `missing ❌` to `❌ (intentional — …)`. No source code files, no fixture YAMLs, no build profiles. Scope contained. Passed.

### Internal coherence

Notes sections cross-check:

- "Notes on wysiwyg tier" states wysiwyg has a per-field override enabling it in the free build despite belonging to `wordpress-content` (which is `false` in the free build profile). The wysiwyg row (line 85) shows `free` tier and `✅ (free)` kitchen-sink. Consistent.
- "Notes on section-picker COMPOUND classification" explains section-picker is included in COMPOUND_FIELD_TYPES. The section-picker row (line 72) shows `✅` in COMPOUND_FIELD_TYPES. Consistent.
- "Notes on eager fields in FIELD_GROUPS" lists fields whose feature-flag cells are `N/A (eager; group-controlled)`. Cross-checking: `checkbox`, `children`, `email`, `hidden`, `number`, `password`, `radio`, `range`, `select`, `switch`, `tabs`, `text`, `textarea`, `time`, `url` — all show `N/A (eager; group-controlled)` in both flag columns. Consistent.

No stale Notes found. Passed.

### Closure-prose accuracy

Introductory paragraph no longer contains "baseline snapshot" language. It now reads "final closure state" and describes Phase 10 as having confirmed all closures. Passed.

### Deviation-note discipline

Every remaining ❌ cell carries an inline annotation:
- `auto-uuid` (2 cells): both annotated with `(intentional — …)`.
- `migration-path` (2 cells): both annotated with `(intentional — …)`.
- `section-picker` (2 cells): both annotated with `(intentional — …)`.
- `tab` (1 kitchen-sink cell): annotated with `(intentional — …)`.

No bare ❌ cells. Passed.

### Addition-Surface Diagram Review

The handoff explicitly states the addition-surface diagram was reviewed and required no update, with three specific checklist items verified:
1. No stale `compound-fields` singular group reference (confirmed: `rg -n 'compound-fields' .context/praxis/diagrams/architecture/field-type-addition-surface.md` returned zero matches).
2. Phase 3 schema touchpoint present in diagram steps S5 and S7.
3. Phase 4 loader-error surfacing present in diagram step S8.

`git status .context/praxis/diagrams/architecture/field-type-addition-surface.md` shows the file is clean (unmodified), confirming the handoff's "no update required" claim. Passed.

### Tier-mismatch annotation for `link`

The evaluator prompt requires confirming the `link` row's `⚠️ tier-mismatch` annotation was resolved. The Phase 7.5 state was `✅ (premium) ⚠️ tier-mismatch`. After Phase 8 adding link to the free kitchen-sink, the annotation should be `✅ (both)` without tier-mismatch.

Table line 60: `| \`link\` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | compound-fields-free | free ✅ | ✅ (both) |`

The tier-mismatch annotation is gone. The cell now correctly shows `✅ (both)`. Confirmed by source: link appears in both `kitchen-sink-free.yaml` (line 249) and `kitchen-sink-premium.yaml` (line 19). Passed.

Phase Q: **passed**.

---

## Qualitative Feedback

```yaml
feedback:
  - issue: "ftc-7-1 scope absent from Pass 1 predecessor-claims enumeration"
    why: >
      The two-pass-acceptance-audit lesson prescribes structural separation: Pass 1 enumerates
      all predecessor claims from handoff prose before any source files are opened; Pass 2 then
      independently verifies each claim against source. The handoff's Pass 1 section has
      dedicated subsections for ftc-5-1, ftc-6-1, ftc-7.5-1, ftc-8-1, and ftc-8-2 — but no
      subsection for ftc-7-1. The ftc-7-1 claim (removal of `search.trim().length > 0` gate
      from `usePostSearch.ts` and `useUserSearch.ts` enabled clauses) appears only in Pass 2
      (handoff lines 148–153) and the Deviations section. This collapses the two-pass
      separation for that scope: claim and verification are interleaved rather than sequenced.
      The lesson's canonical failure mode — plausible-sounding handoff prose that does not
      match what the file actually contains — requires Pass 1 to be structurally prior to
      Pass 2, not mixed into it.
    suggestion: >
      Add a "From ftc-7-1 (Dropdown UX fix — remove search gate from hooks)" subsection to
      Pass 1. Since ftc-7-1 closed a UX bug with no corresponding coverage-table column, the
      entry should note this explicitly: "ftc-7-1 removed the `search.trim().length > 0` gate
      from `usePostSearch.ts` and `useUserSearch.ts` enabled clauses. This predecessor claim
      has no coverage-table column; verification deferred to Pass 2 hook inspection." Then
      move the Pass 2 verification evidence (the `rg -n 'enabled'` command results) to remain
      in Pass 2 where it already sits. This satisfies the structural separation requirement
      without requiring any table change.
    files:
      - ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/generator-result-1.md"
```

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

**Rationale**: All phases passed. The deliverable file is structurally correct: 43 rows, 11 columns, no bare ❌ cells, all intentional absences annotated with specific explanations, changelog entry present and dated, introductory prose updated to closure state, tier-mismatch resolved on the link row, Notes sections internally consistent, scope fully contained to the coverage table markdown file. Pass 2 confirms every material handoff claim against source-of-truth files with no contradictions.

The single qualitative finding — ftc-7-1 absent from Pass 1's predecessor-claims enumeration — is a handoff discipline gap. It does not produce a table error, a contradiction between Pass 1 and Pass 2, or a missing verification. The underlying work is correct and the verification ran. The finding is reported for the documentation step and the lessons record; it does not block a `pass` verdict on iteration 1.
