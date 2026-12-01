# Review-Fix Result: Phase 2 Review (ipd-2-review)

**Iteration:** 1  
**Path:** Inline Execution (documentation/config only; well under the 5-file inline threshold)  
**Scope source:** `handoffs/human-decision-result-1.md` ("approve all") — honoured verbatim, no re-scoping.  
**Code remediation:** None (Decision 1 APPROVE; L1 acceptable-by-design, not touched).

## Findings Addressed

| Finding | Severity | Decision | Action |
|---|---|---|---|
| L1 — two identical-literal `Learn more` label methods | Low | APPROVE (acceptable by design) | **No change** — idiomatic WP i18n; task brief asked for two link-label methods. Left exactly as shipped. |

No Critical / High / Medium findings existed. No code files were modified.

## Deferred Findings

None. Decision 1 was APPROVE with the single Low explicitly ruled no-action, so nothing was deferred.

## Lesson Changes Applied (Decision 2)

| Lesson | Change | File |
|---|---|---|
| `config-enablement` | weight **1 → 2** (second effective application; prescribed again for ipd-3-1) | `.context/praxis/lessons/index.yaml` |

- Detail file `lessons/config-enablement.md` carries **no** weight field (weight lives only in the index), so no mirror edit was required.
- `total_lessons` unchanged at 81 — no new lesson (Decision 2 explicitly approved "no new lessons").

## Template Catalogue Changes Applied (Decision 3)

**Recommendation 1 (3.1) — `admin-url-quoting` note.** Added an `admin-url-quoting` key under `.context/praxis/config/commands.json` § `browser-testing`: agent-browser `open` targets containing a query string (`admin.php?page=...`) must be quoted, because zsh glob-expands the bare `?` and fails with `no matches found` before the browser is reached.

**Recommendation 3 (3.3) — evaluator admin-chrome idiom.** Added a Patterns bullet to `.context/praxis/templates/evaluator/prompt.md` § browser phase (immediately after the "wp-admin page-body refs require a scoped snapshot" bullet): WordPress admin-chrome controls (Help dropdown toggle, Screen Options) use the `snapshot -i` then `click @ref` idiom — a label/role locator such as `agent-browser find role button Help click` returns a Zod validation error and burns an iteration.

- **Composition-diagram sync line:** `.context/praxis/templates/evaluator/prompt.md` materially changed, so `.context/praxis/templates/composition-diagram.md` was updated in the same pass — added an "As of the ipd-2-review update (in-plugin-docs Phase 2, Recommendation 3)" entry under the `### evaluator/prompt.md` changelog ledger (matching the existing per-review entry convention). No template file was added / renamed / removed, so no catalogue-structure or Suited-for edits were needed.

**Recommendation 2 (3.2) — carry-forward, NOT a base-template edit.** As directed, no evaluator prompt was fabricated for the un-authored ipd-3-1 / ipd-5-1 folders. The "neither default Docker site ships an unconfigured/eligible theme for the config-gated branch → route the evaluator straight to the PHPUnit-render fallback (`browser-crash-fallback-via-analysis`) with one confirmatory screenshot" precondition was recorded durably as a `carry_forward` note on **both** the `ipd-3-1` and `ipd-5-1` task entries in `.context/praxis/specs/in-plugin-docs/tasks/index.yaml`. Those entries have empty `folder:` fields; the task-creation step reads the task's index entry when authoring the folder + evaluator prompt, so the note is positioned exactly where that step will consume it. (Each note cites ipd-2-review Decision 3.2 as its origin.)

## Validation Results

Decision 1 was APPROVE with no code remediation, so the phase's code gate (Docker preflight → `make test` both suites → voice-ban grep → in-browser link/tab confirmation → `dist` byte-parity) did **not** run — no plugin source was touched, so there is nothing for those gates to validate. The edits are documentation/config only. The applicable validations:

| Check | Status | Notes |
|---|---|---|
| `commands.json` JSON parse | PASS | `python3 json.load` clean |
| `tasks/index.yaml` YAML parse | PASS | `python3 yaml.safe_load` clean |
| `lessons/index.yaml` YAML parse | PASS | `python3 yaml.safe_load` clean |
| Plugin source / `dist` | UNCHANGED | no code edits made this step |
| `git commit` | NOT RUN | orchestrator owns commits (`agent-git-discipline`) |

## Files Touched

1. `.context/praxis/lessons/index.yaml` — `config-enablement` weight 1 → 2.
2. `.context/praxis/config/commands.json` — `browser-testing.admin-url-quoting` note added.
3. `.context/praxis/templates/evaluator/prompt.md` — admin-chrome `snapshot -i` + `@ref` Patterns bullet added.
4. `.context/praxis/templates/composition-diagram.md` — matching `evaluator/prompt.md` ledger entry (sync).
5. `.context/praxis/specs/in-plugin-docs/tasks/index.yaml` — `carry_forward` notes on `ipd-3-1` and `ipd-5-1`.
6. `.context/praxis/specs/in-plugin-docs/progress/session-006.md` + `progress/index.yaml` — `type: review-fix` progress note registered.

## Re-Review Recommendation

**Not warranted.** All edits are documentation/config settled by the human-decision gate; there was no non-trivial code remediation. Proceed to Phase 2 review documentation, then Phase 3 (ipd-3-1).
