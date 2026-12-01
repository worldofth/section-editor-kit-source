# Schema-to-File Map — mf-1-3 Static Context

This briefing maps each of the init SKILL's inline "File N of 14" blocks to its canonical schema source in the spec's Data Models section (`.context/praxis/specs/marketing-framework/spec.md`). Quotes below are verbatim from the spec at task-creation time. **Live files win**: if a quote disagrees with the live spec when you read it, the live spec is authoritative and this briefing has drifted — note it in your handoff.

The spec's own framing: "Key schemas (canonical versions authored once in Phase 1 templates; the schema-parity discipline applies — any drift between init templates, runner contract, and retrospective reads is a finding)".

## File inventory (14 inline files)

| # | Scaffolded path (under `.context/marketing/`) | Canonical schema source |
|---|---|---|
| 1 | `frameworks/index.yaml` (seeded registry) | Spec Data Models "Registry entry" bullet |
| 2 | `templates/framework-detail.md` | Spec Data Models "Framework definition" bullet |
| 3 | `templates/session.md` | Spec Data Models "Session artefact appendix" bullet |
| 4 | `templates/category-synthesis.md` | Brand donor File 3 shape, adapted (no spec bullet — brand-parity) |
| 5 | `templates/questions-index.yaml` | Brand donor File 5 shape, adapted (brand-parity) |
| 6 | `templates/question-detail.md` | Brand donor File 6 shape, adapted (brand-parity) |
| 7 | `templates/cycle.yaml` | Spec Data Models "cycle.yaml" bullet |
| 8 | `templates/kpis.yaml` | Spec Data Models "kpis.yaml" bullet |
| 9 | `templates/calendar-piece.md` | Spec Data Models "Calendar piece frontmatter" bullet |
| 10 | `templates/log.md` | Spec Data Models "Log entry" bullet |
| 11 | `templates/review-monthly.md` | Spec Data Models "Review files" bullet |
| 12 | `templates/review-quarterly.md` | Spec Data Models "Review files" bullet (+ `## Decisions`) |
| 13 | `templates/plan.md` | Spec Requirement 7 (plan.md section list) |
| 14 | `config/preferences.yaml` | Brand donor preferences shape, adapted (brand-parity) |

The ordering above is a suggested sequence (registry and shape docs first, cycle-scoped artefact templates second, config last); reorder if the donor's flow argues otherwise, but the SET is the contract. The spec's Data Models tree comment enumerates the full `templates/` set (session, framework-detail, category-synthesis, questions-index, question-detail, calendar-piece, log, reviews monthly+quarterly, cycle, kpis, plan — twelve files once reviews splits in two) and agrees with rows 2–13 of this inventory; rows 1 and 14 (`frameworks/index.yaml`, `config/preferences.yaml`) sit outside `templates/` and appear as their own tree paths. The plan's mf-1-3 task description remains authoritative for the 14-file inventory. The plan pre-identifies the file COUNT as a likely deviation site; a justified count change is a recordable deviation, not a failure.

## Verbatim schema quotes (spec Data Models)

**Registry entry** (File 1):

> **Registry entry** (`frameworks/index.yaml`): `{id, category, status, weight, repeatable, summary, file}` — `repeatable: true` only on channel-plan and campaign-plan. Six categories in order: `situation-objectives, strategy, channel-plans, content-system, campaigns, measurement`; counts 5/4/1/4/1/2.

**Framework definition** (File 2):

> **Framework definition** (`frameworks/{id}.md`): H1 + `## Purpose` + `## Coverage map` + `## Facilitator notes` + `## Consumes` (upstream inputs with verified paths and hard/soft gate posture) + `## Primary sources`. All per-framework variance — including capacity thresholds, RACE tagging rules, and web-research affordances — lives in Facilitator notes; the runner body carries zero category- or framework-conditional branching.

**Session artefact appendix** (File 3) — the six keys, order fixed:

> **Session artefact appendix** (six keys, brand-parity, order fixed): `questions-deployed`, `lenses-touched`, `logic-treatment-tags` replaced by `assumption-tags` (cycle-one epistemic tagging: each entry `{decision, basis: evidence|assumption, revisit: first-quarterly}`), `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`. Extended provenance vocabulary: entries keyed `foundation-section:` (discovery foundation H2 title), `discovery-session:` (session artefact filename), or `brand-artefact:` (bundle file or brand session filename) — the two-namespace citation schema the deferred `marketing-impact` route will consume.

