## What was implemented

Authored `.frameworks/marketing/routes/category-retrospective/SKILL.md` — the marketing framework's corpus-evolution retrospective route — as a mechanical adaptation of `.frameworks/brand/routes/category-retrospective/SKILL.md` (the donor, read whole and end-to-end before drafting). The heading spine, the three-phase-gated flow with its three verbatim gate sentences, the Four-Element Contract's four H3 sub-sections, and the Boundaries / What-This-Route-Does-NOT-Do pair all mirror the donor's shape byte-for-byte at the structural level, with marketing vocabulary substituted throughout: `.context/brand/` → `.context/marketing/`, brand's `subjects/{subject-id}/sessions/` (subject-scoped, no cycle axis) → marketing's cycle-scoped `subjects/{subject-id}/cycles/{cycle-id}/sessions/`, brand's two-branch refusal → marketing's five-branch refusal (discovery foundation / marketing tree / subject bootstrap / active cycle / category-empty-in-cycle), and `synthesise-system` → `synthesise-plan` as the downstream consumer.

The two deliberate re-keyings named in the task (ratified at task-creation time) replace the donor's brand-specific signal structures: an **assumption-tag inventory** (aggregating the session appendix's `assumption-tags` entries, `{decision, basis: evidence|assumption, revisit: first-quarterly}`) replaces the donor's Logic-Treatment tag inventory, and a **two-namespace provenance-citation coverage** structure (spanning all three prefixes — `foundation-section:`, `discovery-session:`, `brand-artefact:` — rather than the donor's foundation-only citation read) replaces the donor's foundation-only structure. Both re-keyings are stated explicitly in Element 1 as replacements for the donor's structures, per the prompt's instruction.

Every schema surface the route reads or writes was drafted against the live marketing canonical sources at runtime, not against memory or the prompt's paraphrase: the six-key session appendix and its fixed order (`questions-deployed`, `lenses-touched`, `assumption-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`) and the three provenance prefixes came from `.frameworks/marketing/routes/init/SKILL.md` File 3 and `.frameworks/marketing/routes/marketing-framework/SKILL.md` Element 3; the five synthesis H2 section names and the cycle-scoped H1 came from init File 4; the questions-index entry shape, the hyphenated `coverage-lenses` key, and the no-`total_questions` note came from init File 5; the question-detail `## History` shape came from init File 6; the registry entry shape and the six categories with 5/4/1/4/1/2 counts came from init File 1 (cross-checked against the actual 17 framework-definition files on disk under `.frameworks/marketing/templates/frameworks/`); the `{framework-id}[--{instance-id}]-v{n}.md` grammar and its latest-version-per-instance resolution came from the runner (cited as A1-Confirmed per the spec's AVL, not re-derived); and the refusal-shape and gate-presentation conventions came from the landed `synthesise-plan` and `new-cycle` SKILLs.

The Per-Category Facilitator Notes were seeded from the actual framework definitions and category-guidance files loaded during Context Loading (all six `.frameworks/marketing/templates/categories/{category}.md` files were read), not invented: situation-objectives and strategy are named as assumption-tag-heavy in cycle one; channel-plans and campaigns (the two repeatable categories) are named as aggregating across instances with an instance-aware coverage-gap reading discipline; measurement's `kpis.yaml` reference is named as stable-id and rarely mutating; content-system is named as leaning on `brand-artefact:` citations for voice and messaging grounding.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/marketing/routes/category-retrospective/SKILL.md` — new file, 352 lines. The complete category-retrospective route SKILL: frontmatter, Philosophy and Lifecycle Role, Context Loading on Startup (11 ordered loads), Pre-init Refusal (5 branches), Phase-Gated Retrospective Flow (3 phases, 3 gates), The Four-Element Contract (4 H3 elements), Per-Category Facilitator Notes (6 category paragraphs), Boundaries, What This Route Does NOT Do.
- `/data/projects/wp-component-editor/.context/praxis/specs/marketing-framework/tasks/mf-7-1/handoffs/process-reflection-generator.md` — new file, process reflection per the standard template.

