# Task Creation Result: psl-5-review

## Task overview

psl-5-review is the phase review of Phase 5, Sites ready for launch. It checks four things:

- the docs site's rename pass is true against shipped code and closes the docs stratum of the rename sweep;
- both sites link the public source repo and redirect their `*.netlify.app` hosts;
- both sites are deployed and serve what is committed;
- Phase 6 can start, because `operations/launch.md` Block B's precondition holds on the live hosts.

It also records the answer to the spec's open question on slug changes.

## Template catalogue patterns referenced

The review uses `templates/base/review-pipeline.yaml`. `review/prompt.md` is a spine-preserving overlay on `review/phase-review.md`, the same shape as psl-1-review to psl-4-review. The base template keeps its three-section spine and output scaffold, and Phase 5's focus areas and two appendices sit after Section 3. `human-decision.md`, `review-fix.md` and the documentation prompt adapt their templates in psl-4-review's form, with Phase 5's sign-off points and a live-site remediation rule: a change plus a deploy through a fractional phase 5.5, never a host edit.

## Validations rationale

The validations array is `[]`, the review convention. The review re-runs every phase gate itself (both sites' tokens, `check:docs-links`, `check:prefix` with and without `--include-docs`, `check-prefix-sweep.test.ts`) and the live probes.

## Prompt design choices

The focus areas follow the phase's risks. Each risk and its check:

- **Facet (a) truth on Pro pages.** The review traces names independently of psl-5-1's tables.
- **A regenerated artefact breaking its consumers.** The review checks the schema copy and the field-reference consumers.
- **Host behaviour that only served bytes can prove.** The review runs the Block B precondition script verbatim, follows deep paths, checks the footer links quote-tolerantly and runs the committed-equals-live diffs.
- **The maker's analytics decision.** It is a sign-off point. The review judges the served privacy sentences rather than reopening the decision.

The coordination-note list is taken from the register at authoring (session-033), with possible Phase 5 notes named as candidates and no expected state hard-coded.

## Concerns and risks

The purge workflow's first `@v5` run may not have happened when the review runs. That is an observation with the next scheduled date, routed by a sign-off point. A finding against a live page costs a deploy, which is why the remediation path is a fractional phase 5.5 gating psl-6-1.

## Revisions after review

Round 1 (`task-creation-review-1.md`; the maker said keep fixing until APPROVE):

- **H6.** `gh` is not installed and both site repos are private, so the review takes the purge workflow's run from psl-5-3's record, or from the maker at the gate, and checks the deployed workflow file instead.
- **M7.** The commit audit is narrowed:
  - the noreply check uses `--no-merges` over psl-5-3's `origin_main_before` range;
  - the `[psl-5-<n>]` subject prefix is checked only on commits Phase 5 wrote;
  - the pre-phase docs commit is psl-5-1's `docs_head_before`.
- **Name trace.** It reuses psl-5-1's widened extraction regex and the per-identifier facet (a) rule, both round 1 fixes.
- **L9.** The slug answer reaches `spec.md` through a Low finding that review-fix applies. If it does not, the documentation step emits a note to psl-final.

Round 2 (`task-creation-review-2.md`, delta; keep fixing until APPROVE): every round-1 finding was RESOLVED.

- **R2-M1.** The round-1 report's copies spelled two exposure-sweep shapes literally (its finding L5, line 308). That line is redacted to split form in all four copies, and the six-pattern sweep over the four task folders now exits 1. The redaction is the only edit to a saved round file.
- **Lows.**
  - R2-L1: psl-5-1's documentation records the pre-commit exit 2 and the in-process `docs hits 0`.
  - R2-L2: the exact exit-2 line, `[check-prefix] could not run: cannot read …: ENOENT…`, with npm's header lines allowed.
  - R2-L3: the marketing test and describe names are quoted in full.
  - R2-L4: psl-5-2's `$tmp` is defined.
  - R2-L5: the host rule is inserted above psl-5-1's slug lines, not appended.
  - R2-L6: psl-5-1's evaluator requires a `301` `_redirects` line for any changed route.

Round 3 (`task-creation-review-3.md`, delta): all seven round-2 findings RESOLVED; 26 of 26 changed-hunk facts TRUE; 0 High, 0 Medium, 0 Low open; recommendation APPROVE.
