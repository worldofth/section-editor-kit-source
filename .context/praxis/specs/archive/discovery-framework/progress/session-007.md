## Session 7 - 2026-04-23T20:15:00Z

### Task: disc-2-4 - Research and author seed questions for Category 4 (Messaging & Communication) — confirms 12-vs-13 framework count
**Status**: passed
**Complexity**: 4hr

### What was done

**Category 4 seed question corpus authored end-to-end**: Three messaging-and-communication frameworks (storybrand, value-proposition, three-word-brief-voice) received complete seed question corpuses under `.frameworks/discovery/templates/questions/{framework-id}/`. Each framework received a framework-definition file (purpose, coverage map, facilitator notes, primary sources) and per-framework `index.yaml`, plus between 5 and 8 question detail files.

- **storybrand** — 8 questions (SB7 element coverage across character, problem [2 questions], guide, plan, call-to-action, avoiding-failure, achieving-success). All citations to Donald Miller "Building a StoryBrand" (2017) Chapters 4-10, plus one co-citation to Miller/Peterson "Marketing Made Simple" (2020) Chapter 1.

- **value-proposition** — 7 questions (canvas lenses: customer-jobs, customer-pains, customer-gains, products-services, pain-relievers [2 questions including fit-audit], gain-creators). All citations to Osterwalder, Pigneur, Bernarda, Smith "Value Proposition Design" (2014) Chapters 1-3.

- **three-word-brief-voice** — 5 questions (coverage lenses: tone-dimensions, voice-words [2 questions], application-in-practice [2 questions]). Citations to Kate Moran "The Four Dimensions of Tone of Voice" (Nielsen Norman Group, July 17, 2016) and Ann Handley "Everybody Writes" (2014, Wiley).

Total across Category 4: 3 framework-definition files, 3 index.yaml files, 20 question detail files.

**Schema parity with Categories 1, 2, and 3 confirmed**: All three Category 4 index.yaml files use the identical top-level field set (`total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions:`), entry field ordering (`id`, `weight`, `lens`, `status`, `summary`, `file`), and `weight_scale` literal (`"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"`) as all ten predecessor frameworks. Question detail files match the section-heading structure: no YAML frontmatter, `## Purpose` / `## Expectation` / optional `## Deployment hints` / `## History` headers, `source:` field in history. Portability discipline confirmed — zero matches against project identifiers, platform names, Docker commands, or make directives.

**Framework-Count Recommendation produced**: The task also generated a comprehensive Framework-Count Recommendation addressing the 12-vs-13 framework count decision pending at the disc-2-review human-decision gate. The recommendation is advised as **Option B (merge into 12 frameworks)** — merge three-word-brief-voice's five questions into the Category 2 three-word-brief framework as three new coverage lenses (`tone-dimensions`, `voice-words`, `application-in-practice`), expanding three-word-brief from 5 to 10 questions and from 2 to 5 coverage lenses.

### Decisions Made

- **Authored three-word-brief-voice as distinct regardless of recommendation outcome**: Even though the recommendation leans toward Option B (merge), the framework was authored as a complete standalone framework with distinct framework-definition file, dedicated index.yaml, and five separate question files. This follows the spec's instruction that "disc-2-4 authors three-word-brief-voice as distinct; any merge/retire remediation is disc-2-review's responsibility." The task output is complete and internally consistent; the decision to merge or keep is reserved for disc-2-review's human-decision gate.

- **Thin primary-source base for three-word-brief-voice flagged explicitly**: The Framework-Count Recommendation's research summary identifies that three-word-brief-voice has a thinner primary-source base (two sources: Moran NN/g and Handley "Everybody Writes") than any other framework in the corpus. Critically, Handley is already enlisted as a cited source in Category 2's three-word-brief framework, creating an overlap that the recommendation uses as evidence for the merge option. This finding is advisory evidence rather than a validation failure — the content is viable and valuable (5 questions with specific citations, all three lenses covered), but the primary-source tradition is not independent.

- **Portability discipline applied across all 23 files**: All content authored under strict three-layered portability discipline. No project identifiers, no platform-specific examples, no deployment tool references. All examples use generic business contexts ("a craft furniture studio," "a B2B SaaS company," "a consulting practice," "a community non-profit," "an independent practitioner"). Portability grep (`rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app"`) returned zero matches across all Category 4 content.

### Framework-Count Recommendation Details

**Research evidence**:
- Neumeier's "Zag" (2006) covers positioning and decision-filtering territory exclusively; it does not address voice or writing style.
- Handley's "Everybody Writes" (2014) straddles both positioning and voice. She uses three adjectives in both character-identification and voice-identification contexts without treating them as distinct frameworks.
- Moran's NN/g research (2016) is strictly about tone-of-voice diagnostics — a structural tool for analyzing tonal choices in writing. It does not address positioning or character identification.

