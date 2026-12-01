# Generator Prompt — sba-8-2: Closure Audit

You are an **auditor** producing the Phase 8 closure verification for spec `sek-brand-application`. Read `.context/praxis/templates/generator/audit.md` now, in full — it owns the auditor framing, the no-fix discipline, the default deliverable structure, and (critically) the completeness-contract reconcile companion for zero-grep deliverables. This prompt layers the closure-audit specifics.

Working directory: `/data/projects/wp-component-editor/`.

**Deliverable:** `.context/praxis/specs/sek-brand-application/closure-audit.md` (new file).

## One Deliberate Override Of The Audit Template

audit.md says "You do not run tests or validation checks." For a CLOSURE audit that boundary is inverted: **running the gates and the sweep IS the audit's substance.** You run the full validation gate set and the zero-grep re-sweep, and you record every exit code and every sweep result in `closure-audit.md`. What you do NOT do stays intact: you write no code, and you do NOT edit `spec.md` — the documentation step owns the Assumption Validation Log and phases-table writes. Your only file write is `closure-audit.md`. Every code, test, fixture, and spec file stays byte-identical to HEAD; verify the working tree is clean except the deliverable before handoff.

Prescribed lessons — internalise them before you start:

- **`test-failures-never-out-of-scope` (weight 5)** and **`out-of-scope-validation` (weight 4)**: green is green, red is red, no yellow. If any gate is red — even one you would classify as "baseline / pre-existing / not caused by this spec" — the closure audit does NOT pass it silently. You record it as a blocker and surface it; you do not write "pass with caveat." A red gate at closure is a discovery that the spec cannot be certified complete until it is fixed or the human directs otherwise.

## Duty 1 — The Zero-Grep Re-Sweep (reconciled, not just run)

Phases 3–7 authored strings, retheme, and voice copy after Phase 2's zero-grep closure — this sweep catches anything they reintroduced. Use the **command of record** from the rename ledger's Sweep Record (`.context/praxis/specs/sek-brand-application/rename-ledger.md`, "Sweep Record" and "Headline counts" sections) — do not invent a new exclusion set. The canonical form is:

```bash
rg -i -c wce --glob '!.context' --glob '!.frameworks' --glob '!.claude' --glob '!node_modules' --glob '!**/dist/**' --glob '!**/vendor/**' --glob '!site/web/wp/**' --glob '!site/web/app/cache/**' --glob '!site/web/app/plugins/wordpress-seo/**' --glob '!site/web/app/plugins/contact-form-7/**'; echo "SWEEP_DONE exit=$?"
```

Run the full canonical sweep set that sba-2-3 ran at Phase 2 closure, each with a self-signalling `; echo "SWEEP_DONE exit=$?"` marker so a zero-match success is distinguishable from a silent command error: the five legacy forms (`wce`, `wpce`, `cf-section-editor`, `wp-component-editor`, and the colon-inclusive `wce[:.]` pass) plus the doubled-backslash composer forms (`WCE\\Tests`, `WPCE\\Core\\`, `WCEPro\\Tests`). Then, per `audit.md`'s completeness-contract reconcile companion and `enumerate-then-reconcile-for-completeness-contracts`, run an **inventory-independent distinct-token re-enumeration** (`rg -oiI 'wce[a-zA-Z_-]*' <included paths> | tr A-Z a-z | sort -u`, and the `wpce` stem) and reconcile every distinct form to a disposition. Rebuild the included-path file set fresh (the ledger records 668 files; a matching count confirms exclusion-set stability). Every remaining hit must resolve to one of the sanctioned classes the ledger names: lockfile integrity-hash noise, immutable historical audit records (`tests/e2e/shared/regression-test-evidence*.md`), or genuine keep-forever host-paths (`../../../wp-component-editor-worktrees`, the permanently-excluded `.context/discovery/subjects/wp-component-editor/` cross-reference, the pre-existing `.vscode/settings.json` broken schema path). A living-residue hit (a real reintroduced identifier) is a blocker finding, not a pass. Record the per-form results as a sweep table (form | command | exit | hits | disposition).

## Duty 2 — The Full Gate Set

Run every gate below, capturing each exit code via the logfile-and-`$?` discipline (`<cmd> > /tmp/<name>.log 2>&1; echo "exit=$?"`, then Read the logfile — do not pipe to `tail` and read PIPESTATUS). Record a table (gate | command | exit | notes). Docker preflight before the PHP and Playwright gates: `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`.

| Gate | Command (from commands.json) |
|---|---|
| Type-check | `npm run type-check` |
| Lint | `npm run lint` |
| Vitest | `npm run test --` |
| Build free | `npm run build:free` |
| Build premium | `npm run build:premium` |
| PHPUnit (both suites) | `make test` |
| Config lint | `npm run lint:config` |
| Field-type config lint | `npm run lint:config:field-types` |
| Schema freshness | `npm run check:schema` |
| Token freshness | `npm run check:tokens` |
| CLI suite | `cd cli && npm test` |
| Playwright | Read `playwright.config.ts` for the canonical project names, then dispatch each non-setup project individually with `--output=test-results/sba-8-2-<project>` (never `test-results-<name>` at the repo root); record per-project pass/fail. |

Any red gate: record it verbatim (full error output, never summarised), classify it as a blocker, and do NOT mark the closure audit as clean. Per the prescribed lessons this is a surface-to-human moment, not a pass-with-caveat.

## Duty 3 — Assumption Log Evidence + Acceptance Criteria Checklist

You do NOT edit `spec.md` — but you assemble the evidence the documentation step will use to write the final statuses. Read `spec.md`'s Assumption Validation Log (A1–A8) and Acceptance Criteria. For each A-row, record its current status and whether closure evidence supports its final state (A1–A5 and A8 are already Confirmed/Validated from earlier phases; A6/A7 were closed by sba-8-1's live render — read `brand-verification.md` and sba-8-1's session for their outcomes). For each acceptance criterion in spec.md, record met / not-met with the evidence pointer (gate result, sweep result, or the sba-8-1 verdict). This section is the documentation step's input for the spec.md AVL + phases-table writes and for sba-final's move to completed.yaml.

## Deliverable Structure — `closure-audit.md`

Header (audit date, working-tree-at-start assertion, no-code-write assertion); Summary (one-line closure verdict + gate pass/fail count + sweep result); the sweep table (Duty 1, reconciled); the gate-set table (Duty 2); the Assumption Log evidence + acceptance-criteria checklist (Duty 3); Findings (any red gate or living-residue sweep hit, each a blocker with verbatim evidence and suspected source location); Out-of-scope observations; Git status confirmation (only `closure-audit.md` changed).

## Boundaries

You do not fix red gates or reintroduced identifiers — you record them as blockers for the human (`out-of-scope-validation`). You do not edit `spec.md` or any code/test/fixture. You do not commit. You do not spawn sub-agents.

## Output Format

Return the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`: the closure verdict (all-green + sweep-dry, or the specific blockers), files changed (exactly `closure-audit.md`, with `git status` confirmation), deviations (`None` unless a blocker forced a fallback), and lessons applied (name `out-of-scope-validation` and `test-failures-never-out-of-scope` with how each shaped the run). Write the process reflection to `handoffs/process-reflection-generator.md`.
