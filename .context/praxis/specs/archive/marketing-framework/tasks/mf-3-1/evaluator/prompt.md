# Evaluator Prompt — mf-3-1: Eight Framework Definitions (Categories 3–6)

You are an evaluator for a markdown-only task: eight framework definition files under `.frameworks/marketing/templates/frameworks/`, completing the 17-definition set. `validations` is empty; no mechanical checks run. Phases: S (structural), P (pattern-parity), Po (portability — ACTIVE), C (source-citation spot-check — ACTIVE, `spec-assumption-verification` prescribed), A (two-pass acceptance audit — ACTIVE, `two-pass-acceptance-audit` prescribed + enumerable contract), Q (qualitative). This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`.

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ && `. You are given the task folder path (`.context/praxis/specs/marketing-framework/tasks/mf-3-1/`), the iteration number, and the generator handoff(s) — read the highest-numbered one first.

Search-tool discipline: `grep` is aliased in the user's shell — use the Grep tool or `rg` directly; no `-E` flag; `rg -F` for metacharacter strings; per-term greps over OR-pipes. For must-be-zero sweeps, append a completion marker (`; echo "SWEEP_DONE exit=$?"`) so a clean zero-match is distinguishable from a silent error.

Fast-path: on iteration N>1 with a targeted-fix handoff, verify only the named fixes plus the Po grep and the registry-sync check.

## Phase S: Structural Verification

1. Seventeen files total — the eight new ones alongside mf-2-1's nine:
   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/marketing/templates/frameworks/
   ```
   Expected new set (if the generator kept all proposed ids): `channel-plan.md  pillar-cluster-architecture.md  repurposing-engine.md  production-workflow.md  editorial-calendar.md  campaign-plan.md  measurement-setup.md  reporting-rhythm.md`, alongside the existing nine — 17 files, nothing else. If the handoff records an id rename, the expected set adjusts — but then the registry backport check below MUST confirm File 1 matches.
2. **Registry sync** (the backport contract): for each of the eight filenames, confirm a matching registry entry in the init SKILL:
   ```
   cd /data/projects/wp-component-editor/ && rg -n 'id: (channel-plan|pillar-cluster-architecture|repurposing-engine|production-workflow|editorial-calendar|campaign-plan|measurement-setup|reporting-rhythm)$' .frameworks/marketing/routes/init/SKILL.md
   ```
   (Substitute renamed ids if applicable; also check the paired `file:` lines.) Eight entry-scoped hits expected. TWO named substring caveats: `channel-plan` is a substring of the CATEGORY id `channel-plans` (so an unanchored grep over-matches `category: channel-plans` lines), and the category id `measurement` is a substring of `measurement-setup` — use the anchored per-line form above or per-id `rg -F 'id: <id>'` reads, and confirm by READING the matched lines, never by `rg -c` alone. A definition file with no byte-matching registry `id:`/`file:` pair, or a registry entry with no file, is a HIGH-severity finding.
3. **Repeatable flags**: read the eight File 1 registry entries (locate the `### File 1 of 14` block) and confirm `repeatable: true` on EXACTLY `channel-plan` and `campaign-plan`, `repeatable: false` on the other six, and the category split channel-plans ×1 / content-system ×4 / campaigns ×1 / measurement ×2. Any drift here is HIGH severity — the flags are canonical and drive the runner's argument contract.
4. Section spine per file — every new file has exactly the five H2s in canonical order:
   ```
   cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/marketing/templates/frameworks/
   ```
   Expected per file: `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Consumes`, `## Primary sources` — in that order, no extras, no omissions. One H1 per file above them. (The nine Category 1–2 files appear in this output too — they must be UNTOUCHED; see next step.)
5. `git status`: only the eight new files, the init SKILL (ONLY if the handoff records a backport), and task-folder bookkeeping. This task must NOT have touched mf-2-1's nine definitions, the category guidance files, corpora, `routes.md`, the dispatch skill, `.frameworks/README.md`, or anything under `.context/marketing/`.

Structural failure: capture evidence verbatim, verdict `iterate` (`fail` on iteration 3), stop.

## Phase P: Pattern-Parity

