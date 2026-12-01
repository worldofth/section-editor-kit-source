# Review Fix Result — ds-9-review (Phase 9: Changelog + consistency + deploy)

**Iteration**: 1
**Path**: inline (no task/sub-phase creation — small, markdown/YAML-only, 4 findings/recs across ≤6 files)
**Source review**: `handoffs/review-result-1.md` · **Human decision**: `handoffs/human-decision-result-1.md`
**Scope executed (honoured exactly, not re-scoped)**: Decision 1 (M1 + L1 + L2, fix all), Decision 2 (lesson summary rewrite), Decision 3 (both template recs).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: four re-carries written as narrative, not canonical greppable tokens | Medium | Fixed | Rewrote the "Opened (carried forward)" subsection of `progress/session-023.md` (lines ~169–180). The four re-carries now begin their own lines as canonical `COORDINATION-NOTE (open): [ds-9-1 → capture-top-up]` ×3 + `COORDINATION-NOTE (open): [ds-9-1 → domain-binding]` ×1 tokens, each with its full reason. `rg -c` on the file now returns 4 (was exit 1). A lead-in sentence explains the tokens supersede the ds-4-2 originals and the closed `[→ ds-9-1]` notes. |
| L1: three closed `[→ ds-9-1]` notes still `(open)`; three superseded `[ds-4-2]` tokens unreconciled | Low | Fixed | Flipped `session-019.md:60` (`[ds-7-1 → ds-9-1]`) and `session-021.md:79,80` (both `[ds-8-1 → ds-9-1]`) from `(open)` to `(closed: phase-9-review)`, appending a one-line CLOSED-at-ds-9-1 rationale to each. Reconciled the three `[ds-4-2]` tokens (`session-013.md:56,62,68`) from `(open)` to `(superseded: ds-9-1)` — they are the same three still-deferred capture items now re-carried by the live ds-9-1 tokens, so the ledger holds exactly one live token per item. Used `(superseded: ds-9-1)` rather than `(closed:)` because the work is still deferred (not done), just re-owned; a lead-in prose note records the supersession + points to session-023.md. |
| L2: handoff numeric slips (four→three badges; five→six importers) | Low | Fixed (no source change) | No file edit, per the recorded decision ("No source change required"). The wrong "four badges" figure is not echoed forward anywhere in this remediation. The slip lives only in the ds-9-1 self-report handoff and does not affect the site or the ledger. |

## Deferred Findings

None — all findings in scope were addressed.

## Lesson Changes Applied

- Rewrote the `summary` field of `enumerate-then-reconcile-for-completeness-contracts` (`lessons/index.yaml`) to make explicit that a completeness contract is satisfied only when the reconciliation lands in the **durable greppable artefact the downstream consumer scans** (the canonical per-item token / register line), NOT merely in prose narrative — reconciling in prose while the greppable ledger stays empty leaves the claim unbacked and the item silently vanishes from the sweep. Added `coordination-note ledgers` to the surface examples and a `sharpened at docs-site ds-9-review M1` origin note. No weight change (stays 3); no new lessons; no deprecations.
- Added a coherent **Sharpening (docs-site ds-9-review M1)** paragraph to the lesson detail file (`lessons/enumerate-then-reconcile-for-completeness-contracts.md`, Validation section) recording the two-part contract (enumerate-and-reconcile AND land each disposition in the greppable artefact) and the two template surfaces it was codified into, keeping index summary and detail file coherent.
- `lessons/index.yaml` re-validated as well-formed YAML after the edit.

## Template Catalogue Changes Applied

