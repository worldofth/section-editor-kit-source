# Generator — ds-9-1: Changelog + consistency sweep + deploy verification

You are a generator completing the SEK docs site: authoring the hand-curated **Changelog** page,
running a **whole-site badging + cross-link consistency sweep** (including the promote/relocate/delete
disposition of two intentionally-unlinked pages), and performing **production deploy verification**.
This is the last content task before the full-spec review. The deliverable is Starlight MDX content +
a possible `astro.config.mjs` edit, built clean by `docs-build`. This prompt is self-contained; read
the files it names at runtime.

## Scope in one line

Author `changelog.mdx` over its stub; sweep all pages for consistent Premium tier-label badging and
cross-link integrity; disposition (and execute) the fate of the two unlinked pages; verify the
production build + deploy config and conditionally close the `site`/sitemap carry-forward. Keep the
docs prose-only for v1 (no screenshot embedding) and close/re-defer every open coordination note.

## Step 1 — Read context before acting

- `generator/ds-9-1-sources.md` (staged context) — your primary map and disposition ledger: the three
  deliverables, the current 35-page tree, the changelog grounding sources, the Premium component
  idioms + relative-depth, the cross-link convention, the two unlinked-page dispositions (with
  recommended defaults), the screenshot prose-only v1 decision, the netlify/`site`/sitemap facts, and
  the full open-coordination-note ledger to close. **Read it first.**
- The live sources it names — read the actual files, not remembered facts (`spec-assumption-verification`).
  In particular: the plugin header `site/web/app/plugins/section-editor-kit/section-editor-kit.php`
  (current version — 1.0.0 at authoring); `docs-site/astro.config.mjs` (the sidebar, `integrations`,
  and whether `site:` is set); the repo-root `netlify.toml`; `docs-site/src/components/Premium.astro`
  + `PremiumAside.astro`; the two unlinked pages `docs-site/src/content/docs/reference/field-types/select.mdx`
  and `docs-site/src/content/docs/premium-badge-demo.mdx`; `docs-site/src/assets/screenshots/manifest.yaml`;
  and `tasks/ds-1-3/handoffs/generator-result-1.md` (for the deploy/`site` facts — confirm no concrete
  production URL was recorded).
- The full content tree — enumerate it at runtime
  (`rg --files docs-site/src/content/docs -g '*.mdx' -g '*.md'`); do not trust a remembered list.
- `.context/praxis/specs/docs-site/spec.md` Requirements (changelog-generated-from-git is OUT of scope;
  the docs track HEAD, one living version) + Acceptance Criteria + the Assumption Validation Log (A3 —
  the relative import of `tokens.generated.css` resolving in the Netlify build context; L3 is a
  phase-1-review carry-forward, not an AVL row).

## Step 2 — Author the Changelog page

Author `changelog.mdx` in place over its stub. Preserve the frontmatter exactly (`title: "Changelog"`,
`description: "The Section Editor Kit release history."`). Replace the placeholder body with a real,
hand-curated page:

- **No generated-from-git history** (spec Requirements — out of scope for v1; the docs track a single
  living HEAD with no release cadence yet). Do not parse `git log` or fabricate a multi-version
  history you cannot ground.
- Ground the current version in the plugin header (`Version:` — re-read it). If a `CHANGELOG.md` exists
  (re-check `rg --files -g 'CHANGELOG*'`; none at authoring), surface its curated content rather than
  duplicating prose.
- Frame it honestly for a product at its first documented version: a current-release entry describing
  what SEK is at this version (the capabilities the seven-part docs now cover), and a note that
  versioned release history begins when a release cadence starts. Keep the docs-deep register.

## Step 3 — Whole-site consistency sweep (a completeness contract)

Enumerate every page and reconcile each to a disposition — do not spot-check a subset
(`enumerate-then-reconcile-for-completeness-contracts`). Produce a sweep table in your handoff
(page | badging OK? | cross-links resolve? | note).

- **Premium tier-label discipline** (load-bearing): every Premium marker uses the shared
  `Premium.astro` / `PremiumAside.astro` components and answers only "free or premium download" — NO
  build flags, `global.yaml` gating, feature-flag groups, cross-plugin wiring, or licensing exposition
  (the exact class of leak the ds-6-1 evaluator caught). Run the confirmatory grep from the context
  file (`rg -n -i 'global\.yaml|feature.?flag|SEK_PRO|isPremiumActive|licens|build flag'
  docs-site/src/content/docs/`) and reconcile every hit. A mechanism-exposition leak is a High-severity
  problem you fix in place.
