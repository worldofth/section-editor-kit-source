# Evaluator Result: mf-1-3

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

(validations array is empty per `tasks/index.yaml`; markdown-only evaluator variant confirmed applicable.)

# Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/init/SKILL.md` — exists.
2. Frontmatter: `rg -n '^name:|^description:' .frameworks/marketing/routes/init/SKILL.md` — both present (`name: init`; `description:` matches the brand donor's field set, one line each — same two-field frontmatter shape as the donor).
3. File-block count: `rg -c '^### File ' .frameworks/marketing/routes/init/SKILL.md` = **14**. Matches the schema map's declared inventory (14, no deviation recorded on count — confirmed correctly, per generator handoff "the pre-identified likely-deviation site did not move"). Heading self-consistency: all 14 headings read "File N of 14" for N=1..14 (verified via `rg -n '^### File '` — every M token is literally `14`, matching the actual count).
4. Four-step anatomy: H2s present and in order — `## Step 1 — Pre-Flight Idempotence Check` (line 20), `## Step 2 — Create Directories` (line 68), `## Step 3 — Write Scaffold Files and Copy Seed Content` (line 84), `## Step 4 — Verification and Success Report` (line 851). Matches the donor's four-step spine (pre-flight/idempotence → create-directories → scaffold/copy → verification) exactly, same H2 wording pattern.
5. Negative checks:
   - `ls .context/marketing/ 2>&1` → `".context/marketing/": No such file or directory (os error 2)`. Confirmed the generator did not run the route.
   - `git status --porcelain` → only `M .context/praxis/specs/marketing-framework/tasks/mf-1-3/handoffs/index.yaml`, `?? .../mf-1-3/handoffs/generator-result-1.md`, `?? .../mf-1-3/handoffs/process-reflection-generator.md`, and `?? .frameworks/marketing/routes/` (containing exactly `.frameworks/marketing/routes/init/SKILL.md`, confirmed via `find .frameworks/marketing/routes/ -type f`). No other route directories under `.frameworks/marketing/routes/`. `git status --porcelain -- .frameworks/marketing/` confirms `.frameworks/marketing/routes.md` (mf-1-1), `.frameworks/marketing/docs/README.md` (mf-1-1), `.frameworks/marketing/references/communication-style.md` (mf-1-1), and `.frameworks/marketing/templates/categories/` (mf-1-2) are all untouched — zero edits to sibling deliverables.

Phase S: **pass**, no findings.

# Phase P — Pattern-Parity (vs `.frameworks/brand/routes/init/SKILL.md`)

1. Same four-step spine and File-block form confirmed (Phase S above). File-block heading form `### File N of M — <path>` followed by a fenced content block with an explanatory prose paragraph above the fence — identical shape in both files, adapted from "File N of 8" (brand) to "File N of 14" (marketing).
2. Idempotence refusal message: marketing's refusal block (lines 37–62) mirrors the donor's (lines 38–62) sentence-for-sentence in structure — same opening line shape ("`.context/{framework}/` already exists and is not empty. Found these entries:"), same two-way choice (1. delete-and-reregenerate via `rm -rf`, 2. hand-write using the SKILL's inline blocks as reference), same closing "No files were written or modified." line. Only the framework name and directory token differ.
3. Recursive copy section: three `cp -r <source>/* <dest>/` operations present, each followed by donor-precedent prose ("This copy is meaningful at Phase 1 close…", "An empty source produces an empty destination, which is the correct intermediate state…", the trailing-`/*` rationale paragraph verbatim-equivalent to the donor's). Confirmed via direct read of the "Recursive copy operations" section (lines 819–847) against the donor's equivalent (lines 627–655).
4. Verification/success-report step: marketing's Step 4 (lines 851–920) mirrors the donor's shape — a Verification table, an "On failure" paragraph, and a "Success report" fenced block enumerating directories/inline-scaffolds/copied-content/registry breakdown/next-step pointer. Same four-part structure as the donor's Step 4 (lines 659–720).
5. Prose density: donor is 720 lines for 8 inline files; marketing is 934 lines for 14 inline files plus two additional mandated sections (`## Boundaries`, `## What This Route Does NOT Do` — Requirement 11; the donor predates this convention and does not carry these sections, so their presence here is a spec-mandated addition, not a parity break). Per-file-block density is comparable or tighter in marketing (e.g., File 2/6/7 framework-detail/question-detail/framework-detail templates are near-verbatim structural mirrors of the donor's equivalents at comparable line counts).

Phase P: **pass**, no findings.

# Phase Po — Portability Grep (ACTIVE)

Task-specific prompt marks Phase Po ACTIVE (init/scaffold route whose CLI examples must remain project-agnostic) rather than the praxis-framework default-skip. Ran all three prescribed greps:

```
rg -i 'wp-component-editor|section-editor-kit|tom-hopkins|wce-config' .frameworks/marketing/routes/   → 0 matches (exit 1)
rg -i '\bsek\b' .frameworks/marketing/routes/                                                          → 0 matches (exit 1)
rg -i 'npm run|make up|make down|make ps|docker|wp-admin' .frameworks/marketing/routes/                → 0 matches (exit 1)
```

All three anti-pattern greps returned zero hits (ripgrep exit code 1 = no matches). All sample content inside inline templates uses neutral invented placeholders (`{subject-id}`, `{cycle-id}`, `{framework-id}`, `{instance-id}`; example channel names `newsletter`, `blog`, `linkedin`; example KPI `kpi-1`) — no project-identifying content.

Phase Po: **pass**, no findings.

# Cross-Source Schema Parity Greps

All run against `.frameworks/marketing/routes/init/SKILL.md` (one `rg -F` per identifier unless noted).

**Six category ids** — `situation-objectives`(11 hits), `strategy`(12), `channel-plans`(7), `content-system`(10), `campaigns`(8), `measurement`(15) — all present. Cross-checked against `ls .frameworks/marketing/templates/categories/`: `campaigns.md, channel-plans.md, content-system.md, measurement.md, situation-objectives.md, strategy.md` — the same six, byte-identical stems. No divergence.

**Six appendix keys, fixed order** — grepped together, line order confirmed: `questions-deployed`(406) → `lenses-touched`(412) → `assumption-tags`(414) → `provenance-citations`(418) → `session-retrospective-notes`(422) → `re-entry-markers`(423). Order matches the spec's fixed order exactly. Read the File 3 block directly (lines 357–430) to confirm this is the actual YAML appendix, not incidental prose.

**Three provenance citation key prefixes** — `foundation-section:` at lines 344 (File 2 `## Consumes` prose) and 419 (File 3 appendix example); `discovery-session:` at 345 and 420; `brand-artefact:` at 346 and 421. All three appear in the session template's example entries (File 3, lines 419–421) as prescribed. Terminology note applied per the schema-file-map: the spec's "two-namespace citation schema" names two upstream namespaces (discovery, brand) realised as three key prefixes — the three-prefix set is present and matches.

**cycle.yaml keys** — `cycle-id`(576), `horizon-months`(577), `start-date`(578), `end-date`(579), `hours-per-week`(583), `budget-per-month`(584), `grace-days`(3 occurrences: 590/593/596), `seeded-from`(598) — all present. Grace values read directly from File 7 (lines 587–597): `log: {due: weekly, grace-days: 3}`, `monthly-review: {due: monthly, grace-days: 7}`, `quarterly-review: {due: quarterly, grace-days: 14}` — matches spec exactly (3/7/14 on log/monthly/quarterly respectively).

**kpis.yaml keys** — `kpi-id`(614), `race-stage`(616, plus 254 and 635 in other files' comments), `business-impact`(617 comment), `engagement`(617 comment) — all present. Enum spot-check: `race-stage: reach # reach | act | convert | engage` (File 8, line 616) and `race-stage: engage # reach | act | convert | engage` (File 9, line 635) — 4-stage enum confirmed both places, no `plan` stage present anywhere in the deliverable.

**Calendar enum** — Read File 9 directly (lines 625–646): `status: draft # idea | planned | draft | review | scheduled | published | killed` — full 7-value enum confirmed matching the spec verbatim (`idea|planned|draft|review|scheduled|published|killed`).

**Review sections** — `## Facts`(2 hits: 687, 717), `## What worked`(2: 693, 723), `## What didn't`(2: 695, 725), `## Changes`(2: 697, 727), `## Top 3 priorities`(2: 699, 729) — present in both File 11 (monthly) and File 12 (quarterly). `## Decisions`(1 hit: 731) — present ONLY in File 12 (quarterly); absent from File 11 (monthly), confirmed by reading both blocks directly. Frontmatter keys `period`(680, 710), `completed`(681, 711), `rating`(682, 712) — present in both files' frontmatter.

**Filename grammar** — `--{instance-id}` present at line 113 (File 1 registry comment) and implicitly in `[--{instance-id}]` bracketed-optional form at lines 364 (File 3 H1) and 479 (File 4 session-citation line). `-v{n}` present at the same locations. Grammar matches the spec's `{framework-id}[--{instance-id}]-v{n}.md` pattern.

**Registry** — `total_frameworks: 17` present (line 129). `repeatable: true` — whole-file `rg -c` returns 4 (lines 111 [MAINTENANCE-NOTE-adjacent comment inside File 1's YAML block, restating the rule], 220, 262 [the two actual entries: channel-plan, campaign-plan], 860 [Step 4 verification-table prose restating the same fact]); scoped to the actual registry entries (`- id:` blocks), the count is exactly 2 (channel-plan at line 220, campaign-plan at line 262) — matches spec ("repeatable: true only on channel-plan and campaign-plan"). See the grep-semantics note under Process Observations below — the prompt's literal "`rg -c` = 2" phrasing under-specifies scope and would read as a false failure if run unscoped against the whole file; entry-level count is what's contractually required and it is correct. `repeatable: false` on the remaining 15 entries confirmed (16 raw hits minus 1 prose-comment hit at line 114 = 15 entries). Independent entry count via `sed -n '94,282p' | rg -c '^  - id: '` = **17**. Independent per-category count via `category:` lines within the File 1 block: situation-objectives=5, strategy=4, channel-plans=1, content-system=4, campaigns=1, measurement=2 — matches 5/4/1/4/1/2 exactly.

**Anti-findings (zero hits required)** — ran each as its own `rg -F`: `logic-treatment-tags`(0), `assumption_tags`(0), `provenance_citations`(0), `foundation_section`(0), `discovery_session`(0), `brand_artefact`(0), `grace_days`(0), `horizon_months`(0), `race_stage`(0), `kpi_id`(0), `cycle_id`(0), `seeded_from`(0), `hours_per_week`(0), `re_entry`(0), `questions_deployed`(0), `lenses_touched`(0). All sixteen anti-pattern terms returned zero hits. The replaced brand key is referenced only via the negation-safe circumlocution "the third key carries assumption tags" (line 359), never named literally, per the generator prompt's instruction.

Cross-Source Schema Parity: **pass**, no findings (one grep-semantics ambiguity noted as a process observation, not a finding — the underlying fact it was meant to verify is correct).

# Phase A — Two-Pass Acceptance Audit

**Pass 1 — Handoff substantiveness.** Read `handoffs/generator-result-1.md`'s Acceptance Reasoning section. It carries 16 sub-blocks: one per inline file (14) plus a directory-step sub-block and a copy-ops sub-block, matching the declared file count and the schema map's directory-tree/copy-ops sections. Every sub-block names a criterion (a specific Data Models bullet, a Requirement number, or an explicit donor-parity basis), a verification anchor (`### File N of 14`, `"Step 2 — Create Directories"`, `"### Recursive copy operations"`), and enumerable on-disk facts — key names in fixed order, enum value lists, entry counts, line-order citations (e.g., "grep line order 406/412/414/418/422/423" for File 3). None of the 16 sub-blocks is boilerplate ("matches spec" without structural mapping) — each cites specific keys/values/counts. Covers every required element: all 8 spec Data-Models schema bullets, the two Requirement-7/11-sourced files, and the five brand-parity-adapted files are each addressed.

**Pass 2 — Independent verification.** Re-read the SKILL's File blocks directly (not via the handoff) and structurally verified every Pass 1 claim:

- File 1 claim ("17 entries, 5/4/1/4/1/2, repeatable:true=2, repeatable:false=15, total_frameworks:17, seven-key shape in fixed order, maintenance-note present") — confirmed independently via the counts and greps documented in the Cross-Source Schema Parity section above. No contradiction.
- File 3 claim ("six keys in fixed order at lines 406/412/414/418/422/423; assumption-tags entry shape; three provenance prefixes; zero hits for the replaced key") — confirmed independently; line numbers match exactly. No contradiction.
- File 7 claim ("all top-level keys hyphenated; horizon/status commented enums; capacity sub-keys; cadences grace-days 3/7/14; seeded-from: none") — confirmed by direct read of lines 564–599. No contradiction.
- File 8 claim ("kpi-id/objective/race-stage/type/source/target/baseline; race-stage and type enums commented; neutral placeholder content") — confirmed by direct read of lines 603–621. No contradiction.
- Files 11/12 claim ("monthly has five sections and no Decisions; quarterly has the same five plus Decisions; `## Facts` twice, `## Decisions` once") — confirmed via the grep evidence above (`## Facts` = 2 hits, `## Decisions` = 1 hit, located only in File 12). No contradiction.
- File 13 claim ("seven H2 sections in Requirement-7 order") — confirmed by direct read of lines 762–791: Objectives → Strategy summary → Channel roles → Quarterly themes → Campaign calendar → Capacity allocation → Review schedule — exact order match to Requirement 7's list. No contradiction.
- File 14 claim ("five hyphenated keys, replaced brand key absent") — confirmed by direct read of lines 799–815: `facilitator-tone`, `question-weight-bump-increment`, `prompt-for-session-notes-at-close`, `capacity-adversary-posture`, `default-horizon-months` — five keys, all hyphenated, `logic-treatment-prompt-style` absent. No contradiction.
- Copy-ops claim ("three `cp -r` commands, Copy 1 meaningful now, Copies 2–3 correctly empty-now, trailing-`/*` rationale stated") — confirmed by direct read of lines 819–847. No contradiction.

No contradictions found between the handoff's Acceptance Reasoning and the deliverable's actual structure.

Phase A: **pass**, no findings.

# Phase E — Completeness-Contract Enumeration

Independently re-read the live spec's Data Models section (`.context/praxis/specs/marketing-framework/spec.md`, lines 123–177), NOT seeded from the schema map or the generator's handoff. Enumerated (a) every named schema bullet and (b) every path in the `.context/marketing/` tree diagram, then reconciled each against the SKILL. The `.frameworks/marketing/` half of the tree diagram (routes.md, routes/*, templates/frameworks, templates/questions, templates/categories, references/, docs/) is out of scope for mf-1-3 — those paths belong to mf-1-1, mf-1-2, and Phases 2–3, not to this task's `.context/marketing/` scaffold contract — and is excluded from the reconcile table below.

**(a) Schema bullets (8 named in Data Models):**

| Schema bullet | Disposition | Verification |
|---|---|---|
| Registry entry (`frameworks/index.yaml`) | File 1 | Fixed 7-key shape, 6 categories in order, 5/4/1/4/1/2 counts, repeatable flags — verified above |
| Framework definition (`frameworks/{id}.md`) | File 2 (template) + Copy 2 (instances) | H1 + 5 named H2s in order, verified above |
| Session artefact appendix (6 keys) | File 3 | Fixed order verified above |
| cycle.yaml | File 7 | All keys + grace values verified above |
| kpis.yaml | File 8 | All keys + enums verified above |
| Calendar piece frontmatter | File 9 | 7-value status enum + required/optional fields verified above |
| Log entry | File 10 | `## YYYY-MM-DD` + `- key: text` shape confirmed by direct read (lines 650–670) |
| Review files | Files 11 + 12 | Frontmatter + section shape, quarterly-only Decisions verified above |

Every schema bullet maps to exactly one File block (or File-block+copy-op pair for Registry↔Framework-definition split). No orphaned schema bullet, no schema mapped to more than one File block.

**(b) `.context/marketing/` tree paths:**

| Tree path | Disposition | Verification |
|---|---|---|
| `.context/marketing/` (root) | Directory step 1 | Step 2 numbered list, item 1 |
| `frameworks/index.yaml` | File 1 | Confirmed |
| `frameworks/{framework-id}.md` | Copy 2 (`.frameworks/marketing/templates/frameworks/* → .context/marketing/frameworks/`) | Copy-ops section, lines 831–837; empty-source-correct-at-Phase-1 prose present |
| `questions/{framework-id}/index.yaml` | Copy 3, template shape at File 5 | Copy-ops lines 839–845; File 5 lines 484–516 |
| `questions/{framework-id}/{question-id}.md` | Copy 3, template shape at File 6 | Same copy-op; File 6 lines 519–560 |
| `categories/{category}.md` | Copy 1 (`.frameworks/marketing/templates/categories/* → .context/marketing/categories/`) | Copy-ops lines 823–829; names all 6 category files explicitly |
| `templates/` (12 files: session, framework-detail, category-synthesis, questions-index, question-detail, calendar-piece, log, reviews monthly+quarterly, cycle, kpis, plan) | Directory step 5 + Files 2–13 | All 12 present as inline File blocks 2–13 |
| `config/preferences.yaml` | File 14 | Confirmed |
| `subjects/{subject-id}/` | Directory step 7 (empty), content deferred to `init-subject` | Explicit statement: "Does NOT create `subjects/{subject-id}/` content. That is `init-subject`'s job." (line 931); corroborated by `.frameworks/marketing/routes.md`'s own init-subject description: "creates `subjects/{subject-id}/` (the `check/` and `cycles/` skeleton)" |
| `subjects/{subject-id}/check/{date}-{slug}.md` | Covered by the blanket "subjects/{subject-id}/ content… is init-subject's job" deferral | Accounted, but not individually named in the SKILL's illustrative deferral text — see observation below |
| `subjects/{subject-id}/cycles/{cycle-id}/` and children (`cycle.yaml`, `kpis.yaml`, `sessions/`, `syntheses/`, `plan.md`, `calendar/pieces/`, `logs/`, `reviews/monthly/`, `reviews/quarterly/`) | Covered by the blanket "Does NOT create any `cycles/{cycle-id}/` tree… That is `new-cycle`'s job" deferral (line 932) | Accounted; the deferral bullet's illustrative parenthetical list ("no `cycle.yaml`, `kpis.yaml`, sessions, calendar, logs, reviews, or plan") omits `syntheses/` by name — see observation below. `syntheses/{category}.md`'s template shape is separately covered by File 4 (`category-synthesis.md`) |

Every tree path is accounted for — created directly, via a File block, via a copy-op, or explicitly deferred. **No unaccounted schema or path.**

**Observations (non-blocking, documentation completeness only):** the "What This Route Does NOT Do" deferral bullet for `cycles/{cycle-id}/` lists illustrative examples (`cycle.yaml`, `kpis.yaml`, sessions, calendar, logs, reviews, plan) but omits `syntheses/{category}.md` by name, even though the governing clause ("Does NOT create any `cycles/{cycle-id}/` tree") is a blanket statement that already covers it, and File 4 supplies syntheses' template shape. Similarly, `check/{date}-{slug}.md` is not individually named in the `subjects/{subject-id}/` deferral bullet, though the blanket "subjects/{subject-id}/ content… is init-subject's job" phrasing covers it and matches the schema-file-map's own generic treatment ("Init does NOT create any `subjects/{subject-id}/` content (init-subject's job)"). Neither gap leaves a path unaccounted for — both are covered by their governing blanket statements — so these are prose-completeness observations for a future illustrative-list touch-up, not blocking Phase E findings.

Phase E: **pass**, no blocking findings (two non-blocking documentation observations recorded above).

# Phase Q — Qualitative Review

Read the full SKILL end-to-end (934 lines). Checked:

- **Refusal path is idempotence-ONLY.** Step 1's decision logic gates only on `.context/marketing/` existence/non-emptiness; no subject argument appears anywhere in the route's contract (frontmatter description, Lifecycle Role, Step 1–4 bodies, Boundaries, Does-NOT-Do all state "takes no subject id" / "subject-agnostic"). The two `.context/discovery/` mentions in the file (line 16, Lifecycle Role prose explaining why the per-subject gate lives elsewhere; line 340, File 2's template prose describing the `## Consumes` schema's hard-gate vocabulary for the eventual per-framework definition files) are both descriptive prose, not actual reads performed by `init` itself — confirmed no gating logic references discovery state.
- **Self-containment.** A reader in a fresh project could run the route from this file alone: Step 1's check, Step 2's directory list, Step 3's 14 literal file contents plus 3 literal `cp -r` commands, and Step 4's verification table are all inline with no external read dependency for execution (the copy-ops read from `.frameworks/marketing/templates/` at run time, which is documented as expected-possibly-empty, not a read-before-write dependency on this task's own authoring).
- **Internal coherence across the 14 blocks.** The registry's category ids (File 1) byte-match the six on-disk category files copied by Copy 1. Template comments reference routes (`init-subject`, `new-cycle`, `category-retrospective`, `synthesise-plan`, `marketing-framework`, `check`) consistently with the ids `.frameworks/marketing/routes.md` (mf-1-1's catalogue) establishes — cross-checked directly against `routes.md`'s route list and confirmed consistent, including the `check/` and `cycles/` skeleton split language that routes.md's init-subject entry independently corroborates.
- **Maintenance-note/backport contract on File 1** is present (lines 120–127): names mf-2-1/mf-3-1 as authoritative for final framework-id selection within the fixed 5/4/1/4/1/2 counts and states the same-task backport requirement.
- **Style** follows `.frameworks/marketing/references/communication-style.md` to the extent applicable to a procedural SKILL file: prose paragraphs are flowing, complete-sentence; the numbered/bulleted structure that does appear (Step 2's seven-item directory list, the Verification table, the Boundaries/Does-NOT-Do bullet lists) mirrors the brand donor's identical use of structured lists for procedural content — an established SKILL-file convention distinct from the report/documentation prose the style guide targets, not a deviation introduced here.
- **No invented mechanisms beyond spec + donor precedent** — every structural element traces to either a spec Data Models/Requirement bullet or an explicitly-cited donor-parity basis (schema-file-map rows 4–6, 14).

No qualitative issues found.

Phase Q: **pass**, no findings.

# Process Observations (non-blocking)

1. **Grep-scope ambiguity in the task prompt's Registry sub-check.** The prompt's literal instruction "`repeatable: true` appears exactly 2 times (`rg -c`)" reads as a whole-file grep, which actually returns 4 (2 actual registry entries at lines 220/262, plus 1 prose comment inside File 1's own YAML comment block at line 111 restating the rule, plus 1 restatement in the Step 4 verification-table prose at line 860). The contractually-relevant fact — exactly 2 registry *entries* carry `repeatable: true` — is correct and independently confirmed (see Cross-Source Schema Parity section). Recommend the prompt template disambiguate this as an entry-scoped count (e.g., `sed -n '<File-1-block-range>p' | rg -c '^    repeatable: true'`) per the Keyword-Grep-Semantics-Rubric pattern already documented in `templates/evaluator/prompt-markdown-only.md`, to prevent a future evaluator from mis-reading the unscoped 4-count as a failure.

# Verdict
verdict: pass
iteration: 1
