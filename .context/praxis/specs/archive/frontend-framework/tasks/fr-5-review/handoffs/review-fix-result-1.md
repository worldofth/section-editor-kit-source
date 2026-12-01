# Review Fix — fr-5-review (Phase 5, wireframe route)

Scope was pre-decided by the human-decision step (`handoffs/human-decision-result-1.md`): **code — fix all** (both Low findings), **lessons — approve** (no catalogue change), **templates — approve** (apply all three Section 3 recommendations). All five changes applied inline. This is a markdown-only remediation surface (portable SKILL + behavioural-evidence record + praxis templates) — verified by re-reading/re-grepping, not by code gates. No SKILL prose changed, so no behavioural scenario needed re-running; the L1 fix is purely additive to the evidence record.

## Findings Addressed

| Finding | Severity | Status | File + change |
|---------|----------|--------|---------------|
| L1: Scenario 1's throwaway-fixture `sitemap.md` excerpt not independently re-verifiable post-cleanup | Low | Fixed | `tasks/fr-5-1/generator/validation-evidence.md` |
| L2: Generator handoff misattributes the Element 4 schema-parity re-audit to Phase 7 | Low | Fixed | `tasks/fr-5-1/handoffs/generator-result-1.md` |

### L1 — inline the throwaway fixture's `sitemap.md` content

In `tasks/fr-5-1/generator/validation-evidence.md`, Scenario 1 "Fixture setup" section, added an **"Inlined fixture `sitemap.md` content (verbatim, for post-cleanup re-verifiability)"** subsection immediately after the existing fixture-setup bullets. It inlines the throwaway fixture's single `## Starter-kit try page` block verbatim as a fenced block, carrying `page: "fr5-page"`, the full `purpose`, `intent`, `primary-cta: "Download the starter kit"`, and the `user-flow` `entry:`/`exit:` values recorded in the human-decision scope. The `purpose` / `primary-cta` / `user-flow` excerpts the Scenario 1 recording quotes are now re-checkable against this inlined record even though the on-disk fixture is gone. The on-disk fixture was NOT recreated — content inlined only (fixture tree confirmed still absent: `ls .context/frontend/subjects/wp-component-editor/targets/fr5-fixture` → No such file or directory).

### L2 — correct the Phase-7 re-audit misattribution

In `tasks/fr-5-1/handoffs/generator-result-1.md`, "Coordination notes" (line 66), replaced the clause claiming the priority-guide/page-scaffold parity "is re-audited in Phase 7 per the spec." The prose now states the wireframe Element 4 template parity was **verified at authoring time (this task)** against both live templates and spec Data Models with no divergence, and explicitly that it is **not** the subject of the Phase-7 audit — spec.md's only Phase-7 `cross-source-schema-parity` audit is scoped to the **pin** schema (the `design`/`library` SKILLs, the pin template, and Data Models), not the wireframe templates.

## Deferred Findings

None. Both findings were in scope ("fix all") and both were fixed.

## Lesson Changes Applied

None — the human decision was **approve** (accept the reviewer's disposition: no weight change, no new lesson). The lessons catalogue was not touched.

## Template Catalogue Changes Applied

All three Section 3 recommendations applied:

1. **(medium) Inline throwaway-fixture content into the evidence record before cleanup.** Primary guidance added to the generator template `templates/generator/general.md`, Conversational-vs-Autonomous Validation section, discipline 2 (Verbatim-recording-from-SKILL-prose) — a new **"Inline a throwaway fixture's quoted content into the evidence record BEFORE cleanup"** sub-paragraph directing generators to inline the fixture's literal quoted YAML/prose into the evidence file's Fixture Setup section before cleanup, scoped to self-authored throwaway fixtures (durable independently-owned sibling sources exempt). A matching backstop cross-check was added to the evaluator template `templates/evaluator/prompt-markdown-only.md`, Phase Behavioural-S5 (Cleanup Verification) — a **"Fixture-quote-inlined-before-cleanup cross-check"** paragraph directing the evaluator to confirm the inlined block exists for any fixture-sourced quote whose source was cleaned up, recording a Low (not Critical) finding when it is only described rather than inlined. Both cite fr-5-review L1 as origin.

2. **(low) Word-boundary invocation pattern for the project-tooling sweep.** In `templates/evaluator/prompt-markdown-only.md`, Phase Po canonical token set, stratum 2 (Project tooling), added a directive to **match tooling tokens as word-boundary invocation forms, never bare command-word substrings** — keep the enumerated `make up|make down|make ps` targets and, where a broader sweep is wanted, use invocation forms such as `make [a-z]` / `docker ` (trailing space) / `vite ` / `node scripts/` rather than a bare `make ` substring, which false-positives on the English verb "make" (the fr-5-1 "gates make that re-entry clean" line). The canonical set itself already used the safe enumerated `make`-target form; the change codifies the discipline explicitly so generators mirroring the sweep and future set-extensions stay clean by construction.

3. **(low) Partial-AVL third-option disposition.** In `templates/documentation/deviation.md`, Step 3a (Assumption Validation Log Audit), inserted a new checklist item 4 — **"Partial-evidence third disposition (first exercise of an assumption)"** — naming the "edit the `Validated When`/`Validation Method`/`Outcome` cells while leaving `Current Status` at `Pending`" option explicitly as a distinct third choice (not binary flip-to-Confirmed vs edit-nothing), with the honest-partial-scope `Outcome` wording and the frontend-framework A6 row cited as the structural precedent. The pre-existing "evidence does not support a change / out-of-scope" item was renumbered from 4 to 5; no cross-references to that number exist elsewhere in the template.

**Composition diagram sync:** Reviewed, no change needed. All three edits are in-place additions of guidance paragraphs within existing template files — no template file was created, renamed, or removed, and none of the three templates' purpose or applicability changed materially (each still serves the same role in the composition catalogue). `templates/composition-diagram.md` therefore requires no update.

## Validation

N/A — markdown-only deliverables (portable SKILL evidence record + praxis template files); no runtime type-check/lint/test/build/browser gate applies. Verification was by re-reading and re-grepping:

- L1 inlined block present (`Inlined fixture ... content`, `entry:` / `exit:` values) — confirmed.
- L2 corrected prose present, no residual "re-audited in Phase 7" claim, pin-schema scoping stated — confirmed.
- Rec 1 generator + evaluator paragraphs present — confirmed.
- Rec 2 word-boundary directive present — confirmed.
- Rec 3 third-disposition item present at Step 3a — confirmed.
- Throwaway fixture tree `.context/frontend/subjects/wp-component-editor/targets/fr5-fixture` still absent — confirmed.

No SKILL prose changed → no behavioural scenario re-run required.

## Recommend Re-Review

The two Low findings and three forward-looking template recommendations are remediated. A Phase-5 re-review is optional given both findings were Low, non-blocking, and confined to the evidentiary/handoff record + template catalogue; the orchestrator's documentation step can close Phase 5 on the strength of this remediation. Git add/commit deferred to the orchestrator per instruction.
