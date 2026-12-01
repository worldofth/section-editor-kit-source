# Evaluator Result: mf-7-1

Markdown-only deliverable evaluation (`evaluator/prompt-markdown-only.md` variant). `tasks/index.yaml` confirms `validations: []` for `mf-7-1` — Phase 0 does not run. `lessons: [cross-category-schema-parity-via-predecessor-read]` prescribes no Phase C or Phase A (neither `spec-assumption-verification` nor `acceptance-criteria`/`two-pass-acceptance-audit` is present); `reality_test` is absent so Phase R does not run. Phases run: S, P, Po, Q, per the task's own evaluator prompt.

# Mechanical Results

status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

No `errors` section — no mechanical checks apply (`validations: []`) and no check failed.

## Phase S — Structural Verification — PASS

1. `ls .frameworks/marketing/routes/category-retrospective/SKILL.md` — file exists.
2. `git status` — untracked: `.frameworks/marketing/routes/category-retrospective/` (the deliverable), `handoffs/generator-result-1.md`, `handoffs/process-reflection-generator.md`. Modified: `handoffs/index.yaml` (diff confirmed to be the single expected `entries:` registration block for the generator step — pure bookkeeping). No `.ts`/`.tsx`/`.php` file and no `.context/marketing/` runtime path appear anywhere in the status output.
3. Frontmatter confirmed verbatim: `name: category-retrospective`, `description` (carries seven trigger phrases: "run category retrospective", "retrospective for channel-plans", "retrospective for measurement", "review category sessions", "synthesise category sessions", "aggregate sessions in {category}", "mutate corpus for {category}"), `argument-hint: <subject-id> <category>`, `user-invocable: true`, `model: opus`, `effort: max`.
4. Heading spine — `rg -n '^## |^### '` returned all nine required H2s in order, with the two prescribed sets of H3 sub-sections nested correctly: `Philosophy and Lifecycle Role` → `Context Loading on Startup` → `Pre-init Refusal` → `Phase-Gated Retrospective Flow` (containing `Phase 1 — Analysis` / `Phase 2 — Dialogic Review` / `Phase 3 — Execution`) → `The Four-Element Contract` (containing `Element 1 — Signal Aggregation` / `Element 2 — Human-Approval Gate` / `Element 3 — Category Synthesis Format` / `Element 4 — Commit Discipline`) → `Per-Category Facilitator Notes` → `Boundaries` → `What This Route Does NOT Do`. No extras, no gaps, no reordering.

## Phase P — Pattern-Parity — PASS

