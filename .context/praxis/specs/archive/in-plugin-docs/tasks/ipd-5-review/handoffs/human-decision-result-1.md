# Human Decision Result — Phase 5 Review (ipd-5-review)

Recorded by the orchestrator from the main-thread decision gate.

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES — fix all**

Scope: every finding, all severities (fix-all explicitly includes Low).

- **M1 (Medium, doc-only)**: AVL row **A3** in `.context/praxis/specs/in-plugin-docs/spec.md` was not given its prescribed Phase 5 partial-evidence update (manifest prescribed A1, A3, A5; only A1 and A5 landed). Apply the A3 partial-evidence disposition for Phase 5 (hub help-tab/hub prose describing behaviours/concepts — prose drift assumption). Keep row Pending unless evidence warrants otherwise; do not overclaim to Confirmed.
- **L1 (Low)**: tip-paragraph **markup** is duplicated across the two render surfaces (MetaBox tab render and the hub render). Data is already single-sourced via `DocsHelpTabs::editorTips()`; factor the shared markup rendering so the paragraph markup is not copy-pasted, keeping rendered output byte-identical (the passing `DocsHelpTabsTest` and the hub render tests must stay green and unmodified-in-intent).

Routing: → review-fix step for code remediation.

## Decision 2: Lessons

**Approved.** No lesson recommendations were made (Section 2: none). Nothing to apply.

## Decision 3: Template Catalogue

**Approved — both recommendations.**

- **Rec 1 (medium)** — `templates/evaluator/prompt.md`: add a caveat to the `--testdox` test-run-confirmation guidance that a single `phpunit --testdox` invocation with multiple positional test-path arguments silently honours only the first; instruct running each test file in a separate `--testdox` invocation (or a directory/testsuite filter), never a space-separated list of file paths.
- **Rec 2 (low)** — `templates/documentation/deviation.md`: in the Assumption Validation Log update step, when the manifest / task-creation prompt names specific AVL rows, instruct the documentation step to enumerate that prescribed set and disposition each row explicitly (partial-evidence update, or record why no evidence was produced), rather than re-deriving candidate rows from scratch.

Routing: → review-fix applies both template-catalogue edits inline.

## Consolidated routing for review-fix

review-fix must honour this settled scope (do not re-ask the human):
1. Fix code findings M1 and L1.
2. No lesson-index edits.
3. Apply template-catalogue edits Rec 1 and Rec 2.
