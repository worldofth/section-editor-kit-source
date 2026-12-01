# Generator Prompt — mf-1-3: init Route SKILL (Canonical Schema Authorship)

You are a generator authoring `.frameworks/marketing/routes/init/SKILL.md` — the marketing framework's project-scoped bootstrap route. This is the canonical-schema task of the spec: every schema the spec's Data Models section defines is realised here exactly once, inside the SKILL's inline template blocks, and every later phase is parity-audited against your output. Precision on key names, key order, and enum values is the load-bearing quality of this task.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to it.

## Step 1 — Read Context (batch at session start)

1. `generator/schema-file-map.md` (static context in this task folder) — the File-N inventory and verbatim schema quotes. Live files win over its quotes.
2. `.context/praxis/specs/marketing-framework/spec.md` — Data Models in full (your canonical schema source), Requirements 1 and 11, Acceptance Criterion 1, and the Architecture Overview.
3. `.frameworks/brand/routes/init/SKILL.md` — the full donor (720 lines). Its four-step anatomy is your structural template: Pre-Flight Idempotence Check → Create Directories → Write Scaffold Files and Copy Seed Content (inline "File N of M" blocks + recursive copy section) → Verification and Success Report. Read it in full before writing anything.
4. `.context/brand/templates/session.md` — the six-key appendix your session template modifies (the third key changes; see the schema map).
5. `.context/brand/frameworks/index.yaml` — the registry entry shape you extend with `repeatable`.
6. Predecessor handoffs (runtime read): `.context/praxis/specs/marketing-framework/tasks/mf-1-1/handoffs/generator-result-*.md` and `.../tasks/mf-1-2/handoffs/generator-result-*.md` (highest-numbered iterations). These tell you what actually landed — routes.md's route ids, the six category file ids — which your SKILL's prose and copy-ops must agree with. `ls .frameworks/marketing/templates/categories/` to confirm the six category files on disk. If a predecessor handoff is missing (task not yet passed), stop and flag in your handoff rather than authoring against assumptions.
7. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — output schemas.

## Deliverable — one file

`.frameworks/marketing/routes/init/SKILL.md`, with YAML frontmatter (`name`, `description` — confirm the field set against the brand donor) and the donor's four-step anatomy adapted to marketing's larger template surface (~14 inline files vs brand's 8).

### Step 1 of the SKILL — Pre-Flight Idempotence Check

Refusal is idempotence-only: if `.context/marketing/` exists and is non-empty, refuse with the two-way delete-or-hand-write message (mirror the donor's message shape: either delete the tree and re-run, or hand-edit the existing tree). The route takes NO subject argument and reads NO discovery state — the per-subject foundation gate lives in init-subject and the subject-scoped routes, never here (Requirement 1, Acceptance Criterion 1). An empty-but-present `.context/marketing/` directory proceeds (mirror the donor's handling).

### Step 2 of the SKILL — Create Directories

Create `frameworks/`, `questions/`, `categories/`, `templates/`, `config/`, `subjects/` under `.context/marketing/`. No `subjects/{id}/` content (init-subject's job), no cycle trees (new-cycle's job). Mirror the donor's empty-dir sentinel convention.

### Step 3 of the SKILL — Write Scaffold Files and Copy Seed Content

The 14 inline file blocks per the schema map, each a `### File N of 14 — <path>` heading followed by the complete file content in a fenced block, with explanatory comments inside the templates the way the donor does. Draft every schema against the spec's Data Models text with the spec open — not from memory, not from this prompt.

Non-negotiable schema facts (all verbatim-verified against the spec before you publish):

- **File 1 (registry)**: entry shape `{id, category, status, weight, repeatable, summary, file}`; six categories in canonical order; `total_frameworks: 17`; counts 5/4/1/4/1/2; `repeatable: true` ONLY on `channel-plan` and `campaign-plan`. Seed the 17 entries per the schema map's id decision, including the maintenance-note comment naming mf-2-1/mf-3-1 as authoritative for final ids with the backport contract.
- **File 3 (session template)**: six appendix keys in fixed order — `questions-deployed`, `lenses-touched`, `assumption-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`. `assumption-tags` entries carry `{decision, basis: evidence|assumption, revisit: first-quarterly}`. `provenance-citations` entries are keyed `foundation-section:` OR `discovery-session:` OR `brand-artefact:` — show all three key prefixes in the template's example entries (the spec's "two-namespace citation schema": the discovery namespace carries two prefixes, foundation sections and session artefacts; the brand namespace carries one). Do not name the brand key this replaces anywhere in your deliverable (the evaluator greps for it expecting zero hits).
- **Files 7–12**: cycle.yaml, kpis.yaml, calendar-piece, log, review-monthly, review-quarterly — keys, enums, and section headings exactly as the schema map quotes them. The quarterly review template carries `## Decisions` with the double-down/adjust/stop shape; the monthly does not.
- **Hyphenated YAML keys throughout** (Requirement 11): `cycle-id`, `horizon-months`, `grace-days`, `race-stage`, `kpi-id`, `seeded-from`, `hours-per-week`, `budget-per-month`, `derivative-of`. No underscored variants anywhere in the deliverable.