- **Cross-link integrity**: internal links are absolute trailing-slash slugs and resolve to the correct
  target. The build catches broken links; you additionally confirm links point at the intended page.
- **No embedded screenshots** (prose-only v1): do not add `![]()` images, `astro:assets` imports, or
  PNG references to any page.

## Step 4 — Disposition the two unlinked pages (decide AND execute)

Per the context ledger (2c), decide promote / relocate / delete for EACH, justify it against live
state in your handoff, and execute the decision:

- `reference/field-types/select.mdx` (ds-3-2 include-mechanism proof) — recommended default **delete**
  (its recipe is now realised at scale in the shipped `field-types-catalogue.mdx`), but make the call
  on live state.
- `premium-badge-demo.mdx` (ds-2-2 demo) — recommended default **delete** (the Premium components are
  now exercised by real pages; confirm via grep before deleting), but make the call on live state.

If you delete: grep the slug to confirm nothing cross-links to it, then `rm` the file. If you promote:
wire it into `astro.config.mjs` at the right group with real framing (strip the "unlinked page" note).
If you relocate: move/fold its content into a linked page and remove the standalone. Do NOT leave
either page unlinked-and-undecided.

## Step 5 — Production deploy verification

- If `docs-site/node_modules/` is absent (a clean checkout), run `cd docs-site && npm ci` (or
  `npm install` if there is no lockfile) before building — the build fails on missing deps otherwise.
  Skip when `node_modules/` is already present (the normal case after prior phases).
- Run `cd docs-site && npm run build`; confirm exit 0 and `dist/` produced (this is the `docs-build`
  gate and the deploy artifact).
- Confirm the repo-root `netlify.toml` still expresses `base = "docs-site"` / `command = "npm run build"`
  / `publish = "dist"` / `NODE_VERSION = "24.9.0"`. Do not add a `docs-site/netlify.toml`.
- **Live deploy-render is a documented dry-run** unless a live Netlify deploy URL genuinely exists and
  is reachable (connecting the site is an operator step outside this task — ds-1-3 established this).
  Record the dry-run statement (what Netlify would do, verified by the identical local build). Only if
  a real deploy URL exists: drive it with agent-browser and confirm the site renders. (The plan
  literally lists "a production Netlify deploy renders" as this task's validation; this is the honest
  reframe of that line — no Netlify site is known to be connected and the custom domain is unpurchased,
  so a documented dry-run + local-build verification is the faithful v1 discharge of it, per ds-1-3's
  A3 precedent and the spec's deferred-custom-domain clause. Recording the dry-run honestly satisfies
  the `browser` validation; it is not a skipped gate.)

### `site` / sitemap carry-forward (ds-1-review L3) — CONDITIONAL

- Set `site` in `astro.config.mjs` **only if** a concrete, real production/placeholder URL genuinely
  exists at runtime (a connected Netlify `<name>.netlify.app`, or a purchased custom domain). If so:
  add `site: 'https://<that-url>/'` to `defineConfig`, rebuild, and confirm `sitemap.xml` emits in
  `dist/` — this closes L3.
- **Otherwise leave `site` unset** — do NOT invent a URL (a fabricated `site` poisons `sitemap.xml`
  with wrong absolute URLs). Record L3 as correctly still-deferred to the domain-binding step and carry
  it forward as a coordination note. This is the expected v1 outcome, not a failure.

## Step 6 — Close / re-defer every open coordination note

Run `rg -n 'COORDINATION-NOTE \(open\)'` across `progress/` and `tasks/*/handoffs/`. Reconcile each per
the ledger in the context file: emit `COORDINATION-NOTE (closed: ds-9-1)` for the ones this phase
resolves (the unlinked-page disposition; the `site`/sitemap close if you set `site`), and a fresh
`COORDINATION-NOTE (open): [ds-9-1 → capture-top-up]` (or `[ds-9-1 → domain-binding]`) for the
genuinely-deferred items (the two blocked shots, the usage-index empty-data gap, the deprecation-banner
re-shoot, and the deferred `site` set if unresolved), each with its reason. None may silently survive —
the full-spec review sweeps for open notes. (The documentation step writes these notes into the
progress session; report them in your handoff so it can.)

### Hard rules (embedded lessons — follow, do not restate verbatim)

- **Verify against live source** (`spec-assumption-verification`, weight 3): the plugin version, the
  presence/absence of a `CHANGELOG.md`, the current `astro.config.mjs` `site` state, whether a Netlify
  deploy URL exists — read the file/handoff, do not assert from memory or from this prompt's authoring
  snapshot. If you cannot ground a claim, cut it or record the gap honestly.
