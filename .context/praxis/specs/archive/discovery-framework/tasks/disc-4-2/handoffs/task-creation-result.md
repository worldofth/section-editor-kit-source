# Task Creation Result: disc-4-2

## Task overview

disc-4-2 is the end-to-end validation pair to disc-4-1: while disc-4-1 authored the discovery-identity session skill, disc-4-2 exercises it. The audit produces a `findings.md` deliverable catalogue-ing any discrepancy between the skill's documented behaviour and what is autonomously observable. Findings flow to the Phase 4 review (disc-4-review) for the human-decision gate; no fixes happen inline. The task mirrors the disc-3-2 audit pattern — same no-fix discipline, same working-tree restoration requirement, same `generator/audit.md` + `audit-procedure.md` shape.

There is one meaningful adaptation compared to disc-3-2: disc-4-2's target (a conversational session skill) cannot be fully exercised autonomously. A discovery session is a live workshop with a human subject — the quality of question deployment, depth of answers, flow of re-entry, retrospective notes — all require human facilitation. The audit scope is therefore bounded to the autonomously-exercisable surface: documented structure, schema consistency with init's outputs, phase-gate presence, contract-element coverage, hypothetical-trace walks, artefact-format dry-run (parse a minimal synthetic appendix), portability re-grep. The dialogic portion is explicitly out-of-scope, recorded as the named observation **"Live facilitation not exercisable autonomously"** in every findings deliverable. The prompt makes this honesty-about-scope discipline explicit, and the evaluator's Phase Q checks for any narrative that would fabricate coverage of live facilitation.

## Template catalogue patterns referenced

Generator template: `generator/audit.md` — the pure-audit / no-fix-discipline template. Deliverable is a single markdown findings document; no other artefact is produced. The template's default deliverable structure (Header, Summary, Per-unit table, Findings, Recommendations, Out-of-scope, Git status) maps directly onto this task's needs. The adaptation here is audit-procedure.md pairing (following the disc-3-2 precedent) and the autonomous-vs-live boundary injection.

Generator sub-template: `generator/audit-procedure-template.md` (conceptually) — adapted into `generator/audit-procedure.md` in this task folder. Mirrors disc-3-2's runbook shape: Step 0 pre-flight, Step 1 read the target, Step 2 simulate init to produce populated tree, Step 3 audit discovery-identity end-to-end, Step 4 catalogue findings, Step 5 restore, Step 6 write deliverable.

Evaluator template: `evaluator/prompt-markdown-only.md` — adapted from disc-3-2's evaluator shape. Active phases are S (Structural Verification including no-fix check), P (Pattern-Parity against audit-deliverable default structure), Po (Portability Grep, relaxed form — working-directory citation permitted in header), Q (Qualitative Review with specificity, severity calibration, autonomous-vs-live honesty, init-findings routing, actionability checks).

Documentation template: `documentation/standard.md`. An audit task either produces clean findings or finds issues the phase review routes; no deviation template needed.

Template approach: **adapting** the disc-3-2 audit pattern directly, with a documented adaptation for the autonomous-vs-live boundary. No catalogue departure — the audit template fits cleanly. No new pattern proposed.

## Validations rationale

`validations: []` — single markdown findings deliverable, no automated runtime check applies.

- `type-check` — not applicable (no TypeScript)
- `lint` — no markdown lint configured
- `test` — not applicable
- `build` — not applicable
- `browser` — not applicable (this is skill authoring/audit work; no UI runtime)

The evaluator's Phase S (critical no-fix check: `.context/discovery/` is cleaned up, discovery-identity SKILL.md is unmodified, init SKILL.md is unmodified), Phase P (pattern parity against audit deliverable default shape plus the eleven required per-unit rows), Phase Po (portability re-grep, relaxed), Phase Q (specificity, severity calibration, autonomous-vs-live honesty, init-findings routing, recommendation actionability) collectively provide the assurance runtime tests would normally supply for an audit deliverable.

## Prompt design choices

The generator prompt is optimised for disciplined audit work that produces clean signal for the phase review. Key design decisions:

- **Audit-procedure runbook paired with the prompt.** Following disc-3-2's precedent, the step-by-step procedure lives in `audit-procedure.md` separate from the discipline-focused prompt. The prompt carries the no-fix rule, the autonomous-vs-live boundary, and the deliverable discipline; the procedure carries the mechanical steps. Separation keeps each file readable and reduces the coupling between "how to think about this" and "how to do this".

