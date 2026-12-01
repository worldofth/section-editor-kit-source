## Session 2 - 2026-09-17T00:00:00Z DEVIATION SESSION

### Task: dvr-1-2 - Wire voice.yaml + rulebook into product-docs-content.md, skill-implementation.md, and the markdown evaluator
**Status**: passed
**Complexity**: 2hr (as estimated)

### What was done

Performed seven surgical edits across three praxis template files to wire voice.yaml and the condensed voice-rulebook.md (produced by dvr-1-1) into the template-authoring infrastructure that governs future docs-content generation:

1. Added voice-authority bullet to `.context/praxis/templates/generator/product-docs-content.md`'s `## Context` reads list, naming voice.yaml and voice-rulebook.md as standing Mode-B runtime-read entries with explicit re-read-live instruction (the load-bearing second level of spec-assumption-verification)
2. Softened the "not a voice pin" disclaimer in product-docs-content.md, stating that register-conformance is additive to (not replacing) the truthfulness pin
3. Sharpened Discipline 1's register sentence to explicitly split: siblings are authoritative for mechanics/structure/depth; voice.yaml + rulebook are authoritative for voice and register
4. Added a fifth load-bearing discipline (voice-conformance grep) mirroring Discipline 4's confirmatory-leak-grep shape
5. Updated discipline-count heading and three body references from "four" to "five" in lockstep
6. Extended the `## Output Format` Acceptance Reasoning item to require voice-conformance grep evidence
7. Added a standing-note paragraph in `.context/praxis/templates/generator/skill-implementation.md` § Content-Authoring Adaptation recording the convention that prose-authoring content tasks (docs, marketing, onboarding, error, handover, support copy) MUST carry voice.yaml + the rulebook in their runtime-read list
8. Added a Voice-conformance anti-pattern grep bullet to Phase Q's checklist in `.context/praxis/templates/evaluator/prompt-markdown-only.md`

### Deviations from Plan

**Expected approach:**
The task prompt hypothesised that the new convention in `skill-implementation.md` would land as an additive numbered item ("item 4") inside the existing `## Content-Authoring Adaptation` numbered list (items 1–3).

**Reality required:**
On reading the live file, item 3's closing sentence is immediately followed by two existing un-numbered, bold-lead standalone paragraphs ("Portability sweep scope..." and "Named sub-pattern — Main-thread conversational-SKILL edit..."), and the section's own opening sentence explicitly says "three customisations recurred identically... Apply all three by default". Renumbering to add a plain "item 4" would have silently invalidated that "three" framing sentence and collided with the existing sub-pattern paragraph's own "a fourth customisation attaches to the three above" language (which refers to a different, narrower fourth customisation scoped only to the conversational-SKILL no-dispatch sub-pattern).

**Why the deviation:**
The live file's structure did not match the plan's hypothesis about how the list was organised. Rather than improvising a wrong-site edit, the generator located the correct structure by reading the live section and adapted by authoring the new convention as a matching un-numbered bold-lead paragraph in the same style as its neighbours ("Portability sweep scope", "Named sub-pattern"), landing immediately after item 3 and before "Portability sweep scope".

**What assumption was wrong:**
The plan assumed the `## Content-Authoring Adaptation` section was a pure numbered list. In reality, it uses a mixed structure: numbered items (1–3) followed by un-numbered bold-lead paragraphs (standing notes and sub-patterns). The new convention fits the standing-note paragraph shape, not the numbered-list shape.

**What this teaches us:**
Live-file structure reading (the locate-by-marker discipline) is essential before committing to a planned edit site, especially for sections with mixed structural elements. A text-search-based "find item 3" approach would have missed the paragraph structure entirely. The generator's recovery via spec-assumption-verification's author-time verification level (read live anchors before every edit, adapt if the structure differs) prevented a colliding edit.

**Impact on remaining tasks:**
No impact on remaining tasks. R7's requirement that the convention is "recorded in `skill-implementation.md` § Content-Authoring Adaptation" is satisfied; the convention is present as a standing note within that section, and its load-bearing instruction (prose-authoring tasks MUST carry voice.yaml + rulebook) is unambiguous.

### Disposition Shifts

**Reinforced patterns:**
- Live-file reading validates assumptions: the live structure is the source of truth, not the plan's hypothesis
- The locate-by-marker discipline (reading section structure before editing) catches collisions that text-search-based approaches miss
- The mixed-structure pattern (numbered items + un-numbered standing notes) is a real shape that future tasks will encounter; the recovery framing is a reusable template

**Challenged patterns:**
- The assumption that all lists follow a pure numbered structure (or can be safely re-read as numbered without reading the live neighbours)

**New patterns emerged:**
- Un-numbered standing-note paragraphs that follow numbered items are a supported section variant, not a defect or in-progress annotation
- The "four customisations" language in the section refers to a narrower sub-pattern context (conversational-SKILL), not a general statement about the section's length

### Validations

No mechanical validations apply for this task (markdown-only deliverable per the prompt). The evaluator's Phase S/Phase C/Phase Q checks (structural verification, two-level spec-assumption-verification, qualitative review) confirmed all deliverables passed.

**Mechanical Validation Results:**
- Type-check: not-applicable
- Lint: not-applicable
- Test: not-applicable
- Build: not-applicable
- Overall: passed (per evaluator Phase S/C/Q)

### Lessons Applied

**`spec-assumption-verification`** — Both levels of the lesson fired concretely in this task. The author-time verification level ran targeted `rg` greps to confirm live anchor text before every Edit, and adapted the `skill-implementation.md` site when the live structure (mixed numbered items + un-numbered paragraphs) differed from the plan's hypothesis. The embedded runtime re-verification instruction in the voice-authority bullet (read both files live, let the live file win over any paraphrase, re-read fresh each session) is the second, load-bearing level — it ensures the future executing agent re-checks the live source rather than trusting the frozen snapshot in the template.

**`handoff-runtime-read`** (universal, weight 5) — Universally applied: the documentation step read dvr-1-1's generator-result-1.md before authoring any reference to the voice-rulebook, confirming the rulebook's actual path, section-heading choices, and structure, so references in the templates match what was actually produced.

**`enumerate-then-reconcile-for-completeness-contracts`** (applied by generator's own judgment) — For the discipline-count heading/body agreement contract, the generator did not trust memory-based "I edited three spots so four becomes five"; it ran an independent `rg -ni 'four'` sweep after all edits and reconciled every hit, catching a third stale reference (the `## Your Task` paragraph's "obeying the four disciplines below") that a memory-anchored edit would have missed.

### Next action

Task completed and passed. Next eligible task is dvr-1-review (Phase 1 review), which depends on dvr-1-1 and dvr-1-2, both now passed.

### Assumption Validation Log Notes

The spec.md Assumption Validation Log is present and contains 5 rows (A1–A5), all at Pending status. Phase 1 (Prevention Foundations) is the prevention-wiring phase; the validation of assumptions A1–A5 depends on Phases 2–4 (generator-fix, content-remediation, detection-gate). This task closes no AVL rows: A1–A5 remain Pending, awaiting their respective phase evidence. No row closes this phase because Phase 1 is upstream prevention (template wiring) that does not yet exercise the assumptions about meaning-preservation (A1), allowlist size (A2), em-dash generation sites (A3), heading policy (A4), or component-reference prose judgment (A5). Those assumptions are exercised by Phases 2–4, whose evidence will drive status changes.

---