1. **Five synthesis H2 section names, unanchored grep.** All five (`Tensions held`, `Cross-framework patterns`, `Weight-promotion candidates`, `Emerging questions`, `Session citations`) found via `rg -n` at their expected Element-3-prose locations (lines 275–279) plus cross-references in Phase-3-validation prose (189) and What-This-Route-Does-NOT-Do (352). Confirmed these are NOT actual `##`/`###` headings (absent from the heading-spine grep) — consistent with the template's documented anchored-vs-unanchored worked example for this exact route.
2. **Six appendix keys, verbatim, third-position check.** `questions-deployed`, `lenses-touched`, `assumption-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers` all present, fixed order, at lines 36 and 217 — `assumption-tags` is the third key both times. Live-key form `logic-treatment-tags` (donor's key): zero hits — only the donor's prose name "Logic-Treatment tag inventory" appears (capitalised, spaced, describing what the new structure replaces), never as a literal re-keyed appendix key.
3. **Three provenance prefixes, verbatim.** `foundation-section:`, `discovery-session:`, `brand-artefact:` all present (4 matching lines) in Element 1's provenance-coverage structure (line 159, 211) and Context Loading (line 29 area) / Element 1 prose.
4. **Instance-grammar parity, bracketed form.** `rg -F -c '{framework-id}[--{instance-id}]-v'` returned 2 (≥1 required) — lines 36 and 279 both use the bracketed optional-segment grammar, matching the runner's canonical filename shape.
5. **Cycle-scoped synthesis path + H1.** `cycles/{cycle-id}/syntheses/{category}.md` returned 4 hits (≥1). H1 `# Synthesis: {category} — {subject-id} — {cycle-id}` matched verbatim at line 273. No subject-scoped (no-cycle-segment) brand shape present.
6. **Three phase gates, negation/definitional-aware count.** Case-insensitive positive grep for `wait for user to explicitly approve moving forward` returned exactly 3 hits (lines 163, 179, 193 — one gate per phase). Negation-prose grep (`(there are no|not .*gated|no .*gate sentences).*wait for user`, case-insensitive): 0 hits. Definitional ellipsis-form grep (`wait for user to explicitly approve moving forward\.\.\.`): 0 hits. Acceptance: 3 − 0 − 0 = 3 — exact match. The Phase-Gated Retrospective Flow preamble (line 149) paraphrases the gating discipline indirectly ("Each phase ends with the canonical approval gate before the next phase begins") without quoting any gate-sentence fragment, so there is no definitional reference to subtract — a clean, unambiguous count of exactly three real gate instructions.
7. **Registry / questions-index schema parity.** Cross-checked directly against the canonical source (`.frameworks/marketing/routes/init/SKILL.md` File 5, lines 501–515): entry shape `{id, weight, lens, status, summary, file}` — the deliverable's line 35 states `{id, weight, lens, status, summary, file}` verbatim, byte-for-byte in the same field order. `coverage-lenses` hyphenated — confirmed both in init File 5 and the deliverable. Status enum `active | retired` with `merged-into` extension — confirmed (deliverable line 267, matching init File 5's `status: active # active | retired` comment). `total_questions` grep returned exactly one hit (line 267), and it is the negation sentence ("does NOT carry a `total_questions` integer") — not a live-key usage. No finding.
8. **Underscored-variant anti-grep.** `coverage_lenses`, `provenance_citations`, `assumption_tags`, `cycle_id` — zero hits.
9. **Brand corpus-residue anti-grep.** `logic-treatment-tags`, `voice.yaml`, `aaker`, `Vignelli` — zero hits.

### Adaptation-completeness `brand` grep — reconciled, PASS

Live `rg -n 'brand'` returned 10 matching lines (16, 159, 171, 201, 209, 211, 276, 306, 308, 312), 16 total substring occurrences of "brand" (verified independently via `rg -o -i 'brand[a-z-]*' | sort | uniq -c`: 9× `brand`, 6× `brand-artefact`, 1× `brand-grounded`). All 10 lines are present in, and correctly classified by, the generator's handoff census. Per-line reconciliation:

- Line 16, 171, 276, 306: class (b) — soft-gate consumption references to brand artefacts (provenance-citation and framework-grounding vocabulary).
- Line 159, 308, 312: class (a)+(b) — `brand-artefact:` prefix plus adjacent consumption vocabulary.
- Line 201, 209, 211: "This structure replaces the brand donor's Logic-Treatment tag inventory / foundation-only provenance-coverage structure" — this phrasing is not literally one of the evaluator prompt's three named classes (a/b/c), but it is **explicitly mandated content**, not residual vocabulary: the task's own `generator/prompt.md` (line 59) instructs the generator to "state explicitly that these replace the brand donor's Logic-Treatment and foundation-only structures." Verified this instruction exists in the generator prompt before accepting the classification. No stray "brand category" / "brand session" / "brand framework" / "brand corpus" phrasing found anywhere in the file.

One discrepancy noted (non-blocking): the generator's handoff states "Eleven lines matched" but the live, independently-run grep returns 10 lines (16 total occurrences, one line — 211 — carrying 5 occurrences of "brand" alone). Every one of the 10 actual lines is present and correctly classified in the handoff's census table; the "eleven" figure is a minor arithmetic imprecision in the handoff's summary sentence, not a missing or misclassified occurrence, and does not indicate any hidden residual-vocabulary defect in the deliverable itself. Recorded as a qualitative observation, not a Phase P finding.

