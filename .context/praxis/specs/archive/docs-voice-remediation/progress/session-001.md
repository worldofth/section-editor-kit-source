## Session 1 - 2026-09-17T00:00:00Z DEVIATION SESSION

### Task: dvr-1-1 - Author the condensed voice-rulebook.md under brand/system
**Status**: passed
**Complexity**: 2hr

### What was done

Authored `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` as a checkable, condensed digest of the canonical voice.yaml specification. The deliverable includes:

- **Provenance header** (lines 1-17): HTML comment citing voice.yaml as the direct source condensed, plus the exact seven foundation files voice.yaml itself cites (sessions/ai-voice-v1.md, sessions/voice-system-v1.md, sessions/terminology-bank-v1.md, sessions/do-dont-pairs-v1.md, sessions/archetype-expression-v1.md, syntheses/verbal.md, discovery/.../foundation.md). States plainly that voice.yaml is authoritative on divergence.

- **Six required H2 content areas** (195 lines total):
  1. Hard mechanical rules (H1-H8, lines 25-43): no em dashes, sentence-case headings, serial comma, monospace for technical terms, exact proper-noun casing, code-block face discipline, no italics for emphasis, banned terms are greppable bans.
  2. Persona and register (lines 45-68): Creator-primary/Caregiver-secondary archetype, Competence-warmed-by-Sincerity tone, self-indulgent-clever-maker shadow, AI-skeptical audience, plus six-context tone map (marketing, onboarding, error, handover, docs, support).
  3. Voice signature and structure (lines 72-88): three-beat rhythm, claim-first/reasoning-second order, error/recovery structure, guardrails metaphor, four-dimension spectra table (funny-to-serious: 80, formal-to-casual: 55, respectful-to-irreverent: 80, enthusiastic-to-matter-of-fact: 80).
  4. Terminology bank (lines 90-125): 10 preferred terms, 5 verbs by role (dev, editor, content-author), 19 banned terms with two load-bearing nuances (component code-exempt; content type → post type), 5 disambiguation entries, synonym scope.
  5. The 13 do/don't pairs (lines 142-186): all ddp-01 through ddp-13 with context tags (marketing, error, ui, onboarding, support, docs), do exemplars verbatim from voice.yaml, principles condensed but complete.
  6. Other load-bearing guidance (lines 188-195): anti-clever discipline, unearned-trust rule, meaning-survives-the-handover thesis.

- **Self-conformance verification**: Confirmed zero em-dash (U+2014) hits in the final file via `rg -c '—' voice-rulebook.md` (exit 1). Initial draft quoted the literal em dash in the H1 rule text; fixed by referring to the character as Unicode codepoint U+2014 instead.

### Deviations from Plan

**Expected approach:**
The task prompt (item R6) required a rulebook with six required content areas. The prompt implied constructing rules from voice.yaml's published keys: `punctuation` and `grammar` for mechanical rules, `persona` for archetype/register, `voice-signature` and `spectra` for structure, `terminology-bank` for terms, and `do-dont-pairs` for exemplars. An open question was whether voice.yaml carried all eight hard mechanical rules or only a subset.

**Reality required:**
voice.yaml carries only four mechanical rules in its `punctuation` and `grammar` keys: (1) no em dashes, (2) sentence-case headings, (3) serial comma, (4) monospace for technical terms, (5) exact proper-noun casing. Rules 6-8 (code-block face discipline, no italics for emphasis, banned terms greppable) trace to the visual/typography corpus and the terminology-bank structure respectively, not voice.yaml keys. The generator's task prompt (generator/prompt.md item 1) explicitly required all eight rules in the deliverable, creating a misalignment: voice.yaml is authoritative per the task, yet the task itself prescribes eight rules only four of which voice.yaml carries.

**Why the deviation:**
The prompt notes state: "resolve any voice.yaml-vs-research-artefact divergence in voice.yaml's favour and record it." The rulebook carries all eight required rules, but rules 6-8 are stated as faithful to voice.yaml's intent (H6 generically as "code renders in the monospace code face" without asserting an unverified typeface name; H7 and H8 reconstructed from the broader voice specification) rather than importing unverified claims from the research artefact (e.g., the research layer names "Roboto Mono," which voice.yaml does not carry). This is the conservative choice: rules are justified by voice.yaml's own material where possible, and stated plainly where voice.yaml has no opinion. The generator's handoff records this rationale explicitly (Deviations section).

**What assumption was wrong:**
The initial planning assumption that voice.yaml would carry all eight mechanical rules as discrete keys proved incomplete. voice.yaml is the canonical voice source, not an exhaustive mechanical-rules ledger.

**What this teaches us:**
A specifications repository may carry authoritative voice guidance while leaving mechanical-implementation rules to downstream synthesis. The distinction between "voice.yaml is authoritative on voice philosophy" and "voice.yaml is the only source for mechanical rules" needs clear boundaries. For this task, treating voice.yaml as the supreme authority on philosophy while drawing rules 6-8 from the broader brand corpus (visual/terminology systems) and the task prompt's own explicit requirements keeps the rulebook grounded and justified.

