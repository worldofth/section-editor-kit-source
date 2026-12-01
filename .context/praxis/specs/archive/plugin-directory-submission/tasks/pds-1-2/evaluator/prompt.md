# Evaluator: pds-1-2 — Gate the Global Sections upsell out of the free build

You are an evaluator. You run the TypeScript/build gate set, verify the free bundle is upsell-clean and the premium bundle unchanged, and review the change, all in one assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/prompt.md`. Follow its error-capture rule (redirect to a logfile and read `$?`; never pipe to `tail` for an exit code), Viewing Generator Changes, Build Invariant — Deletion-Completeness Check, Verdict Rules (no baseline-pass exception, per `test-failures-never-out-of-scope`) and "What You Do NOT Do" sections. There is no browser phase and no PHP gate for this task. Mark `browser` and `php-test` as `not-applicable`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Use `rg` or the Grep tool; `grep` is aliased.

Read the generator handoff (latest `handoffs/generator-result-*.md`) first. The `validations` are `[type-check, lint, test, build:free, build:premium]`. Take the commands from `.context/praxis/config/commands.json`.

## Phase 1: Mechanical checks (collect-all)

Run each and capture the exit code from the command itself:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check > /tmp/pds-1-2-e-tc.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run lint > /tmp/pds-1-2-e-lint.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run test > /tmp/pds-1-2-e-test.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run build:free > /tmp/pds-1-2-e-free.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run build:premium > /tmp/pds-1-2-e-prem.log 2>&1; echo "exit=$?"
```

Run the full test suite, not only the two named test files. Any failure: capture verbatim, skip Phase 3, verdict `iterate` (or `fail` on iteration 3).

## Phase 2: Bundle invariants (always run, after your own rebuilds)

1. **Free deletion completeness (hard gate).** Over the free compiled output, excluding maps:

   ```bash
   cd /data/projects/wp-component-editor/ && FD=site/web/app/plugins/section-editor-kit/dist; for t in 'GreyedOutTab' 'Install Section Editor Kit Pro' 'example.com/section-editor-kit-pro' 'section-editor-kit-pro'; do rg -F -l -g '!*.map' "$t" $FD; done; echo "sweep-done"
   ```

   Pass only if the output is exactly `sweep-done`. Paste it verbatim.
2. **Premium regression guard.** `rg -F -l 'GreyedOutTab' site/web/app/plugins/section-editor-kit-pro/dist/assets -g '!*.map'` returns at least one file, and `rg -F -l 'Install Section Editor Kit Pro' site/web/app/plugins/section-editor-kit-pro/dist/assets -g '!*.map'` also hits (the copy moved modules but premium still ships it).
3. **Moved-strings module is free-absent.** Identify the new strings module from the diff and grep one distinctive identifier from it (its export name) in the free compiled JS. Expect zero hits.
4. **Map residue inventory present.** The handoff carries the source-module-by-token inventory for the free `.map` files. Re-run a quick check that the inventory's module list matches reality, for example by parsing the free `main-*.js.map` `sources`/`sourcesContent` with a short `node -e` snippet. Map hits are expected and NOT a failure; an absent or wrong inventory is a finding.
5. **pds-3-2 inventories present and sane.** The handoff carries a "Pro-only identifiers" list: spot-check three names with `rg -F -l -g '!*.map'`, each present in the pro dist and absent from the free dist. It carries a "Placeholder-host inventory". Re-run `rg -n -o -g '!*.map' '.{0,40}(localhost|example\.(com|invalid)).{0,40}' site/web/app/plugins/section-editor-kit/dist` yourself (bounded `{0,40}`, not a fixed `{40}`, which silently matches nothing near a line edge) and confirm every hit is listed and classified. Any hit classified `link` is a finding, since a placeholder link ships to users.
6. **Baseline rows.** Read `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md`, enumerate the rows dispositioned `fix:pds-1-2`, and confirm the handoff's baseline table resolves every one with evidence.

## Phase 3: Qualitative review

Run `git status` and `git diff`; Read each changed file. Assess:

- **Gate shape.** Both the `TabsTrigger value="global-sections"` and the `TabsContent value="global-sections"` are prefixed with `__FEATURE_FIELD_GLOBAL_SECTION__ &&`, and the existing `!isGlobalSectionEditContext` runtime guard is preserved. No new `__FEATURE_*__` constant was added. `vite-plugins/feature-flags.d.ts`, `vite.config.ts`, `vite-plugins/feature-flags.ts` and `build-profiles/*.yaml` are untouched.
- **Strings move.** `globalSectionsUpsellDescription`, `installProCta`, `learnMoreLabel` (with its `// GreyedOutTab` group comment) and the URL literal left `editorStrings`. The new module is imported only by `ComponentSelectorModal.tsx` (inside the gated branch) and by `GreyedOutTab.tsx`, which is itself reachable only from that branch. Note that this un-minified build keeps comments inside object literals, so a comment naming a premium token in any module the free build keeps is a shipped hit. No other consumer was left pointing at removed `editorStrings` keys. `globalSectionsTabLabel` and the other Global Sections strings were left in place.
- **Tests not weakened.** The `ComponentSelectorModal — Global Sections tab` describe block keeps every test (the GreyedOutTab-when-free, GreyedOutTab-when-disabled and hidden-in-edit-context cases); any edits are import-only. `GreyedOutTab.tsx` and its test still exist. No mock of the compile-time constant was introduced.
- **Scope containment.** No edits to unrelated comments or files to chase map residue.
- **Import conventions.** Direct import paths, no barrel files.

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`: one entry per mechanical check, the six Phase 2 checks with verbatim evidence, qualitative findings, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