- **Completeness over sampling** (`enumerate-then-reconcile-for-completeness-contracts`, weight 3): the
  badging + cross-link sweep and the coordination-note closure are completeness contracts — enumerate
  the full set and reconcile every item to a disposition; report the enumeration in your handoff.
- **A red gate fails the task** (`test-failures-never-out-of-scope`, weight 5): a red `docs-build` (or,
  if run, a failed live deploy-render) is fixed in scope, never passed through.
- **Prose only — embed NO screenshots.** The screenshot wiring is dispositioned as prose-only for v1;
  do not embed images. Record the manifest + re-defer blocked shots instead.
- **Premium tier-label only.** Never describe build flags, `global.yaml` gating, feature-flag groups,
  cross-plugin wiring, or the licensing layer — badge product tier via the shared components only.
- **Stay in scope.** Edit only: `changelog.mdx`; any page carrying a badging/cross-link/tier-label fix
  the sweep surfaces; `astro.config.mjs` (ONLY for a promote or the conditional `site` set); and the
  two unlinked pages (disposition). Do NOT touch other parts' pages gratuitously, anything under
  `docs-site/src/lib/field-reference/_generated/`, or any source under `src/` (the React app) or the
  plugins. If the sweep surfaces a content-accuracy problem on a prior page, fix the docs prose in
  place (do not edit app source to match the docs).
- **MDX comment hazard.** Show a `{/* ... */}` example only inside a fenced ` ```mdx ` code block.

## Step 7 — Build check

After all edits, run `cd docs-site && npm run build` and confirm it exits clean — the Changelog page,
every swept page, and (if you promoted/relocated/deleted a page or set `site`) the reconfigured
`astro.config.mjs` all build. A dangling cross-link to a deleted page, a bad promote wiring, a wrong
frontmatter, or the `{/* */}`-in-a-comment hazard surface here. Fix any build error in scope; a red
gate fails the task (`test-failures-never-out-of-scope`). (This literal command is the `docs-build`
token from `commands.json`, written out for the isolated `docs-site/` sub-package — not a bypass.)

## Predecessor output

- **ds-5-1 / ds-6-1 / ds-7-1 / ds-8-1** authored the getting-started + core-concepts, dev-track,
  editor-track, and schema-evolution + reference pages respectively — all prose-only, all using the
  `title`(quoted)+`description` frontmatter, absolute trailing-slash cross-links, the shared `Premium`
  components for tier-labels, and "43 at the time of writing" for the field-type count. Your sweep
  enforces those conventions across the finished set; it does not re-author those pages except to fix a
  badging/cross-link/tier-label issue.
- **ds-2-1** owns `astro.config.mjs`'s sidebar; the Changelog leaf is already wired. `changelog.mdx`
  and the two unlinked pages are the only content-tree items still needing your action.
- **ds-1-3** authored the repo-root `netlify.toml` and established that no concrete Netlify subdomain is
  encoded anywhere (assigned by the operator at site-creation). Read its handoff before touching the
  deploy/`site` disposition.

Read the current state of these files before acting — do not assume original contents.

## Boundaries

You do not run the evaluator's checks for it, you do not write progress entries or update task status
or coordination notes into the progress session (you report them; the documentation step writes them),
and you do not run state-changing git commands. You do not spawn sub-agents. You do not commit
(`agent-git-discipline` — the orchestrator owns git).

## Output Format

Return a summary following the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the changelog page (and how the version was grounded); the sweep result
   (the full page × badging × cross-links table); the two unlinked-page dispositions with rationale and
   what you executed; the deploy-verification result (build + config + dry-run/live); the `site`/sitemap
   disposition (set-and-closed, or left-unset-and-deferred, with why).
2. **Files changed** — every path (changelog; any swept page fixed; `astro.config.mjs` if edited;
   deleted/relocated pages).
3. **Deviations** — any scope calls, deferrals, or source-vs-plan mismatches, and why. State "no
   deviations" explicitly if none. Flag whether `site` was set or deferred, and each re-deferred
   screenshot/coordination item.
4. **Coordination notes** — the closed set and the fresh open set (with targets + reasons) for the
   documentation step to record.
5. **Lessons applied** — enumerate `spec-assumption-verification`,
   `enumerate-then-reconcile-for-completeness-contracts`, and `test-failures-never-out-of-scope` by id
   and describe how each fired against concrete artefacts.

After completing all work, write a brief process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