After the file blocks, the recursive copy section: the three `.frameworks/marketing/templates/{frameworks,questions,categories}/` → `.context/marketing/{frameworks,questions,categories}/` copies, with the donor-precedent prose noting the framework template directories are filled by the authoring phases and the route runs at project-bootstrap time.

### Step 4 of the SKILL — Verification and Success Report

Mirror the donor's verification table shape: per-directory and per-file existence checks, counts (17 registry entries, 6 categories, the templates/ file set), and the success report format.

## Cross-Source Schema Parity (layer 1 directive)

Every identifier below must agree byte-for-byte with its canonical source. After authoring, run `rg -F` for each against your deliverable and confirm presence; the evaluator re-runs these plus underscored-variant anti-findings.

| Identifier set | Canonical source |
|---|---|
| Six category ids, canonical order | Spec Data Models registry bullet (and mf-1-2's six files on disk) |
| Six appendix keys, fixed order | Spec Data Models session-appendix bullet |
| Three provenance citation key prefixes (`foundation-section:`, `discovery-session:`, `brand-artefact:`) — the spec calls this the "two-namespace citation schema": two upstream namespaces (discovery, brand) realised as three key prefixes | Spec Data Models session-appendix bullet |
| cycle.yaml key set incl. `cadences` sub-keys and grace-day values (3/7/14) | Spec Data Models cycle.yaml bullet |
| kpis.yaml key set + `race-stage` enum (reach\|act\|convert\|engage) + `type` enum | Spec Data Models kpis.yaml bullet |
| Calendar `status` enum (idea\|planned\|draft\|review\|scheduled\|published\|killed) | Spec Data Models calendar bullet |
| Review sections (`## Facts`, `## What worked`, `## What didn't`, `## Changes`, `## Top 3 priorities`, quarterly `## Decisions`) | Spec Data Models review bullet |
| Session filename grammar `{framework-id}[--{instance-id}]-v{n}.md` | Spec Data Models tree + Requirement 3 |
| plan.md section list (objectives, strategy summary, channel roles, quarterly themes, campaign calendar, capacity allocation, review schedule) | Spec Requirement 7 |

## Portability Directive (three-layered-portability-discipline, layer 1)

The SKILL ships across projects. Zero authoring-project identifiers: no `sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, `wce-config`, no project tooling (`npm run`, `make …`, Docker, WordPress domains). Subject placeholders are `{subject-id}` or invented neutral names. The brand donor is your layer-2 clean placeholder source. Example entries inside inline templates (e.g., a sample kpi row, a sample calendar piece) use neutral invented content, never this project's real channels, domains, or subjects.

## Acceptance Reasoning Enumeration (two-pass-acceptance-audit)

Your `handoffs/generator-result-N.md` MUST include an Acceptance Reasoning section with **one sub-block per inline file (14)** plus one for the directory step and one for the copy-ops section. Each sub-block states: the criterion (which Data Models bullet or donor shape the file realises), where it is verifiable (the `### File N of 14` heading), and the exact on-disk facts (key names in order, enum values, entry counts). Boilerplate ("all schemas match") is the audited failure mode — be enumerable. Pre-publish verification: for every numeric or verbatim claim in a sub-block, re-grep the deliverable (`rg -c '^### File '` must match your claimed count; `rg -F` each claimed key) and correct the prose before publishing if a count slips.

## Boundaries

You author ONLY `.frameworks/marketing/routes/init/SKILL.md`. You do NOT run the init route — `.context/marketing/` must NOT exist when you finish. You do not edit mf-1-1's or mf-1-2's deliverables (if a predecessor file contradicts the spec, flag in your handoff rather than fixing). You do not author other routes. No tests, no progress entries, no status updates, no state-changing git commands, no sub-agents.

## Output Format

Write your result per `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed, deviations (the file count is a pre-identified likely deviation site — a justified count change is recordable, not hidden), the Acceptance Reasoning section above, and Lessons applied enumerating by id verbatim: `cross-source-schema-parity` (cite the parity table walk and the per-identifier self-greps), `three-layered-portability-discipline` (cite the placeholder choices), `two-pass-acceptance-audit` (cite the enumeration structure of your Acceptance Reasoning). Then write `handoffs/process-reflection-generator.md` per the process-reflection template — friction only.