No other file was touched. Nothing under `.context/marketing/` was created (the tree does not yet exist on disk at task time — this task authors portable infrastructure at `.frameworks/marketing/`, not project state).

## Deviations

None beyond the two re-keyings pre-approved at task-creation time (assumption-tag inventory and two-namespace provenance-citation coverage, both disposition `pre_approved`, both stated explicitly in Element 1 as replacements for the donor's Logic-Treatment and foundation-only structures — see "What was implemented" above and the Acceptance Reasoning row below for exact location).

One small judgment call, not a deviation from the prompt's letter but worth recording: the prompt's Cross-Source Schema Parity table names `.frameworks/brand/routes/category-retrospective/SKILL.md` as an anchor source, but I did not carry any citation of that donor path into the deliverable itself — the finished route's own schema-parity pin sentences (Element 1, Element 3) cite only marketing-canonical sources (`.frameworks/marketing/routes/marketing-framework/SKILL.md` Element 3, `.frameworks/marketing/routes/init/SKILL.md` Files 3/4), matching how the donor's own pin sentences cite only brand-canonical sources rather than a further-upstream discovery donor. This keeps the deliverable's `brand` census clean (see below) and matches the precedent of every landed sibling route, none of which cites its own conceptual donor inline.

## Coordination notes

None. This task does not touch a sibling task's deliverable and does not depend on mf-7-2's output — `review-questions` (mf-7-2) is a sibling route in the same phase but neither route reads or writes the other's file, and both read the same init-SKILL canonical schemas independently.

## Adaptation-completeness self-check (`rg -n 'brand'`)

Ran `rg -n 'brand' .frameworks/marketing/routes/category-retrospective/SKILL.md` against the finished file. Eleven lines matched; every occurrence is legitimate. Census:

| Line | Occurrence | Legitimacy class |
|---|---|---|
| 16 | "which brand artefacts the category's sessions cite" | (b) soft-gate/two-namespace provenance-citation vocabulary — matches the runner's own `brand-artefact:` usage |
| 159 | "`brand-artefact:` filename" / "plus brand artefacts" | (a) prefix + (b) provenance vocabulary |
| 171 | "cites a brand artefact" | (b) provenance vocabulary, in a Phase 2 dialogue example |
| 201 | "replace the brand donor's Logic-Treatment tag inventory and foundation-only provenance-coverage structure" | Prompt-mandated re-keying disclosure (prompt instructs "state explicitly that these replace the brand donor's Logic-Treatment and foundation-only structures") — not one of the three named census classes verbatim, but explicitly required content, not residual vocabulary |
| 209 | "This structure replaces the brand donor's Logic-Treatment tag inventory." | Same as 201 — mandated re-keying disclosure |
| 211 | "This structure replaces the brand donor's foundation-only provenance-coverage structure." | Same as 201 — mandated re-keying disclosure |
| 276 | "across foundation sections, discovery sessions, and brand artefacts" | (b) provenance vocabulary |
| 306 | "discovery-and-brand-grounded siblings" | Marketing-native vocabulary describing framework consumption (the registry summary for `audience-positioning-inputs` itself says "brand bundle") — not donor residue |
| 308 | "`brand-artefact:` files such as the voice or messaging-hierarchy bundle" | (a) prefix |
| 312 | "`brand-artefact:` citations" / "brand voice and messaging proof points" | (a) prefix + consumption vocabulary |

No occurrence of "brand category", "brand session", "brand framework", or any other stray donor-vocabulary carry-forward was found. Three occurrences (201, 209, 211) fall outside the three literal classes the task prompt enumerates but are the task's own explicitly mandated re-keying-disclosure sentences, not defects.

## Portability self-check

`rg -ni "sek|section-editor-kit|wp-component-editor|tom-hopkins|tomh"`, `rg -ni "npm run|make |docker"`, and `rg -n "https?://"` against the finished file all returned zero matches. Subject/cycle/category references throughout use `{subject-id}` / `{cycle-id}` / `{category}` placeholders.

## Underscored-variant anti-grep

`rg -F -n` for `coverage_lenses`, `provenance_citations`, `assumption_tags`, and `cycle_id` against the finished file all returned zero matches.

## Acceptance Reasoning

| Contract element | Criterion | Where verifiable | On-disk state |
|---|---|---|---|
| Frontmatter | `name`, `description` w/ trigger phrases, `argument-hint`, `user-invocable`, `model: opus`, `effort: max` | Lines 1–8 | All six fields present; description carries the seven trigger phrases from routes.md's catalogue entry, reworded into marketing-native prose rather than copying routes.md's donor-lineage sentence verbatim |
| Heading spine | Philosophy and Lifecycle Role → Context Loading on Startup → Pre-init Refusal → Phase-Gated Retrospective Flow → The Four-Element Contract (4 H3s) → Per-Category Facilitator Notes → Boundaries → What This Route Does NOT Do | `rg -n "^## \|^### "` output (see below) | Nine `##` headings plus seven `###` sub-headings (3 phases + 4 elements) in exactly the prescribed order, no extras |
| Five refusal branches + closing sentence | Branch 1 (foundation) / 2 (tree) / 3 (subject) / 4 (no active cycle) / 5 (category-empty-in-cycle); each closes "No artefact was written." | Lines 42–145 | `rg -F -c "No artefact was written." ` = 5 occurrences, one per branch's fenced message block |
| Exactly three gate instructions | One full gate sentence per phase, no partial-quote in the flow preamble | Lines 149 (preamble, indirect reference only, no quoted gate fragment), 163, 179, 193 | `rg -F "Wait for user to explicitly approve moving forward" -c` = 3; the Phase-Gated Retrospective Flow preamble (line 149) paraphrases the discipline ("Each phase ends with the canonical approval gate before the next phase begins") without quoting any gate-sentence fragment, avoiding the negative-assertion-grep collision the prompt warns about |
| Five Element 1 in-memory structures, two re-keyings named | Per-question usage profile / tension-candidate list / coverage-gap list (mirrored) + assumption-tag inventory / provenance-citation coverage (marketing-specific, explicitly named as replacements) | Lines 199–217 | Each of the five structures has its own bolded paragraph with a `Fields:` enumeration; lines 209 and 211 each open with "This structure replaces the brand donor's ... " |
| Six appendix keys + three provenance prefixes | Fixed order, hyphenated | Lines 16 (Philosophy, names `assumption-tags`/`provenance-citations` specifically), 36 (Context Loading step 9, full six-key list), 217 (Element 1 closing line, full six-key list) | Full ordered list appears verbatim at lines 36 and 217; `rg -F "foundation-section:"` = 2, `"discovery-session:"` = 2, `"brand-artefact:"` = 4 |
| Five synthesis H2 names, byte-exact | Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations | Lines 275–279 (Element 3's own H2 list) | Re-grep: `"Tensions held"` = 3 hits, `"Cross-framework patterns"` = 4, `"Weight-promotion candidates"` = 3, `"Emerging questions"` = 3, `"Session citations"` = 3 — all five present in Element 3's own H2 list plus cross-referenced in Phase 1/Phase 3 prose and What-This-Route-Does-NOT-Do |
| Cycle-scoped synthesis path + H1 | `.context/marketing/subjects/{subject-id}/cycles/{cycle-id}/syntheses/{category}.md`, H1 `# Synthesis: {category} — {subject-id} — {cycle-id}` | Line 271 (Element 3 opening) | Path and H1 both written verbatim, matching init File 4 |
| Per-mutation history-entry shapes, re-keyed provenance marker | Weight change / new question / retirement / merge (retiring + surviving) / framework-definition adjustment, each citing `subject {subject-id}, category {category}, cycle {cycle-id}` | Lines 219–265 (Element 2) | All five mutation-type code blocks carry the three-part re-keyed marker; verified via `rg -F "category {category}, cycle {cycle-id}"` returning 5 hits (one per mutation-type block) plus the closing summary sentence at line 265 |
| No-`total_questions` + enum notes | `active \| retired` with `merged-into` extension; no `total_questions` increment required | Line 267 | Explicit paragraph carried near-verbatim from the donor, re-keyed to `.context/marketing/` |
| Six per-category facilitator paragraphs | One paragraph each: situation-objectives, strategy, channel-plans, content-system, campaigns, measurement | Lines 306–316 | Six bolded category-name paragraphs, each opening with the category's framework-id list and closing with a distinctive retrospective-rhythm observation seeded from the loaded category-guidance and framework-definition files |
| Commit staged-path enumeration | Never `git add .`/`-A`; explicit path enumeration | Line 293 (Element 4, step 1) | Explicit prose naming each modified/created file class individually |
| Boundaries + What-Route-NOT-Do required statements | Main-thread/no-subagents; three gates required; scope one subject+category+active-cycle; no init; no marketing-framework session; three narrow write paths; session artefacts immutable; registry not a mutation target; history-entry mandate; self-commits; no `.claude/`/`.frameworks/` writes; no other-skill invocation; no cross-category/cross-subject synthesis; no sections beyond five named | Lines 318–352 | Every required statement present in either Boundaries or What-This-Route-Does-NOT-Do, matching the donor's own coverage one-for-one with marketing substitutions |
| Adaptation-completeness `brand`-census | `rg -n 'brand'` census reconciled | See "Adaptation-completeness self-check" section above | 11 lines, all classified; zero unresolved residue |
| Portability self-check | No authoring-project identifiers | See "Portability self-check" section above | Zero matches across all three anti-grep patterns |
| Underscored-variant + brand-residue anti-greps | Zero hits | See both self-check sections above | Zero matches for all four underscored variants; zero matches for `logic-treatment-tags`, `voice.yaml`, `aaker`, and brand's `verbal`/`visual`/`system` used as category names |

Heading-spine grep referenced above:

```
## Philosophy and Lifecycle Role
## Context Loading on Startup
## Pre-init Refusal
## Phase-Gated Retrospective Flow
### Phase 1 — Analysis
### Phase 2 — Dialogic Review
### Phase 3 — Execution
## The Four-Element Contract
### Element 1 — Signal Aggregation
### Element 2 — Human-Approval Gate
### Element 3 — Category Synthesis Format
### Element 4 — Commit Discipline
## Per-Category Facilitator Notes
## Boundaries
## What This Route Does NOT Do
```

## Lessons applied

**`cross-category-schema-parity-via-predecessor-read`** (weight 4, the task's sole prescribed lesson). Applied as the runtime-read-the-authoritative-shape discipline the lesson names: the brand donor (`.frameworks/brand/routes/category-retrospective/SKILL.md`) was read whole, end-to-end, at runtime before drafting a single line of the deliverable, and its Philosophy, Context Loading order, Pre-init Refusal shape, three-phase flow with gate wordings, Four-Element Contract, and Per-Category Facilitator Notes anchored the heading spine and element spine verbatim before marketing substitution. Every schema this route reads or writes was independently runtime-read from its live marketing-canonical source rather than trusted from the prompt's paraphrase: the six-key appendix and three provenance prefixes from `.frameworks/marketing/routes/init/SKILL.md` File 3 (lines 405–424) and cross-confirmed against `.frameworks/marketing/routes/marketing-framework/SKILL.md` Element 3 (lines 223–263); the five synthesis H2 names and cycle-scoped H1 from init File 4 (lines 437–480); the questions-index shape, hyphenated `coverage-lenses`, and no-`total_questions` note from init File 5 (lines 484–515); the question-detail History shape from init File 6 (lines 519–560); the registry shape and six categories with 5/4/1/4/1/2 counts from init File 1 (lines 90–220-ish, cross-checked against the 17 actual framework files on disk); and the `{framework-id}[--{instance-id}]-v{n}.md` grammar cited as A1-Confirmed from the runner rather than re-derived. Where the prompt's own paraphrase and the live source could have drifted (none was found in this task), the live source would have won per the lesson's stated precedence rule — this task found no such drift to report.
