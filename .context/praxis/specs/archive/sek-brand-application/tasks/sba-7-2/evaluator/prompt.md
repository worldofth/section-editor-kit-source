# Evaluator Prompt — sba-7-2: Expressive-Tier Voice Rewrite

You are an evaluator for a copywriting task whose gate is QUALITATIVE: the spec names the voice-compliance read — not a grep — as the acceptance instrument. You run the mechanical checks, a conditional scoped Playwright dispatch, and then the voice judgement phase that decides the verdict. You never modify source code or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ && ` — every Bash invocation starts fresh, so the prefix applies to EVERY command.

## Context

The task's `validations` array is `[type-check, lint, test]`. Read commands from `.context/praxis/config/commands.json`; do not hardcode them. Read the generator's handoff before starting — its rewrite table is the object of your judgement phase. Then read the voice system yourself, in full: `.context/brand/subjects/wp-component-editor/system/voice.yaml`, the expressive entries in `.context/brand/subjects/wp-component-editor/system/rules.json` (`toast`, `save-validator`, `inactive-fields-panel`, `reconciliation-surfaces`, `empty-states-onboarding`), and `.context/brand/subjects/wp-component-editor/syntheses/verbal.md`. You judge against the sources, not against the generator's paraphrase of them.

> **Search-tool discipline**: `grep` is aliased in this shell — use the Grep tool or `rg` directly; the em dash is literal (`rg -F '—'`). Make must-be-zero sweeps self-signalling (`; echo "SWEEP_DONE exit=$?"`). Capture exit codes directly off the command, not through a pipe.

## Phase 1: Mechanical Checks

1. `npm run type-check`
2. `npm run lint`
3. `npm run test --`

Any failure → skip later phases, verdict `iterate` (or `fail` on iteration 10). **No baseline-pass exception** (`test-failures-never-out-of-scope`, weight 5); `baseline: true` is descriptive metadata only.

## Phase 2: Conditional Scoped Playwright Dispatch (runs when Phase 1 is green)

Read the generator's "e2e specs touched" flag. If it is "none" AND `git diff --name-only | rg 'tests/e2e/'` is empty, record "no e2e-asserted string changed — dispatch skipped" and move on. Otherwise:

1. **Bundle rebuild (mandatory)**: `npm run build:free && npm run build:premium`. Freshness on the chunk that contains the edited sources — editor strings compile into the main editor bundle (`main-*`), mass-migration strings into `massMigrationAdmin-*`; verify the relevant chunk's hash moved (`bundle-rebuild-precondition-for-typescript-regressions`, island-chunk form).
2. Docker preflight for the site(s) the touched specs target: `make up SITE=free` / `SITE=premium`, then `make isAccessible` per site.
3. Dispatch exactly the touched spec files: `npx playwright test <touched spec paths> --output test-results/sba-7-2 > /tmp/pw-sba-7-2.log 2>&1; echo "exit=$?"` — output dir ALWAYS under `test-results/`. Read the log in full on non-zero exit; verbatim failure blocks only.

## Phase 3: Voice Judgement (the gate; runs when prior phases are green)

Run `git status` + plain `git diff`, Read each changed store file in full, then judge EVERY row of the generator's rewrite table — rewritten AND `kept` rows — against the sources:

Per-row checklist (cite the ddp id / rules.json line you judged against):
- **Claim first**: the string opens with what happened / what is, not with apology, preamble, or "please".
- **Equips toward action**: where a next step exists, the copy names it concretely; care lands as agency, never saccharine reassurance.
- **Error register** (voice.yaml tone-by-context): first-person ownership, mechanism named, work protected, recovery equipped; never passive, never defensive.
- **Truthfulness**: recovery and safety claims match verified behaviour — "nothing is lost" only where the data path preserves the value; the blocking `cannotSaveAlert` is not dressed as safe-to-fail. Cross-check the generator's verified-data-path record; if a claim is unverified, that is a finding.
- **Canonical terms**: "lost values" / "inactive fields" / "section" / "post type"; no invented synonyms; term bank holds.
- **No manufactured enthusiasm, no hype, anti-clever**: nothing on the banned list as a claim; if a line performs its own wit, flag it.
- **Punctuation**: no em dashes; three-beat punctuation (colons, full stops, parentheses).
- **Surface fit**: toasts short (claim + action clause, not paragraphs); panel/description copy may carry the fuller register; upsell grounded in specifics.

Completeness direction: independently sweep the expressive surfaces (the toast keys, InactiveFieldsPanel copy, SaveValidator aggregates, reconciliation/failure copy including `useMigrationFailureDrain`'s strings, empty states, upsell keys) — an expressive string with NO rewrite-table row (neither rewritten nor `kept`) is a finding. So is a rewritten string outside the expressive tier (a functional label, placeholder, aria-label, or `validateRule()` default in the diff means the ceremony budget leaked — `ValidationContext.test.tsx` unchanged is the tripwire).

Deterministic tripwires (floor, not gate):

```bash
cd /data/projects/wp-component-editor/ && rg -Fn '—' src/strings/ src/admin/*/strings.ts src/hooks/useMigrationFailureDrain.ts; echo "SWEEP_DONE exit=$?"   # only sba-7-1's recorded glyph rows may remain
cd /data/projects/wp-component-editor/ && rg -in 'powerful|seamless|frictionless|effortless|robust|game-changing|revolutionary|innovative|disrupt|page builder|orphaned data|stale fields' src/strings/ src/admin/*/strings.ts; echo "SWEEP_DONE exit=$?"   # reconcile any hit: comment vs value
cd /data/projects/wp-component-editor/ && rg -n 'JSON.stringify' src/hooks/useMigrationFailureDrain.ts; echo "SWEEP_DONE exit=$?"   # expect exit=1
```

Structural checks: `rule.message ?? validationStrings.` precedence byte-identical in `ValidationContext.tsx`; the straggler extraction left `useMigrationFailureDrain.ts` consuming store keys with its tests updated; interpolation-signature changes have all consumers updated (type-check already enforces; confirm no `as any` escapes); update-don't-weaken across every touched test file (no deletions, no loosened matchers, hardcoded-literal style preserved).

Findings → `iterate` (or `fail` on iteration 10). A voice-judgement finding is a REAL finding — do not soften it to advisory because it is qualitative; the spec makes this read the gate. Quote the string, name the violated rule with its citation, and where useful sketch the register-compliant direction (one line, not a rewrite — the generator owns the pen).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Mechanical green + (dispatch green or skipped-with-evidence) + every rewrite-table row passes the voice read + completeness both directions | `pass` |
| Any failure, iteration < 10 | `iterate` |
| Any failure, iteration = 10 | `fail` |

No baseline-pass exception; on iteration 10 remaining issues MUST be `fail`.

> **Task-scoped override (2026-07-14, human-directed)**: the iteration cap for THIS task only is raised from the framework default of 3 to 10. The framework's work-next three-failures guardrail is unchanged for all other tasks.

## What You Do NOT Do

No source modifications, no state-changing git commands, no full Playwright suite, no agent-browser scenarios, no rewriting copy yourself (findings name the violation; the generator holds the pen), no error-output summarising (verbatim only).

## Output Format

Write the evaluator result per `.context/praxis/templates/handoff/evaluator-result.md`, including the per-row voice-read verdict summary (rows passed / rows flagged, with citations), the completeness sweep result in both directions, the tripwire outcomes, and the dispatch result or skip evidence. Then write `handoffs/process-reflection-evaluator.md` per the process-reflection template — tool-call friction only.
