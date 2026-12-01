## Session 014 - 2026-07-21T00:00:00Z

### Task: mf-4-2 - marketing-framework shared runner SKILL — three gated phases with optional instance argument, zero conditional branching
**Status**: passed
**Complexity**: 4hr

### What was done

The documentation step completed task mf-4-2 with generator pass, evaluator pass, and no post-evaluation rework required. The deliverable — `.frameworks/marketing/routes/marketing-framework/SKILL.md` — was authored by the generator and evaluated by the evaluator across five verification phases (Structural, Pattern-Parity, Portability, Acceptance, Qualitative). Both handoffs confirmed clean execution against the prescribed gate discipline and the one pre-identified A1 evidence site per the Deviation Budget.

The generator produced a 307-line, 4,817-word shared runner extending the brand framework donor's H2 spine with one inserted section (Gate Posture, Consumes-driven) and three extensions: the instance-argument contract for repeatable frameworks, the per-instance re-entry glob, and six-key YAML appendix schema parity with the init SKILL's session template. The runner enforces zero-category and zero-framework branching, reads exactly one definition and one corpus per dispatch, implements Consumes-driven per-entry gate posture (hard gates on absent discovery foundation sections, soft gates with graceful degradation on brand artefact absence), and closes with a single narrowly-staged commit exposing the hash.