So the six keys in the marketing session template's YAML appendix, in order: `questions-deployed`, `lenses-touched`, `assumption-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`. Terminology note: the spec's "two-namespace citation schema" names the two upstream framework namespaces (discovery, brand); they are realised as THREE citation key prefixes (`foundation-section:` and `discovery-session:` both belong to the discovery namespace; `brand-artefact:` to the brand namespace). Both phrasings refer to the same construct — the parity contract is the three-prefix set. The brand donor (`.context/brand/templates/session.md`) carries the prior shape — mirror its structure but do NOT carry over the replaced third key; do not name the replaced brand key anywhere in your deliverable (the evaluator runs a zero-hit grep for it — describe the change as "the third key carries assumption tags" if you need to reference it).

**cycle.yaml** (File 7):

> **cycle.yaml**: `cycle-id`, `horizon-months` (6|12), `start-date`, `end-date`, `status` (active|closed), `capacity` (`hours-per-week`, `budget-per-month`, notes), `cadences` (`log: {due: weekly, grace-days: 3}`, `monthly-review: {due: monthly, grace-days: 7}`, `quarterly-review: {due: quarterly, grace-days: 14}`), `seeded-from` (prior cycle-id or `none`).

**kpis.yaml** (File 8):

> **kpis.yaml**: per objective: `{kpi-id, objective, race-stage (reach|act|convert|engage), type (business-impact|engagement), source, target, baseline}`. Written by workshop 1e; referenced by 6a and the review routes; never redefined downstream.

**Calendar piece frontmatter** (File 9):

> **Calendar piece frontmatter**: `title`, `status` (idea|planned|draft|review|scheduled|published|killed), `publish` (ISO date), `channel`, `race-stage`, `pillar`; optional `campaign`, `derivative-of`. Required-field minimalism keeps entry conversational.

**Log entry** (File 10):

> **Log entry**: `## YYYY-MM-DD` heading + `- key: text` one-line records (`published:`, `drafted:`, `note:`, `referral-touch:` …) inside `logs/{YYYY-MM}.md`.

**Review files** (Files 11–12):

> **Review files**: frontmatter `period`, `completed` (set when the human finishes — absence marks a stub), `rating` (1–10); body sections: agent-pre-filled `## Facts`, then human judgment sections (`## What worked`, `## What didn't`, `## Changes`, `## Top 3 priorities`; quarterly adds `## Decisions` with explicit double-down/adjust/stop per channel and pillar, structured to answer Category 1's questions directly).

**plan.md** (File 13) — from Requirement 7:

> `/marketing synthesise-plan {subject-id}` mechanically derives `cycles/{cycle-id}/plan.md` (~2 pages: objectives, strategy summary, channel roles, quarterly themes, campaign calendar, capacity allocation, review schedule) from session artefacts and syntheses. Regenerated, never hand-edited; provenance headers walkable back to sessions.

## Directory tree (Step 2 of the init SKILL)

From the spec's Data Models tree, init creates under `.context/marketing/`: `frameworks/`, `questions/`, `categories/`, `templates/`, `config/`, and an empty `subjects/` directory. Init does NOT create any `subjects/{subject-id}/` content (init-subject's job) and does NOT create any `cycles/{cycle-id}/` content (new-cycle's job). Mirror the donor's directory-creation step shape including any empty-dir sentinel convention it uses.

## Recursive copy operations (Step 3, after the inline files)

Copy seed content from the portable framework tree into the context tree:

- `.frameworks/marketing/templates/frameworks/` → `.context/marketing/frameworks/` (17 definition files; authored by Phases 2–3)
- `.frameworks/marketing/templates/questions/` → `.context/marketing/questions/` (per-framework corpora; authored by Phases 2–3)
- `.frameworks/marketing/templates/categories/` → `.context/marketing/categories/` (6 category files; authored by mf-1-2)

At YOUR authoring time only the categories directory exists (if mf-1-2 has landed). This is fine and is the brand precedent: the init SKILL runs at project-bootstrap time, after all phases complete, so it references the paths without requiring them to exist now. State this in the SKILL's prose the way the brand donor does.

## Registry seeding (File 1) — the id decision

The registry template embeds `total_frameworks: 17`, the six categories in canonical order, the documented entry shape, and 17 seed entries at counts 5/4/1/4/1/2. Spec-anchored facts: `channel-plan` and `campaign-plan` are the ONLY two entries with `repeatable: true` (each is its category's single framework); Category 1 contains workshops the spec anchors as 1b (competitor & landscape scan — live web research), 1d (capacity envelope), 1e (KPI definition writing `kpis.yaml`); Category 6 contains 6a (measurement setup referencing — never redefining — `kpis.yaml`). The remaining ids are YOURS to propose from the spec's category descriptions, kebab-case, with one-line summaries. Record in the SKILL (as a maintenance note comment in File 1) and in your handoff: **mf-2-1 and mf-3-1 are authoritative for final id selection within the fixed counts; any id they change must be backported to this File 1 in the same task and recorded as a deviation.** The entry SHAPE and counts are canonical here and are not renegotiable downstream.