## Phase Po — Portability Grep (ACTIVE) — PASS

Per the task's Evaluator Selection, Phase Po is active (marketing-framework `.frameworks/` content is explicitly project-portable; the praxis-content default-skip does not apply). Ran:

```
rg -i 'wp-component-editor|section-editor-kit|\bsek\b|tom-hopkins|wp-admin|npm run|make up|make down|make ps|docker|site/web/app' .frameworks/marketing/routes/category-retrospective/SKILL.md
```

Zero matches. No portability leak. All subject/cycle/category references use `{subject-id}` / `{cycle-id}` / `{category}` placeholders throughout.

## Phase Q — Qualitative Review — PASS

Read the full deliverable (untracked file, iteration 1 — used `Read`, not `git diff`).

- **Refusal chain — five branches, settled ordering.** Branch 1 (discovery foundation absent) → Branch 2 (marketing tree absent) → Branch 3 (subject not bootstrapped) → Branch 4 (no active cycle) → Branch 5 (active cycle has no sessions in the scoped category). Foundation check precedes the tree check, matching the prescribed ordering rationale (more actionable error first). Each branch's message explicitly states it creates no directory, touches no registry, writes no stub synthesis, and closes with "No artefact was written." — confirmed via `rg -F -c 'No artefact was written.'` returning exactly 5.
- **Two re-keyings genuinely re-keyed, not verbatim brand.** Element 1's assumption-tag inventory (line 209) aggregates `{decision, basis-distribution: evidence|assumption counts, revisit-horizons}` — evidence-vs-assumption, not logic-vs-treatment. The provenance-coverage structure (line 211) explicitly spans all three namespaces (`foundation-section:` / `discovery-session:` / `brand-artefact:`), not foundation-only. Neither structure is a disguised copy of the donor's Logic-Treatment or foundation-only shapes.
- **History-entry mandate preserved.** All five Phase 3 mutation types (weight change, new question, retirement, merge — both retiring and surviving sides, framework-definition adjustment) each carry a history-entry code block (lines 225–261), every one citing `subject {subject-id}, category {category}, cycle {cycle-id}` — the cycle segment is the marketing re-keying of the provenance marker. "No mutation without a history entry, no exceptions" is stated explicitly (line 265) and repeated in Boundaries (line 334).
- **Per-Category Facilitator Notes — six paragraphs**, one per marketing category (Situation & Objectives, Strategy, Channel Plans, Content System, Campaigns, Measurement), each naming a category-specific retrospective rhythm seeded from the actual framework/category files (assumption-tag density in cycle one for Situation & Objectives and Strategy; instance-aware aggregation for the two repeatable categories Channel Plans and Campaigns; brand-artefact-grounding intensity for Content System; stable-id low-mutation rhythm for Measurement). None of brand's Verbal/Visual/System vocabulary appears.
- **Boundaries + What-This-Route-Does-NOT-Do** — both present with all required statements: main-thread/no-subagents; three gates required (with the Phase 2→3 gate named as the load-bearing one); one-subject/one-category/active-cycle scope; does not run init or a marketing-framework session; three narrow write paths enumerated; session artefacts declared immutable; framework registry declared not a mutation target; commit staging enumerated explicitly (never `git add .`/`-A`); no `.claude/`/`.frameworks/` writes; no cross-category/cross-subject synthesis; no synthesis sections beyond the five named.
- **Communication style** — flowing prose throughout, consistent with `.frameworks/marketing/references/communication-style.md`'s prose-over-lists convention (cited explicitly at line 20); lists/code-blocks are reserved for genuinely enumerable surfaces (refusal messages, gate sentences, mutation-type history shapes, appendix key lists).

No qualitative issues found beyond the one non-blocking observation recorded in the Phase P adaptation-completeness section above (handoff's "eleven lines" vs. the live "ten lines" count — a documentation-precision note, not a deliverable defect).

# Verdict

verdict: pass
iteration: 1
