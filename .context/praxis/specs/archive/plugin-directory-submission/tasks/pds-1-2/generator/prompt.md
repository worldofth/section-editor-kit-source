# Generator: pds-1-2 — Gate the Global Sections upsell tab out of the free build

You are a generator removing a review-blocking premium upsell from the free plugin's compiled editor bundle, without changing premium behaviour. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/react-component.md` for working discipline (runtime-read list, read existing patterns first, feature-flag constants, bundle-rebuild checks, Boundaries). This prompt adds the task specifics.

## Why this task exists

wp.org guideline #5 forbids locked or teaser features in a free plugin. Today `ComponentSelectorModal` always renders a "Global Sections" tab. In a free build it falls through to `GreyedOutTab`, a locked-feature card with an "Install Section Editor Kit Pro" CTA and a hardcoded `https://example.com/section-editor-kit-pro` link, and all three strings ship in the free `dist/assets/main-*.js`. The spec requires zero Pro mention in the free build.

## Step 0 — Read the baseline rows assigned to you

Read `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` (written by pds-1-1) and list every row dispositioned `fix:pds-1-2`. Each must be resolved by this task. Your handoff carries a short table (`Baseline ID | Finding | Resolved by | Evidence`) covering every one. If the baseline assigns you nothing, say so explicitly. If a row assigned to you is outside what this prompt describes, resolve it if it is the same upsell surface. Otherwise record it as a deviation and leave it to the phase review.

## What to change

### 1. Gate both halves of the tab behind the existing compile-time flag

In `src/components/ComponentSelectorModal.tsx`, the tab is two JSX sites: the `TabsTrigger value="global-sections"` inside `TabsList`, and the `TabsContent value="global-sections"` block whose fallback renders `<GreyedOutTab … learnMoreUrl="https://example.com/section-editor-kit-pro" />`. Both currently sit behind only the runtime `!isGlobalSectionEditContext` guard. Add `__FEATURE_FIELD_GLOBAL_SECTION__ &&` in front of each, keeping the existing runtime guard, so Rollup folds both to `false` and eliminates them (and the `GreyedOutTab` import) from the free build.

Use the existing flag. It is already declared in both places the lesson `feature-flag-constants-live-in-two-places` requires: the ambient `vite-plugins/feature-flags.d.ts` and the `vite.config.ts` `define` block. The free profile folds it to `false` via `vite-plugins/feature-flags.ts` and `build-profiles/free.yaml`. Confirm both touchpoints exist; **do not introduce a new constant**. The module-level gating idiom to mirror is already in this same file (the `GlobalSectionsTab` lazy const) and in `src/App.tsx` (the `if (__FEATURE_FIELD_GLOBAL_SECTION__)` guard around `useGlobalSectionOrphanReconciliation`).

Premium behaviour is unchanged. In a premium build the flag is `true`, so the tab still renders and `GreyedOutTab` still appears when the pro plugin is inactive or `globalSectionsEnabled` is false.

### 2. Move the upsell copy out of the shared strings object

Object properties are never tree-shaken. `editorStrings.globalSectionsUpsellDescription` and `editorStrings.installProCta` in `src/strings/editor.ts` therefore survive in the free bundle even after the JSX is gone. Move both entries, plus the learn-more URL literal, into a new module (for example `src/strings/upsell.ts`, exporting a small `upsellStrings` object in the same style as `editor.ts`) that is imported only by `ComponentSelectorModal.tsx` and referenced only inside the gated branch. Rollup then drops that module from the free build. Update the `GreyedOutTab` call site to read from it.

**Also move `learnMoreLabel` and its `// GreyedOutTab` group comment.** This build is not minified and **keeps comments inside object literals**, so the `editorStrings` group comment `// GreyedOutTab` (above `learnMoreLabel` in `src/strings/editor.ts`) ships in the free `main-*.js` and trips the hard gate on its own. At task creation it was at `main-Bv2AQ_Va.js:2809`. `learnMoreLabel`'s only consumer is `src/components/GreyedOutTab.tsx`. Move the entry into the upsell module (without carrying a comment that names `GreyedOutTab` into anything the free build keeps), and point `GreyedOutTab.tsx` at the new module. In the premium build `GreyedOutTab` still renders the same label. In the free build `GreyedOutTab` and the upsell module both drop out. More generally, any comment left in a module the free build keeps ships verbatim. If the hard gate still hits after your change, trace the hit to its source line and remove the token from the shipped comment or string. Do not weaken the gate.

Leave `globalSectionsTabLabel` and the other Global Sections strings where they are; they are not Pro mentions and other premium components use them.

Check every consumer of the three moved keys with `rg -n 'globalSectionsUpsellDescription|installProCta|learnMoreLabel' src` and update any test that reads them through `editorStrings`.

### 3. Tests

Vitest always runs with the `define` block's `'true'`, so the flag-false path cannot be unit-tested by stubbing a global, and you should not invent a mocking scheme for the constant. The existing `ComponentSelectorModal — Global Sections tab` describe block and `src/components/GreyedOutTab.test.tsx` describe the premium-build behaviour, which must not change. They should pass unchanged apart from any import updates step 2 forces. The free-build bundle grep below is the acceptance evidence.

## Acceptance evidence (run it yourself before handoff)

Rebuild after editing; the bundle is what ships (lesson `bundle-rebuild-precondition-for-typescript-regressions`):