The evaluator ran six-pass verification (Structural → Pattern-Parity → Portability → Acceptance audit dual-pass → Qualitative read) and returned pass with one non-blocking narrative contradiction flagged (the handoff described Gate Posture as inserted "between Pre-init Refusal and the phase flow" when the file actually places it between Context Loading and Pre-init Refusal — the file's placement is coherent given Context Loading's forward-reference to it; the inaccuracy belongs to the handoff's self-description, not the SKILL). Both the generator's and evaluator's grammar parity verification confirmed the runner's write-side emits byte-identical filenames to mf-4-1's orchestrator read-side parse; the `--` separator, the three-positional dispatch shape, the active-cycle resolution via `status: active`, and the registry-flag-driven repeatable detection all match word-for-word.

The evaluator confirmed all mechanical checks: six zero-branching self-greps (`if category`, `category ==`, `switch.*category`, `if framework`, `framework ==`, `switch.*framework` → all 0); three gate sentences present at lines 173, 183, 197 with the anti-collapse preamble; both re-entry glob forms with explicit cross-instance isolation; active-cycle write path with no-active-cycle refusal naming `/marketing new-cycle {subject-id}`; six refusal branches each carrying three required elements (refusal reason, recovery path, "No session artefact was written" closing); Boundaries and NOT-Do enumerations both present; the six-key appendix (questions-deployed, lenses-touched, assumption-tags, provenance-citations, session-retrospective-notes, re-entry-markers) with pin sentence stating drift is a finding.

Git status after evaluation: untracked deliverable directory `.frameworks/marketing/routes/marketing-framework/`, generator/evaluator handoff files, and one modified `.context/praxis/specs/marketing-framework/tasks/mf-4-2/handoffs/index.yaml`. No source code mutations beyond the single new route; the init SKILL, registry, definitions, mf-4-1's orchestrator, and `.context/marketing/` all left untouched.

### Deviations from Plan

No deviations from the prescribed approach. The generator reported "None from the prescribed approach" and the evaluator found no structural or content defects. One decision is recorded as A1 evidence (loading-bearing for the Assumption Validation Log's pre-identified second surface):

**Decision:** The `--` double-hyphen instance grammar parses and globs cleanly for the runner's needs, with zero awkwardness on the write/glob side. The runner splits filenames only to read version suffixes; cross-instance isolation is encoded into the glob pattern itself rather than requiring post-filter logic. This complements mf-4-1's finding: mf-4-1 confirmed the grammar parses cleanly for the orchestrator's read-side enumeration, and the awkwardness it flagged was in the spec's illustrative display, not in the grammar itself. The runner surface verification extends to the write side: the runner writes exactly the filenames the orchestrator parses; the three-positional dispatch shape (`/marketing marketing-framework {subject-id} {framework-id} [{instance-id}]`), the filename grammar (`{framework-id}[--{instance-id}]-v{n}.md`), the double-hyphen separator, and the `status: active` cycle resolution are byte-identical across both SKILLs. A1 is confirmed on the runner surface; the sibling parity holds; no grammar divergence from mf-4-1's landed orchestrator was found.

### Assumption Validation Log Audit

The spec.md Assumption Validation Log (A1–A7) was read in full. The log contains seven assumptions, six of which remain Pending and one of which (A2) was Confirmed at Phase 3 review.

**A1 — `--` instance grammar parses cleanly in orchestrator and runner:** Status updated from Assumed (medium confidence) to Pending → Evidence Gathering (two-surface model). **Evidence this session**: The runner surface (write/glob side) was verified via the generator's byte-for-byte parity check against mf-4-1 and the evaluator's independent re-verification. The grammar parses cleanly without awkwardness in both orchestrator enumeration and runner argument-contract/re-entry-glob. The sibling deliverables (orchestrator and runner) emit and parse identical filenames. **Disposition**: A1's named review point is mf-4-review Appendix C with explicit human ratification of the evidence pair (orchestrator completeness model + runner argument contract/re-entry globs). No status change this session pending review sign-off. The evidence foundation is complete; closure waits for review.

**A2 — 17 workshop definitions is right-sized for solo scale:** Confirmed at Phase 3 review, 2026-07-21. No change.

**A3–A7** — Remain Pending. No evidence surfaces in Phase 4 authoring that directly validates these assumptions (they span later phases: A3 via live instance testing in Phase 5+, A4–A5 via Phase 5 route implementation and user workflow, A6–A7 via Phase 5 consumption testing). No status change.

### Lessons Applied

**`cross-source-schema-parity` (weight 5).** Applied at layer-1 directive. The runner is one source in an N-source parity set whose anchors live in the init SKILL's session template (File 3 at line 357), the spec's Data Models / Session-artefact appendix, mf-4-1's landed orchestrator's completeness model for the grammar row, and — for runtime evidence — the live `.context/marketing/frameworks/conversion-hub.md` and `.context/marketing/frameworks/channel-plan.md` Consumes sections. The generator exercised handoff-runtime-read (a universally-applicable sibling to cross-source-schema-parity): it read the init SKILL and mf-4-1's orchestrator at runtime before authoring, not relying on the prompt's line refs. The seven-row parity table was walked at authoring: six appendix keys in fixed order, `assumption-tags` shape with `{decision, basis, revisit}`, three provenance prefixes, the grammar `{framework-id}[--{instance-id}]-v{n}.md` with path, the registry entry shape, `status: active` cycle key, and the verbatim gate sentence. Post-authoring, the evaluator re-grepped all anchors with `rg -F`, ran the underscored-variant anti-finding sweep, and independently verified the sibling parity against mf-4-1. The pin sentence ("any drift is a finding") is present at Element 3 close. The mf-4-1 byte-for-byte sibling verification confirmed the write-side (runner) emits filenames identical to the read-side (orchestrator) parse.

**`conversational-vs-autonomous` (weight 4).** The runner's runtime is the main conversation thread; its instructions execute directly when the user invokes `/marketing marketing-framework {subject-id} {framework-id} [{instance-id}]`. All facilitation (context loading, three-phase workshop loop, coverage tracking, assumption-tag and provenance capture, artefact-close commit) is embedded in the SKILL prose as single-voice main-thread work. The SKILL never instructs spawning a sub-agent (Philosophy line 15, Boundaries line 277, closing NOT-Do line 307 all assert "does not spawn sub-agents"). The three phase gates are stated as load-bearing for close-and-resume, not ceremonial. Control return to the orchestrator is a dispatch conclusion, not a Task-tool spawning.

**`handoff-runtime-read` (universal, no weight — applied as standard procedure).** The generator read the init SKILL's session-template block and mf-4-1's orchestrator at task-execution time, not at planning time. The read verified byte-for-byte parity targets before authoring; this discipline surfaces schema drift that prompt-time line refs cannot detect.

**`agent-git-discipline` (universal).** The generator did not run `git add`, `git commit`, `git push`, or any state-changing git command. Only read-only git commands were used to verify parity targets. The orchestrator will own the commit.

**`out-of-scope-validation` (universal).** The task did not edit the init SKILL, the registry, the definitions, mf-4-1's orchestrator, or `.context/marketing/`. No cross-file scope creep; the single deliverable boundary held.

### Zero-Branching Audit

Six self-greps confirmed zero conditional branching on category or framework:
- `if category` → 0
- `category ==` → 0
- `switch.*category` → 0
- `if framework` → 0
- `framework ==` → 0
- `switch.*framework` → 0

One incidental prose collision during generation ("switch to a different framework" in a narrative passage) was reworded to "move to a different framework" before evaluation; the grep sweep remains clean. The discipline is restated in Boundaries (line 277) and NOT-Do (line 307) as "no branching on a framework's category and no branching on the framework id."

### Gate Posture Evidence

The runner surfaces the DECLARED gate posture per-entry from each framework's Consumes section rather than inventing a uniform gate. Hard-gating behavior verified against live framework files: `conversion-hub` (no hard gates beyond foundation; both Consumes entries soft) and `channel-plan` (hard gate on `foundation-section: Audience`). The distinction is enforced in the Gate Posture section (line 45) with worked examples; Boundaries restates the discipline (line 277).

### Coordination Notes

The runner is the write-side of A1's evidence pair with mf-4-1's orchestrator (the read-side). The shared identifiers (dispatch shape, filename grammar, separator, active-cycle resolution, repeatable detection) were verified byte-for-byte against mf-4-1's landed SKILL. No sibling deliverable was touched. The generator reported no unresolved grammar divergence; the evaluator independently re-verified parity. No coordination notes required.

### Next Action

Phase 4 authoring is complete. Both the marketing orchestrator (mf-4-1) and the shared runner (mf-4-2) have landed. The next task is the Phase 4 review (mf-4-review), which will reconcile A1's two-surface evidence (orchestrator completeness model + runner argument contract/re-entry globs) with explicit human ratification (Appendix C) before proceeding to Phase 5 (Living-document routes).

---