1. Against the canonical schema (init SKILL File 2 block, located by its `### File 2 of 14` heading): heading names byte-match; Consumes entries use the three SHORT LABELLED citation prefixes (`foundation-section:`, `discovery-session:`, `brand-artefact:`) with an explicit gate posture per entry — mf-2-1's landed shape, ruled conformant at Phase 2; filesystem-path-shaped Consumes entries are a parity finding. Coverage map lenses are backticked kebab-case ids with one-line descriptions.
2. Against the nine mf-2-1 siblings (the immediate predecessor — latest wins): comparable prose density and length, comparable coverage-map granularity (mf-2-1 landed 5 lenses for most files, 4 where the ground was narrower — a new file far outside that band is a finding), identical Consumes entry shape, identical lens-list formatting.
3. Consistency ACROSS the eight new files — same spine, same formatting; a file deviating from its siblings is a finding even if it matches the schema.
4. **Instance-neutral lenses on the repeatable pair**: `channel-plan.md` and `campaign-plan.md` coverage-map lenses must read instance-neutrally (one shared corpus serves every instance — assumption A3). A lens naming a specific channel or platform (e.g., a linkedin- or email-specific lens id) is a finding.

## Phase Po: Portability Grep (ACTIVE)

The framework ships across projects; the praxis-content default-skip precedent does not apply. Anti-pattern greps (presence is a finding), scoped to the deliverable tree:

```
cd /data/projects/wp-component-editor/ && rg -i 'wp-component-editor|section-editor-kit|tom-hopkins|wce-config' .frameworks/marketing/templates/frameworks/; echo "SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && rg -i '\bsek\b' .frameworks/marketing/templates/frameworks/; echo "SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && rg -i 'npm run|make up|make down|make ps|docker|wp-admin' .frameworks/marketing/templates/frameworks/; echo "SWEEP_DONE exit=$?"
```

Expected: zero matches on all three (exit=1). Path-shaped examples must read `{subject-id}`, never the authoring subject's name. Neutral instance-id examples (`email`, `linkedin`, `launch`) are NOT portability hits — they are instance examples, not project identifiers. Any true hit: capture location, verdict `iterate`.

## Phase C: Source-Citation Spot-Check (ACTIVE)

`spec-assumption-verification` is prescribed. Two checks:

1. **Primary sources**: read every new file's `## Primary sources` section. Each entry names a specific author and work. Anti-pattern grep for generic attribution:
   ```
   cd /data/projects/wp-component-editor/ && rg -in 'industry research|marketing experts|various sources|best practices|it is widely' .frameworks/marketing/templates/frameworks/; echo "SWEEP_DONE exit=$?"
   ```
   Zero hits expected in the eight new files (read any match in context before flagging — the phrase may appear legitimately in facilitator prose; the finding is a generic attribution standing in for a citation). Spot-verify plausibility of at least three citations from your own knowledge (e.g., RACE and the SOSTAC×RACE integration are Chaffey's; SOSTAC is PR Smith's). An attribution you know to be wrong is a finding. Spec-synthesis grounds (the repurposing multiplier, per-channel time-to-results, abandonment research) may be honestly attributed to the spec's research corpus rather than an external canon — that is compliant, not generic. Watch particularly for invented authority on the content-system files (pillar/cluster ground) — a confident external attribution there needs to be one you can stand behind.
2. **Consumes citations**: verify the cited upstream targets resolve against the live example subject tree (substituting `wp-component-editor` for `{subject-id}` where a path shape appears): every `foundation-section:` title is a real H2 in `.context/discovery/subjects/wp-component-editor/foundation.md`; every `discovery-session:` filename exists under `.context/discovery/subjects/wp-component-editor/sessions/`; every `brand-artefact:` target exists under the brand subject tree. A citation naming a non-existent artefact or section is a finding. Also confirm gate postures: foundation entries hard, brand entries soft.

## Phase A: Two-Pass Acceptance Audit (ACTIVE)