```bash
cd /data/projects/wp-component-editor && npm run type-check > /tmp/pds-1-2-tc.log 2>&1; echo "tc=$?"
cd /data/projects/wp-component-editor && npm run lint > /tmp/pds-1-2-lint.log 2>&1; echo "lint=$?"
cd /data/projects/wp-component-editor && npm run test > /tmp/pds-1-2-test.log 2>&1; echo "test=$?"
cd /data/projects/wp-component-editor && npm run build:free > /tmp/pds-1-2-free.log 2>&1; echo "free=$?"
cd /data/projects/wp-component-editor && npm run build:premium > /tmp/pds-1-2-prem.log 2>&1; echo "prem=$?"
```

**Hard gate: zero hits in the free compiled JS and CSS.** Exclude `.map` files; they are handled below:

```bash
cd /data/projects/wp-component-editor && FD=site/web/app/plugins/section-editor-kit/dist; for t in 'GreyedOutTab' 'Install Section Editor Kit Pro' 'example.com/section-editor-kit-pro' 'section-editor-kit-pro'; do rg -F -l -g '!*.map' "$t" $FD; done; echo "sweep-done"
```

This must print only `sweep-done`. **Premium regression guard:** `rg -F -l 'GreyedOutTab' site/web/app/plugins/section-editor-kit-pro/dist/assets -g '!*.map'` must return at least one file.

**Source-map residue inventory (recorded, not gated).** The free `.map` files embed full original source text (`sourcesContent`), including comments and the gated branch of `ComponentSelectorModal.tsx`. At task-creation time, `src/lib/migrations/failures.ts` and `src/hooks/useMigrationFailureDrain.ts` mentioned the `section-editor-kit-pro` path in comments, and `src/strings/editor.ts` mentioned `GreyedOutTab` in comments. Every `.map` is deleted by the Phase 3 packaging step (pds-3-1), so do NOT edit unrelated comments to chase map hits. Instead, produce the inventory with a short Node snippet that parses each free `*.map`, walks `sources`/`sourcesContent`, and lists which source module contains which of the four tokens. Paste the result into your handoff under "Map residue inventory (for pds-3-1)".

**Two more inventories for pds-3-2's `check:package` rules (recorded, not gated).** You already have both fresh builds, so produce these now; the Phase 3 checker's rule lists depend on them.

- **Pro-only identifiers.** pds-3-2's denylist needs the premium identifiers (including the migration-engine ones) that appear in the pro compiled JS but not the free one. With a short Node snippet, collect the identifier-like tokens (`/\b[A-Za-z_$][A-Za-z0-9_$]{5,}\b/`) from `site/web/app/plugins/section-editor-kit-pro/dist/assets/*.js` and from the free `dist/assets/*.js` (maps excluded), and take the set difference. Then filter it to a reviewable list of premium-meaningful names: component, hook and module names, REST path fragments, and migration-engine identifiers, with library internals dropped. Record the filtered list under "Pro-only identifiers (for pds-3-2 denylist)" with a one-line note on how you filtered. A few dozen names is the right size; thousands means the filter is too loose.
- **Placeholder hosts.** pds-3-2's placeholder-URL rule (maker decision D1) fails on `localhost`, `example.invalid` and `example.com` anywhere in the shipped artifact. Enumerate every such hit in the free compiled `*.js`/`*.css` after your change (`rg -n -o -g '!*.map' '.{0,40}(localhost|example\.(com|invalid)).{0,40}' site/web/app/plugins/section-editor-kit/dist`; the `{0,40}` bounds matter, because a fixed `{40}` needs 40 characters on both sides and silently matches nothing near a line edge). Classify each as `link` (a URL a user can follow), `input-placeholder` (for example a link field's placeholder text), or `parse-base` (for example `new URL(x, "http://example.com")` inside a library). Record the table under "Placeholder-host inventory (for pds-3-2 allowlist)". A `link`-class hit is a defect for the phase review. The other classes are legitimate and need allowlist entries in the checker.

## Runtime-read list

Read at session start and locate by identifier:

- `src/components/ComponentSelectorModal.tsx`: the `GlobalSectionsTab` lazy const (flag idiom), the `TabsTrigger value="global-sections"`, the `TabsContent value="global-sections"` block with its `GreyedOutTab` fallback.
- `src/strings/editor.ts`: the `// ComponentSelectorModal` group (`globalSectionsUpsellDescription`, `installProCta`) and the file header comment style.
- `src/App.tsx`: the `if (__FEATURE_FIELD_GLOBAL_SECTION__)` guard (gating precedent).
- `vite-plugins/feature-flags.d.ts` and `vite.config.ts`: confirm `__FEATURE_FIELD_GLOBAL_SECTION__` in both.
- `vite-plugins/feature-flags.ts` and `build-profiles/free.yaml`: how `global-sections: false` folds the field flag to `false`.
- `src/components/ComponentSelectorModal.test.tsx`: the `ComponentSelectorModal — Global Sections tab` describe block. `src/components/GreyedOutTab.test.tsx`.

## Boundaries

Touch only `ComponentSelectorModal.tsx`, `GreyedOutTab.tsx` (its label import only), `src/strings/editor.ts`, the new strings module, and any test whose imports the move forces. Do not delete `GreyedOutTab.tsx` (premium uses it). Do not change `vite.config.ts`, the feature-flag plugin, or the build profiles. Do not edit comments in unrelated files to clean the maps. Do not commit.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include the baseline-rows table from Step 0, the five gate exit codes, the verbatim hard-gate sweep output, the premium guard result, the three inventories (map residue, pro-only identifiers, placeholder hosts), and the free `main-*.js` filename before and after (an unchanged hash is not expected here, because the emitted code changes). In "Lessons applied", enumerate `feature-flag-constants-live-in-two-places`, `bundle-rebuild-precondition-for-typescript-regressions` and `test-failures-never-out-of-scope` by id. For the last one, all five gates must be green before handoff; a red gate is yours to fix even if it looks unrelated.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