The Category 2 three-word-brief question set probes brand character and decision-filtering (what the brand IS, what it would not do, what trade-offs it has made). The voice question set probes editorial register and writing style (how the brand SOUNDS in writing, tonal axes, editorial consistency). The two are genuinely distinct in scope and outcome.

However, the voice variant is not a standalone practice in the primary-source literature. The "three-word brief (voice)" framing is an authoring construct that combines Moran's tone-dimension framework with Handley's voice-adjective method. Neither Moran nor Handley frames this as two separate frameworks.

**Recommendation**: Option B — Merge three-word-brief-voice's five questions into three-word-brief as three new coverage lenses. This produces a complete brief (character + voice) from a single coherent exercise, aligns with how Handley treats the practice in her writing, and resolves the confusability problem (two frameworks with nearly identical names). If Option A is selected (keep distinct), update `spec.md` and `project-plan.md` to reflect 13 frameworks instead of 12. If Option C is selected (retire voice), the Moran NN/g research thread would be lost entirely.

**This recommendation is advisory and queued for disc-2-review's human-decision gate. No file changes are made to three-word-brief based on this recommendation; those remediation actions belong to disc-2-review's review-fix phase if the recommendation is accepted.**

### Lessons Applied

**spec-assumption-verification** — Web research was conducted for all three frameworks before question authoring began. For storybrand, chapter-level source verification was confirmed via multiple summary sources matching Miller's own chapter structure (Chapters 4-10 of "Building a StoryBrand"). For value-proposition, Osterwalder et al.'s chapter structure (Chapters 1-3) was confirmed via the Strategyzer summary page and direct reference lookups. For three-word-brief-voice, the NN/g article was directly fetched (URL: nngroup.com/articles/tone-of-voice-dimensions/) and Kate Moran confirmed as author with July 17, 2016 publication date. The Framework-Count Recommendation's research evidence (Handley citation overlap, Moran's strict voice-focus, Neumeier's positioning-only coverage) was verified by direct re-reading of Category 2 three-word-brief question files and cross-checking primary-source materials, not assumed.

**three-layered-portability-discipline** — Layer 1 applied: no project identifiers in any file (zero matches for wp-component-editor, WordPress, npm run, make commands, Docker, site/web/app). Layer 2 applied: all canonical content drawn from named primary sources with chapter-level citations. Layer 3 applied: portability grep confirms zero platform-specific content. All examples use generic discovery scenarios.

**acceptance-criteria** — The handoff's Acceptance Reasoning section maps every deliverable element to specific, falsifiable claims. Per-framework: `total_questions` count stated and confirmed to match actual `.md` file count; every coverage lens named with the question ID(s) addressing it; every question's source citation enumerated. Schema-parity claim is explicit: the same top-level field set, the same entry field order, the same `weight_scale` literal across all thirteen frameworks. Each claim is independently verifiable.

**two-pass-acceptance-audit** — Acceptance Reasoning section structured to survive independent re-read. Every claim is falsifiable: opening each index.yaml confirms entry counts; opening each directory confirms file counts; opening each detail file confirms the `## History` section and source citation. The two authoring-judgment decisions (two questions on storybrand's problem element to cover three-layer problem structure; fit-audit question assigned to pain-relievers lens) are called out explicitly with reasoning rather than being silently applied. No shaky citations or generic-attribution language found (zero matches for "StoryBrand literature," "canvas literature," "tone-of-voice best practices").

### Validation Notes

- **Evaluator verdict**: Overall status: passed. All phases pass: Structural Verification (pass), Pattern-Parity (pass), Portability Grep (pass), Source-Citation Spot-Check (pass), Two-Pass Acceptance Audit (pass), Qualitative Review (pass).
- **File count consistency**: storybrand index declares 8 questions, 8 files present and counted; value-proposition declares 7, 7 files present; three-word-brief-voice declares 5, 5 files present.
- **Lens coverage**: All seven storybrand SB7 elements covered; all six value-proposition canvas lenses covered; all three three-word-brief-voice lenses covered. Zero empty lenses.
- **Source citation verification**: All 20 questions have a `## History` section with a `source:` field naming specific authors and works. No generic attributions. Nine spot-checks across all three frameworks confirm plausible and accurate citations.

### Next Action

The Framework-Count Recommendation (Option B advised) is queued for disc-2-review's human-decision gate. Disc-2-4 passes; disc-2-review becomes the next task and will lock the final 12-vs-13 decision.