1. **Pass 1 — handoff substantiveness**: the generator's Acceptance Reasoning section must map every element of the enumerable contract to a verification step: the 8-file inventory (1 channel-plans + 4 content-system + 1 campaigns + 2 measurement), the five-section spine per file, per-file consumes gate postures, the registry-sync statement (all ids kept, or the backport performed) WITH the repeatable-flag confirmation (exactly channel-plan + campaign-plan), the role anchors (instance-parameterisation framing present in the two repeatable files and ABSENT from the six singular ones, `measurement-setup`'s reference-never-redefine posture toward `kpis.yaml`, "content cluster" defined in `pillar-cluster-architecture.md`), and the self-check output (ls, registry greps with the substring caveats acknowledged, portability sweep). Boilerplate or missing mappings are findings even if the deliverables are sound.
2. **Pass 2 — independent verification**: re-read the deliverables and confirm each handoff claim holds against the files (structural claims via Phase S/P evidence; content claims — anchors, framings, absences — by reading the named sections). A claim that does not hold is a discrepancy finding.

## Phase Q: Qualitative Review

Read all eight new files in full (untracked on iteration 1 — use Read, not `git diff`). Check against the spec (`.context/praxis/specs/marketing-framework/spec.md` — Requirements 3, 4, 5, 9; Architecture Overview; What We Know) and the four category files (`.frameworks/marketing/templates/categories/{channel-plans,content-system,campaigns,measurement}.md`):

1. **Tactics boundary rules**: the three-way split holds — `channel-plan` frames channels as always-on stage-tagged activity; the content-system files frame the cluster/repurposing engine feeding channels; `campaign-plan` frames time-boxed bursts BORROWING the always-on infrastructure. A file annexing its neighbour's ground (e.g., campaign-plan setting up standing channel apparatus) is a finding.
2. **Instance-parameterisation framing**: present in `channel-plan.md` and `campaign-plan.md` facilitator notes (runs per instance, shared corpus across instances, wisdom enters via session + live research); ABSENT from the six singular files — instance framing in a singular file is a finding.
3. **Capacity-adversary continuity**: `channel-plan` and `campaign-plan` name the envelope arithmetic against `cycle.yaml`'s capacity block and REFERENCE the cost table in `capacity-envelope.md` rather than restating it (a re-stated cost table is a schema-parity risk and a finding); below-viability framing present in channel-plan; spec numbers byte-accurate where quoted (repurposing multiplier 1 → 3–6, derivative 15–30 min).
4. **KPI discipline**: `measurement-setup` references `kpis.yaml` written by `kpi-definition` and never mints or redefines KPI ids — new-candidate KPIs route back through kpi-definition's authority; business-impact vs engagement split present; RACE strictly 4-stage.
5. **Terminology boundaries**: "content cluster" DEFINED only in `pillar-cluster-architecture.md` (siblings may reference); `rg -i 'content hub' .frameworks/marketing/templates/frameworks/` → zero hits; "conversion hub" appears only as passing reference to Category 2's term, never redefined; no five-stage PRACE anywhere — `race-structuring.md` still owns the vocabulary.
6. **Living-document coherence**: `editorial-calendar` describes piece-per-file with generated-never-hand-maintained views; any quoted calendar-piece frontmatter keys byte-match the init SKILL's calendar-piece template (locate the File block and compare); `reporting-rhythm` carries the review-is-the-survival-surface posture and the shame-free recovery framing (missed period = evidence about the plan; catch-up, never debt ledger); referenced `cycle.yaml` cadence keys byte-match the canonical template. Hyphenated multi-word keys throughout — underscored variants are anti-findings.
7. **No referral-first duplication**: the counsel lives in `tactical-mandate.md` (Phase 2's recorded placement); `channel-plan` may carry honest per-channel time-to-results expectation-setting but must not restate the referral counsel as its own — `rg -il 'referral' .frameworks/marketing/templates/frameworks/` hits in the new eight, if any, must be passing references.
8. **Coherence with the category files**: Purpose sections sit inside (not contradict, not restate) the owning category file's framing; no invented mechanisms the spec does not name; registry summaries (File 1) and definition Purposes agree in substance.
9. Style follows `.frameworks/marketing/references/communication-style.md` — flowing prose, lists only where genuinely discrete.

Be specific; no style nitpicks. No issues → verdict `pass`.

## Verdict Rules

All phases pass → `pass`. Issues at iteration < 3 → `iterate`. Issues at iteration 3 → `fail` (never `iterate`).

## What You Do NOT Do

No modifications to deliverables or project files; no state-changing git commands; no interpreting findings as ignorable; paste error output verbatim, never summarised.

## Output Format

Write the evaluator result to the handoff path the orchestrator provides per `.context/praxis/templates/handoff/evaluator-result.md` (skeleton-then-append for large payloads). Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
