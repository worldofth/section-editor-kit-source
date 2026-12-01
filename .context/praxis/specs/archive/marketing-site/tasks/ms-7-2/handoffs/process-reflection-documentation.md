# Process Reflection — ms-7-2 Documentation Step

## What Went Well

1. **Clear deviation boundaries from the start**: The task prompt explicitly prescribed two of the three deviations (OG images via SVG + sharp, robots endpoint from Astro.site) with clear rationale. This made documenting them straightforward — they were intentional task-prompt choices, not generator-discovered workarounds. Recording them as `pre_approved: true` with rationales was immediate.

2. **AVL discipline simplified by explicit instruction**: The prompt stated "no A-row closes here" and directed leaving the AVL as ms-7-1 left it. Rather than wrestling with which rows to check, the explicit instruction made the audit step mechanical: confirm no rows change, record the disposition, move on. This is the right discipline — explicit naming of expected outcomes in the prompt saves documentation-step discovery friction.

3. **Coordination notes already greppable**: The three open notes were greppable after the session was written (`rg 'COORDINATION-NOTE (open)'` returned exactly 3 hits), confirming the token discipline was in place. No post-hoc fixes to the session needed.

4. **Generator's handoff was thorough**: The generator's result handoff included every detail needed (file paths, dimensions, validation evidence) to trust the output without re-reading the source. The evaluator's independent re-run confirmations reinforced the evidence trail.

## What Caused Friction

1. **Font installation as "deviation"**: The third deviation (font installation) required careful framing. It is NOT a repo change (no files committed), NOT an error (the fallback contract is acceptable), and NOT a task-scope expansion (it was a prerequisite discovered during implementation). Recording it with `budget_counted: false` and a `notes` field explaining the environment-setup rationale was the right shape, but the decision took more care than the first two deviations, which were pre-approved and straightforward.

2. **Deviation count and budget tracking**: Counting deviations for the meta-level update required careful attention to which deviations have `budget_counted: true` vs. false. The template's worked examples help, but the distinction between "this is how we did it differently" (budget-counted) vs. "this is how we set up the environment" (not budget-counted) is worth stating clearly in future prompts.

3. **Coordination note re-carry fidelity check**: The ms-7-1 note (analytics-posture) was re-carried forward without modification (origin fidelity preserved). The ms-6-2 note (starter-kit README) was also re-carried. The template's carry-forward integrity checklist (origin tag verbatim, named-file-contains-drift grep) was applied, but re-carrying notes across sessions requires more cognitive load than freshly emitting a new one. The discipline is sound, but tooling that auto-carried notes or flagged drift in re-carries would reduce the manual burden.

## Suggestions for Future Documentation Prompts

1. **Pre-approved deviations should be explicitly named in the prompt or create-tasks handoff**: When a task's prompt pre-approves divergences from the plan, naming them explicitly (e.g., "Expected deviations: OG images via sharp one-shot, robots endpoint from Astro.site") lets the generator and documentation step treat them as intentional by design, not as surprises. The ms-7-2 prompt did this well; it's worth standardizing.

2. **AVL audit instructions benefit from explicit row naming**: When the prompt knows that certain AVL rows are out-of-scope (e.g., "A1–A4 are Phase 1–5 assumptions; Phase 7 validates none of them"), naming those rows explicitly saves the documentation step from re-deriving which rows to check. The ms-7-2 prompt included this discipline — it should be standard in all deviation-session prompts.

3. **Coordination note ownership should be named in the deviation, not just prose**: When the prompt anticipates a deferred follow-up (e.g., "live domain wiring owned by follow-up spec"), naming the owning phase or task in the task-creation handoff makes it trivial for the documentation step to emit the corresponding `COORDINATION-NOTE (open): [<owner-task>]` line with the right owner tag. Currently, the prompt prose is the source of truth, and the documentation step has to infer the owner tag. Explicit naming (e.g., "Deferred to: Phase 8 repo extraction") bridges that gap.

4. **Font setup prerequisites deserve a dedicated "Environment Setup" block in task prompts**: When a build-time one-shot script requires system-level setup (fonts, system libraries, etc.) that does not land in the repo, a dedicated "Environment Prerequisites" section in the prompt (parallel to "Read First" and "Deliver") makes it explicit that this is expected and will be documented as a non-budget-counted deviation. Ms-7-2's prompt did not anticipate this, so the font setup surfaced as a discovery; future tasks with similar patterns would benefit from advance warning.

## Lessons Inventory

The five lessons applied (verify-framework-specifics, test-failures-never-out-of-scope, spec-assumption-verification, handoff-runtime-read, schema-generation-invariant) all loaded naturally:

- **verify-framework-specifics**: The generator re-read the astrojs/sitemap `.d.ts` files to confirm the `filter` option shape before authoring.
- **test-failures-never-out-of-scope**: A build error (XML comment with `--` substring rejected by sharp/librsvg) was fixed in scope before handoff.
- **spec-assumption-verification**: Every claim about sitemap integration was verified against installed source, not assumed from memory.
- **handoff-runtime-read**: The generator re-read BaseLayout, astro.config, all page files, and the research doc before authoring.
- **schema-generation-invariant**: The committed PNG artefacts are documented as generated-only (via build script), mirroring existing precedent in the same directory.

No lessons were missing from the audit; the recorded set matches the actual discipline that landed.

## Recommendations for Next Phase

**Phase 8 (Repo Extraction)** will extract both `docs-site` and `marketing-site` as standalone git repos. The three open coordination notes (analytics live-key wiring, netlify domain wiring, and wp.org URL swaps) all point to a follow-up spec, not Phase 8 tasks. This is correct — Phase 8 is extraction infrastructure, not account/domain wiring. The notes should remain open and be re-carried through Phase 8 to the follow-up spec's start, where they become active coordination items.

---

**Documentation step completed successfully. All deviations recorded, AVL audited (no changes), coordination notes carried forward with fidelity checks, and commit message ready for orchestrator.**