- **Rec 1 (high)** — `templates/documentation/deviation.md` (Step 3b, Coordination-Note Carry-Forward Register) and its mirror `templates/documentation/standard.md` (Step 3d, which carries the identical step): added a paragraph requiring **every note — open OR closed, freshly-emitted OR re-carried — to be a literal per-item token beginning its own line** (explicitly NOT a section header or a paraphrasing bullet, both invisible to the closure sweep), plus a **mandatory post-write self-grep verification** (`rg -n 'COORDINATION-NOTE \(open\)' <session>` count == carried set, recorded in the documentation-result handoff). Both include the ds-9-review M1 origin.
- **Rec 2 (medium)** — `templates/evaluator/prompt.md`: added a Phase 3 audit subsection **"Coordination-Note Closure Greppability Check (Deferred-Finding / Carry-Forward Tasks)"** requiring the evaluator to re-run `rg -n 'COORDINATION-NOTE \(open\)'` against the durable greppable artefact (generator handoff + any on-disk progress session) and reconcile the count, rather than trusting the generator's prose enumeration. Because the standard pipeline runs the evaluator before the documentation step writes the session, the check (a) still confirms the generator handoff presents re-carries AS canonical tokens, and (b) records that the documentation self-grep is a required gate the phase review must confirm on-disk; a prose-only enumeration with no greppable token is itself the flagged finding. Includes the ds-9-review M1 origin.
- **Composition diagram sync**: `templates/composition-diagram.md` reviewed. All three modified templates are already catalogued (evaluator/prompt.md subsection + reference; both documentation templates + the Coordination-Note register annotation at the mf-3-review entry). No file was added/renamed/removed and no template's purpose/applicability changed, so no subsection add/remove was structurally required. Consistent with the catalogue's changelog convention, appended an **"As of the ds-9-review update"** annotation to the existing Coordination-Note register entry recording the literal-per-item-token + self-grep requirement and the new evaluator Greppability Check, with the M1 origin.

## Required Post-Fix Verification (ledger greps clean)

Ran across `progress/` and `tasks/` as the decision required.

**Self-grep on the re-authored session (M1 gate):**
```
$ rg -c 'COORDINATION-NOTE \(open\)' progress/session-023.md
4
```
Count = 4, equal to the re-carried set (3 × capture-top-up + 1 × domain-binding). ✔

**Canonical LIVE tokens in the progress ledger (`^COORDINATION-NOTE \(open\):`):**
```
progress/session-023.md:173  [ds-9-1 → capture-top-up]  manifest.yaml two deferred shots
progress/session-023.md:175  [ds-9-1 → capture-top-up]  UsageIndexer empty-data gap
progress/session-023.md:177  [ds-9-1 → capture-top-up]  ~17 admin PNGs deprecation banner
progress/session-023.md:179  [ds-9-1 → domain-binding]  astro.config.mjs site unset
```
Exactly the four ds-9-1 re-carries — exactly one live token per still-deferred item, all four present. ✔

**Flipped / reconciled tokens confirmed no longer `(open)`:**
- `session-019.md:60` → `COORDINATION-NOTE (closed: phase-9-review): [ds-7-1 → ds-9-1] …`
- `session-021.md:79,80` → `COORDINATION-NOTE (closed: phase-9-review): [ds-8-1 → ds-9-1] …`
- `session-013.md:56,62,68` → `COORDINATION-NOTE (superseded: ds-9-1): [ds-4-2] …`

**Remaining `COORDINATION-NOTE (open)` hits are all non-ledger and expected (not live tokens):**
- `progress/`: `session-005/008/011/022` and `session-014` — the string appears only inside backticks within historical narrative prose ("no open notes" confirmations; a past ds-4-review review-fix description). None are line-start canonical ledger tokens.
- `tasks/`: prompt-instruction text (`*/documentation/prompt.md`, `*/review/prompt.md`, generator prompts), manifests, and immutable handoff records (`*/handoffs/*-result*.md`).
- One line-start canonical token survives in `tasks/ds-7-1/handoffs/documentation-result-1.md:48` (`[ds-7-1 → ds-9-1]`). This is an **immutable handoff provenance record**, deliberately NOT flipped — consistent with the spec's established convention where the ds-6-1 and ds-8-1 origin handoffs retained their `(open)` tokens after their live progress-session tokens were closed (ds-8-review L1 flipped only `session-017.md:88`, not the handoff). The reviewer scoped L1 to the three progress-session tokens only; leaving the handoff untouched honours that scope and the precedent.

## Validation

No content page (`*.mdx`) or `astro.config.mjs` changed — all edits are progress-session markdown, `lessons/` markdown+YAML, and praxis `templates/` markdown. Therefore no `docs-site` build re-run, tier-label leak grep, or cross-link check was warranted (Phase 9's site deliverable is byte-unchanged). `lessons/index.yaml` re-parsed as valid YAML after the summary edit. No `type-check`/`lint`/`test` tokens apply to these surfaces. No runtime source under `src/`, `_generated/`, or the plugins was touched, so the closure "green at HEAD" statement is unaffected.

## Recommendation

Remediation is small and mechanical (token flips + one section rewrite + metadata edits) but non-trivial in that it directly addresses the ledger-closure gate the full-spec review depends on. Recommend a re-review (ds-9-review iteration 2) to confirm M1/L1 closure before ds-review-full, then proceed to the full-spec closure sweep against the now-clean ledger.
