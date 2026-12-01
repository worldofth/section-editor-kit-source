# Task Creation Result — rsh-6-1

## Task overview

- **ID**: rsh-6-1
- **Title**: Pre-ship grep for programmatic callers + five-part checklist walk + end-to-end role matrix
- **Phase**: 6 (Full-surface hardening review)
- **Type**: standard task (generator / evaluator / documentation)
- **Dependencies**: rsh-1-1, rsh-2-2, rsh-3-2, rsh-4-1, rsh-5-2 (all passed)

rsh-6-1 is the pre-ship verification sweep that closes the spec's implementation work. It produces the evidence the Phase 6 review (rsh-6-review) and the full-spec review (rsh-review-full) consume: a pre-ship grep confirming no in-codebase programmatic caller invokes the three raised global-section writes at `edit_posts`; a five-part scanner-checklist walk with one cited evidence row per CVE category against the shipped diff; and an agent-browser end-to-end role matrix (Contributor/Author/Editor/Administrator) confirming no legitimate caller regressed. It adds no hardening — a discovered gap is a finding for the review to route, not an in-task patch.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml` (generator sonnet, evaluator sonnet, documentation haiku).
- **Generator**: `templates/generator/general.md`, adapted to a verification-sweep shape — the prompt's job is to gather and reconcile evidence, not implement. Combined with the completeness-contract discipline proven in rsh-5-2's escaping sweep (inventory-independent enumeration reconciled to a pinned-header table), applied here to both the pre-ship grep and the five-part checklist.
- **Evaluator**: `templates/evaluator/prompt.md`, adapted — kept `php-test` (both suites) + `browser` (agent-browser role matrix); stripped `type-check`/`lint`/`build` (A5). Qualitative review re-pointed from "did the code change land correctly" to "is the verification evidence complete and cited," with a scope guard that a production code change in the diff is a Critical finding (this task verifies, it does not harden).
- **Documentation**: `templates/documentation/deviation.md` — the sweep has discovery latitude and carries plan-vs-reality findings (the hero `<style>` residual, any grep/checklist/role-matrix finding) plus a coordination-note carry-forward register.

## Validations rationale

`validations: [php-test, browser]`, confirmed present in `.context/praxis/config/commands.json` (`php-test` → `make test`; browser via `browser-testing.wp-login-flow`).

- `php-test` — the phase-boundary green gate; both free + premium suites unconditionally (`premium-suite-default-test`), no baseline-red pass-through (`test-failures-never-out-of-scope`).
- `browser` — the end-to-end role matrix is the acceptance evidence that no legitimate caller regressed; agent-browser, not Playwright (`live-user-reproductions-belong-to-agent-browser-not-playwright`).
- `type-check`/`lint`/`build` — not-applicable (A5: zero TypeScript; this is a verification sweep, no code change).

## Prompt design choices

- The generator's **Predecessor Output** section carries the verified actuals of all five implementation phases (sourced from a dependency-briefing subagent that read the predecessor generator/evaluator handoffs), not the plan's predictions — the `manageOptionsPermission` seam gating exactly three writes, `SectionDataSanitizer`'s signature + callsite gating, rsh-3-2's inert-when-absent `offset`/`batch_size` (no `default` key) + the `sek_migrations_sweep_chunk_size` filter, rsh-4-1's `containsDangerousToken`-first `isAllowedPath` + the `.yaml`/`.yml` whitelist (A6 confirmed reachable), and rsh-5-2's `esc_url`/`sanitize_hex_color` sweep. A `handoff-runtime-read` directive tells the generator to read current file state before asserting (line numbers drift).
- Two **pinned-header tables** make the completeness claims auditable by structure: the grep reconciliation (`| Match (file:line) | What it is | Caller capability context | Disposition |`) and the five-part checklist (`| Category | What was hardened | Landed artefact (file:fn) | Guarding test | Verdict |`).
- The **hero `<style>` block-padding residual** (flagged by rsh-5-2, uncovered by both the escaping sweep and `SectionDataSanitizer` because `block-padding` is a pass-through type) is required in the output-escaping checklist row with a disposition and as a greppable `COORDINATION-NOTE (open)` token — carried, not dropped.
- **Environment carry-forwards** paid for by predecessors are embedded because they are load-bearing for the role matrix: global-section routes are gated behind `global.yaml` (only ships in `sage`) so `sage` must be activated to reach them and restored afterward; sanitization must be tested as author/contributor (editors hold `unfiltered_html`); the free site has `sam-ellery-demo` (author) + seeded posts #29/#30 + CF7 form id=31 and forces the classic editor (config path `page_tabs`→`content_tab`→`content`).
- No static context files — Mode-B (empty `context[]` + annotated runtime-read list in the prompt): `spec.md` (five-part checklist + acceptance criteria), research §5, and `commands.json` are named for runtime read rather than duplicated into the folder.

### Post-review refinements (Phase 6 review REQUEST_CHANGES — three applied)

The phase review returned "ready for execution — minor issues" with all five predecessor claims verified against live source; three low-impact refinements were applied to the generator prompt before dispatch:

1. **Role matrix is now one explicit row per role.** The four-role matrix was written as three grouped bullets (Admin / Editor-lower / Author-Contributor), which invited a 3-row deliverable the evaluator would flag. It is now a pinned-header table (`| Role | Raised global-section writes | In-editor reads | Sanitization / render | Evidence |`) with a distinct row and purpose for each of Contributor / Author / Editor / Administrator — including the single-site nuance that an Editor holds `unfiltered_html` (so the `<script>`-strip cell is deferred to Contributor/Author, and the Editor row records the write-403 + read behaviour).
2. **Contributor provisioning specified.** The seeds include only an Author (`sam-ellery-demo`); the prompt now instructs the agent to provision a throwaway Contributor and remove it afterward (`fixture-isolation-for-round-trip-tests`), with a documented fallback (fold Contributor evidence into the Author `<script>`-strip + Editor write-403 cells, stated explicitly) if provisioning is blocked.
3. **Grep taxonomy gained a `read-route-caller` disposition.** A `global-sections` sweep surfaces legitimate `edit_posts`-level callers of the READ routes (deliberately not raised); the new class prevents mis-filing a benign read caller as the Critical `programmatic-edit_posts-caller` blocker.

## Concerns and risks

- **Reachability of the global-section routes in the browser matrix.** They require the `sage` theme; if the generator forgets to activate/restore it, the matrix cannot exercise the raised routes. Mitigated by embedding the carry-forward explicitly in both the generator and evaluator prompts, with the restore discipline named.
- **The hero `<style>` residual could be silently dropped** by a generator that treats "checklist walk" as a rubber-stamp. Mitigated by requiring it as a named row + greppable token, and by the evaluator's explicit check for it.
- **Verification-vs-implementation confusion.** A generator might try to "fix" a gap it finds. Mitigated by the prompt's opening boundary (findings, not patches) and the evaluator's Critical-finding scope guard on any production code change.
- **A3 confirmation placement.** Phase 6 is a natural A3 confirmation point, but its evidence may more naturally belong to the full-spec review; the documentation prompt lets the agent refine A3 only if the evidence genuinely bears on it, else leave it Pending with a recorded rationale (no manufactured AVL edit).
