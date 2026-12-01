# Review Fix — ds-9-review: Phase 9 (Changelog + consistency + deploy)

Remediate the approved findings from the Phase 9 review report. Adapts
`.context/praxis/templates/review/review-fix.md` — read that template in full at runtime and follow
its two execution paths (inline fix vs task/sub-phase creation), its complexity thresholds, its
lesson- and template-catalogue-change handling, and its validation and progress-documentation steps.

## Scope is already decided — do not re-ask

The human-decision step has already recorded the scope (which code findings, which lesson
recommendations, which template catalogue updates). Read the human-decision handoff
(`handoffs/human-decision-result.md`) and honour those decisions. Present the scope you are about to
execute for confirmation, but do NOT re-run the scoping dialogue from scratch — the base template's
"present findings, ask what to fix" step is already satisfied by the human-decision handoff. ("Fix
all" means every severity including Low.)

## Phase-9-specific remediation guards

Phase 9's deliverable is the Changelog page, a whole-site consistency sweep, the two unlinked-page
dispositions, and deploy/`site` verification. Apply these guards to any fix:

- **Content fixes are prose/MDX edits.** A changelog stub/fabrication fix rewrites `changelog.mdx`
  (grounding the version in the plugin header — `spec-assumption-verification`; NOT generated-from-git).
  A tier-label leak, an ad-hoc-vs-shared-component badging inconsistency, or a mis-targeted cross-link
  is an edit to the offending page. Replace the problematic prose — do not layer a correction alongside
  it.
- **Premium tier-label discipline.** Any leak of build/flag/`global.yaml`-gating/cross-plugin/licensing
  mechanics is fixed by rewriting to badge product tier only, via the shared `Premium.astro` /
  `PremiumAside.astro`. Never expose the mechanism.
- **Unlinked-page disposition.** If a page was left present-but-undecided, complete its disposition per
  the recorded decision (delete / promote / relocate). A delete removes the file and confirms no page
  cross-links its slug; a promote wires it into `astro.config.mjs` with the "unlinked page" note removed
  and real framing. Do NOT leave either page in an intermediate state.
- **Deploy / `site`.** If the finding is a fabricated `site` URL, the fix is to REMOVE it (leave `site`
  unset) and re-defer L3 via a coordination note — never substitute another guessed URL. If a real URL
  genuinely exists and `site` was wrongly left unset, set it and confirm `sitemap.xml` emits. Do not add
  a `docs-site/netlify.toml`; do not edit the root `netlify.toml` topology unless the finding is
  specifically a topology regression.
- **Coordination-note ledger.** If the finding is a silently-surviving open note, disposition it —
  close it (`COORDINATION-NOTE (closed: ds-9-1)`) if this phase resolved it, or re-carry it
  (`COORDINATION-NOTE (open): [ds-9-1 → capture-top-up | domain-binding] …`) with its reason. This is
  the last content phase; leave a clean ledger for ds-review-full.
- **Author-in-place**: do not re-slug pages; the only legitimate `astro.config.mjs` edits are a promote
  or the conditional `site` set. Do not edit any file under `src/`, `_generated/`, or the plugins — a
  docs review does not remediate app source; a genuine source-accuracy problem is fixed by correcting
  the docs prose to match source.
- **AVL (A3)**: if the finding is an overclaimed A3 close (Confirmed without a real live deploy), the
  fix is a `spec.md` edit reverting A3 to `Refined` with the local-build re-verification recorded as
  supporting evidence. Run `git diff -- spec.md` after any AVL edit. ds-1-review L3 is NOT an AVL row.

## Post-fix validation

If any content page or `astro.config.mjs` changed, re-run `cd docs-site && npm run build` and confirm
it exits clean, and re-run the consistency sweep (the tier-label leak grep + the open-note sweep). If a
page was deleted, confirm no dangling cross-link remains. If a lesson or template catalogue change was
approved, apply it inline (metadata edits, always applied regardless of the code-fix path) — and if any
template FILE under `templates/` was added/renamed/removed or materially changed, update
`templates/composition-diagram.md` in the same pass per the base template's checklist.

Record a `type: review-fix` progress session (the documentation step also runs and is the single
status writer). Recommend a re-review after non-trivial remediation.