- **Autonomous-vs-live boundary made explicit and load-bearing.** The prompt, the context-references, the audit-procedure, and the evaluator all state the same discipline: the audit scope covers autonomously-exercisable properties; live facilitation is explicitly out-of-scope and recorded as a named observation. The evaluator's Phase Q has a specific critical-finding rule for any deliverable that fabricates live-facilitation coverage. This is a direct response to the project-memory note that conversational tasks cannot be meaningfully delegated to coding agents: the audit acknowledges the limit rather than pretending otherwise.

- **Simulated init as a prerequisite.** Discovery-identity loads state from `.context/discovery/`; the audit therefore needs a populated tree. The procedure simulates init (same pattern as disc-3-2 used) to produce the tree, exercises discovery-identity against it, then `rm -rf`s the tree before handoff. Step 5 restoration is non-negotiable and the evaluator's S.2 check verifies cleanup.

- **Init-findings routing.** Init's two open high findings (nested-fence in File 2, prose-only copy directives) are disc-3-review's territory, not this audit's. The procedure directs the generator to work around init frictions mechanically and record them as out-of-scope observations rather than catalogueing new init findings in Step 4. The evaluator's Phase Q checks that init findings were routed correctly (out-of-scope section, not main Findings section).

- **Per-unit verdict table with 11 rows.** Four phase gates + four contract elements + pre-init refusal + Boundaries + portability re-grep = 11 named units. Each gets a row with verdict and notes. This is the enumerable structure the phase review uses to decide whether Phase 5 replication proceeds. A missing row is a structural finding.

- **Recommendation actionability is strict.** The deliverable's Recommendations section must name which findings close what scope, estimate aggregate complexity, and make an explicit BLOCK/REQUEST_CHANGES/APPROVE recommendation to the reviewer. Vague "send this to the review" recommendations are flagged as process findings — the reviewer needs concrete scoping input.

- **Synthetic artefact dry-run discipline.** The procedure's Step 3d writes a minimal synthetic session artefact to parse the documented appendix shape, then deletes it. This is the one autonomous exercise that genuinely tests Element 4's format without requiring live dialogue. The evaluator's Phase Q checks the synthetic artefact was discarded (implied by the S.2 clean-tree check).

The evaluator prompt is tuned for audit-quality assessment:

- **S.1 + S.2 + S.3 layered checks on the deliverable and the working tree.** The deliverable's structure, the working-tree cleanliness, and the deliverable's own git status assertion are all independently verified. Divergence between the deliverable's assertion and the evaluator's independent check is a finding.

- **Phase Q's autonomous-vs-live honesty check.** A critical audit-quality failure is fabricated live-facilitation coverage. The evaluator re-reads the deliverable for any narrative simulating user responses or any verdict declaring full session acceptance "passed" without the out-of-scope marker.

- **Phase Q's init-findings routing check.** If the auditor catalogued new init findings in Step 4 (Findings) rather than Step 6 (Out-of-scope), the evaluator flags it as scope-containment violation — disc-3-review owns init.

- **Phase P's 11-row requirement.** The table row count is a measurable structural property; a deliverable missing rows is a finding.

## Concerns and risks

The autonomous-vs-live boundary is novel relative to disc-3-2. disc-3-2 audited an init route (write files, verify files exist), which is fully autonomously exercisable. disc-4-2 audits a conversational workshop skill, which is not. The prompt, context, procedure, and evaluator all carry the same discipline; the risk is a generator that misunderstands the boundary and either (a) fabricates live-facilitation coverage to appear complete, or (b) under-scopes the audit by treating the live portion as the whole task and producing thin findings. The evaluator's Phase Q autonomous-vs-live check catches (a); Phase Q specificity and per-unit verdict completeness catch (b).

Init's two open high findings are outside this audit's scope but may cause friction during the simulated init step. The procedure directs the generator to work around them mechanically (e.g., if File 2's nested-fence causes a clumsy code-block write, paste the content literally rather than patching the fence). A generator that patches init to make the simulation easier breaks the no-fix discipline and fails S.2. Risk is present but mitigated by the prompt's explicit "do not patch init" statement and the evaluator's S.2 `.frameworks/discovery/routes/init/SKILL.md` modification check.

The synthetic artefact dry-run (Step 3d) writes to `.context/discovery/subjects/audit-probe/` and deletes the directory before handoff. The S.2 clean-tree check verifies the deletion. Risk of a leaked `subjects/audit-probe/` directory surviving handoff: low but present; the evaluator's Phase S catches it.

Generator model choice: `sonnet` (matching the task's `default_model`). An audit is mechanical-discipline work rather than generative authoring; sonnet is right-sized. Opus would be over-spec'd; haiku would under-author the findings' specificity.

No blocking concerns. The disc-3-2 precedent is well-understood, the autonomous-vs-live adaptation is documented at every layer, the no-fix discipline is enforced identically, and the audit's output feeds the phase review's decision with the shape the reviewer expects.
