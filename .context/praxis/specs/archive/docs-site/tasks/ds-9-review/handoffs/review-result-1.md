# Review Result: ds-9-review (Phase 9 — Changelog + consistency sweep + deploy)

**Verdict**: REQUEST_CHANGES
**Iteration**: 1
**Report**: `.context/praxis/specs/docs-site/reviews/phase-9-review.md`
**Diff reviewed**: `129477d0..88be57d7` (ds-9-1 commit) — this is a fresh review (no prior phase-9 report exists).

## Findings

| ID | Severity | Summary | Fix surface |
|----|----------|---------|-------------|
| M1 | Medium | The four freshly re-carried coordination notes were written as narrative in `session-023.md` (lines 169–180), NOT as canonical greppable `COORDINATION-NOTE (open): [ds-9-1 → …]` tokens (contra documentation prompt Step 6). `rg 'COORDINATION-NOTE (open)' session-023.md` → exit 1. ds-review-full's closure sweep will not surface them; the `[ds-9-1 → domain-binding]` re-carry has no backing token anywhere and silently vanishes. | `progress/session-023.md` — re-emit 4 canonical `(open)` tokens |
| L1 | Low | Three genuinely-closed `[→ ds-9-1]` notes still carry `COORDINATION-NOTE (open)` on disk (`session-019.md:60`, `session-021.md:79`, `session-021.md:80`) — false-open in the sweep. The three superseded `[ds-4-2]` tokens (`session-013.md:56,62,68`) are not reconciled. Mirrors ds-8-review L1 register-hygiene. | Flip the 3 `[→ ds-9-1]` tokens to `(closed: phase-9-review)`; reconcile the 3 `[ds-4-2]` tokens |
| L2 | Low | Handoff self-report numeric slips (no site defect): "four" premium sidebar badges (actual **three**), "five" pages importing Premium components (actual **six**, incl. `changelog.mdx`). Already flagged by the evaluator. | None — do not echo "four" forward |

No Critical or High findings.

## Per-criterion assessment (Appendix A closure contracts)

| Contract | Verdict |
|----------|---------|
| Changelog present / hand-curated / version grounded / not generated-from-git | PASS |
| Whole-site tier-label discipline (leak grep clean) | PASS |
| Unlinked-page dispositions terminal, no dangling reference | PASS |
| Cross-link integrity | PASS |
| Deploy / `site`-sitemap topology (no fabricated URL) | PASS (Acceptable-B: `site` unset, L3 re-deferred) |
| Coordination-note ledger clean/greppable | **FAIL** (M1 + L1) |
| AVL A3 disposition (stays Refined, no overclaim) | PASS |
| Scope containment | PASS |

## Validation results (independently re-run)

- **docs-build**: `cd docs-site && npm run build` → exit 0. 43 fragments emitted, 33 pages, Pagefind index built, sitemap `[WARN]` present (expected, `site` unset), no `dist/sitemap*.xml`.
- **Tier-label leak grep**: 1 benign hit (`changing-config-safely.mdx:86`); `config-editor.mdx` cross-plugin claim verified against live PHP (`is_plugin_active`, no gating machinery). PASS.
- **Unlinked-page disposition**: both deleted; `rg 'field-types/select|premium-badge-demo'` → 0 hits. PASS.
- **Image sweep**: img-sweep-exit=1 (no embedded images). PASS.
- **Deploy**: `netlify.toml` intact, root-only; no `site:` key; no fabricated URL. PASS.
- **Coordination-note sweep**: `rg 'COORDINATION-NOTE (open)' session-023.md` → exit 1 (canonical tokens absent). FAIL → M1.
- **Scope**: name-status → only the 4 content files. PASS.

## Lesson verification (ds-9-1's three prescribed)

- `spec-assumption-verification` (w3): confirmed, code-evidenced (plugin version re-read; select.mdx cross-link grep actually run + fixed before delete; no A3 overclaim).
- `enumerate-then-reconcile-for-completeness-contracts` (w3): applied for the two content contracts; **under-applied on the coordination-note ledger** — enumerated/reconciled in narrative but not into the canonical greppable register (root of M1). Candidate summary sharpening (Section 2), defer to human.
- `test-failures-never-out-of-scope` (w5): confirmed (build green after every edit; dependency fixed in scope).

## Template recommendations (Section 3)

1. **(high)** `templates/documentation/deviation.md` § coordination-note register step: require each note as a **literal per-item token on its own line** (not a section header/paraphrase) + a self-grep verification (`rg 'COORDINATION-NOTE (open)' <session>` count == re-carried set).
2. **(medium)** `templates/evaluator/prompt.md` § coordination-note-closure check: re-run the `(open)` grep against the written session (not only cross-check the generator's enumeration).

## Recommended review-fix scope

Small, no source change: (1) re-emit the four re-carries as canonical `COORDINATION-NOTE (open): [ds-9-1 → capture-top-up|domain-binding] …` tokens in `session-023.md`; (2) flip the three closed `[→ ds-9-1]` tokens to `(closed: phase-9-review)` and reconcile the three `[ds-4-2]` tokens so exactly one live token backs each still-deferred item; (3) re-run `rg 'COORDINATION-NOTE (open)'` across `progress/` + `tasks/` to confirm a clean, correctly-owned ledger before ds-review-full. Optionally apply the two template recommendations if the human approves at the decision gate.