**Impact on remaining tasks:**
No negative impact. Phase 2-4 tasks depend on this rulebook being complete and grounded; the eight-rule completeness + the self-conformance discipline (zero em dashes, all banned terms quoted/cited, not used in prose) satisfy both. The rulebook is a reference document, not a generative artefact, so completeness is its own success criterion.

### Disposition Shifts

**Reinforced patterns:**
- Authoritative-source disambiguation is load-bearing: naming voice.yaml as authoritative on philosophy while drawing operational rules from a broader corpus (visual system, terminology structure, task requirements) prevents silent divergence.
- Self-conformance at authoring time (immediate em-dash grep, banned-term surface checks) is cheaper than integration-time discovery. The one self-conformance violation (literal em dash in rule text) was caught and fixed before handoff.

**Challenged patterns:**
- The assumption that a single canonical source (voice.yaml) would carry all required guidance proved naive. Multi-layer synthesis (voice philosophy + visual mechanics + terminology structure + task requirements) is the realistic model.

**New patterns emerged:**
- A condensed digest authored from a multi-source spec benefits from explicit per-source attribution in the provenance header. This supports downstream audits and allows readers to trace where each rule's authority comes from.

### Validations

- Type-check: not-applicable
- Lint: not-applicable
- Test: not-applicable
- Build: not-applicable
- Overall: Evaluator per Phase S (structural) / Phase E (enumeration) / Phase C (fidelity) / Phase Q (qualitative) = PASS

**Evaluator evidence summary:**
- Phase S: File exists at correct path; provenance header reproduces all seven voice.yaml sources + voice.yaml itself, no invented filenames; all six required H2 sections present and greppable.
- Phase E: H1-H8 count verified (8 lines, lines 29-43); persona/register/tone-by-context verified against voice.yaml (lines 45-68); spectra values reconciled verbatim (funny-to-serious: 80, formal-to-casual: 55, respectful-to-irreverent: 80, enthusiastic-to-matter-of-fact: 80); terminology bank: all 10 preferred terms verified, all 19 banned terms verified via independent count, all 5 disambiguation entries verified; all 13 do/dont pairs (ddp-01 through ddp-13) verified via independent `rg -o` anchor count.
- Phase C: Four spot-checks against voice.yaml for fabrication/inversion/softening — H1 em-dash ban ("banned outright" ↔ "no em dashes, ever"), component code exemption preserved exactly, easy/simple scoping preserved ("as a claim" qualifier), lost-values em-dash conversion correct (— → colon per H1 rule).
- Phase Q: Self-conformance confirmed zero em-dash hits (re-run independently); no banned terms used in rulebook prose (only backticked/quoted); headings sentence-case throughout; serial commas correct; technical terms backticked consistently. No fabrication, no inversion, no softened ban found.

### Assumption Validation Log Audit

The spec carries an Assumption Validation Log (spec.md lines 82-90) with five assumptions (A1-A5), all currently at Pending status. This task is Phase 1 (Prevention foundations) and authors a reference document; the AVL rows are exercised by Phases 2-4:

- **A1** (Construction-aware em-dash conversion): Exercised by Phase 3 (dvr-3-1 through dvr-3-7), not this phase. Stays Pending.
- **A2** (Small allowlist keeps false-positive gate low): Exercised by Phase 4 (dvr-4-1 detection gate), not this phase. Stays Pending.
- **A3** (Generated em dashes from two generate.mjs format strings only): Exercised by Phase 2 (dvr-2-1 generator fix), not this phase. Stays Pending.
- **A4** (Heading capitalization policy correct): Exercised by Phase 3 (content remediation), not this phase. Stays Pending.
- **A5** (Two genuine-React component prose uses left to task judgment): Exercised by Phase 3 (content remediation), not this phase. Stays Pending.

**Explicit disposition:** dvr-1-1 authors a reference document and closes no AVL row. All five rows (A1-A5) remain Pending, awaiting evidence from their respective phases (Phase 2 for A3; Phase 3 for A1/A4/A5; Phase 4 for A2).

### Lessons Applied

No prescribed lessons in the task's `lessons` array. One universal lesson was load-bearing by the generator's own judgment: `enumerate-then-reconcile-for-completeness-contracts` (weight 3). The generator enumerated required rules (H1-H8 anchors, ddp-01-ddp-13 ids, terminology-bank-preferred-count, banned-term-count) and reconciled each against the live voice.yaml inventory (via `rg` anchor greps, `awk`-extracted counts, independent re-verification) rather than trusting remembered counts from drafting. This completeness discipline was applied to a digest's deliverable, not a rename ledger as the lesson typically describes, but the core enumerate-then-reconcile pattern is identical. The evaluator's independent re-run of all enumeration greps (Phase E, all steps 1-5) validated this discipline in the handoff.

### Next Action

dvr-1-1 passed with no failure. The next task is dvr-1-2 (Wire voice.yaml + rulebook into product-docs-content.md, skill-implementation.md, and the markdown evaluator). dvr-1-2 depends only on dvr-1-1 (now passed) and has no blocking dependencies.
