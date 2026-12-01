# ffr-7-1 — Sections to TOUCH / NOT to TOUCH in `init/SKILL.md`

The deliverable is a rework of `.frameworks/frontend/routes/init/SKILL.md`. This file
scopes which sections receive edits and which are preserved. The evaluator greps
`git diff` for hunks against each NOT-to-touch heading and reports any hit as a finding.

This is a **substantial rework**, not a surgical bullet edit — the whole retired
plain-Vite / `.html` substrate is replaced by the Astro build-then-serve substrate.
Most of Step 2 and Step 3 changes. But the route's *identity and control flow*
(deterministic file-producer, subject/target resolution, idempotence-refuse, verify-
and-report) are preserved. Do not re-author the parts that still hold.

## Read the live SKILL first

The line numbers in `project-plan.md` are stale — read the live file at
`.frameworks/frontend/routes/init/SKILL.md` and anchor edits to headings, not lines.

## Sections to TOUCH

- **YAML frontmatter (`description:` field only)** — REWRITE. The live description
  advertises "Vite config, unscoped stylesheet, determinism CSS, nav generator,
  `design:*` package.json scripts", "playground subtree at `playground/{target}/`",
  and "one placeholder page/variant". Rewrite it to advertise the Astro playground
  project (astro.config.mjs, playground.css, determinism.css, the built-output nav
  generator, the four `design:*` build-then-serve scripts, the `astro`/`@tailwindcss/vite`
  dependency), the altitude collection folders (`pages/` / `sections/` / `elements/`)
  under the target, and the `.astro` placeholder page + `PlaceholderCard.astro` slot
  primitive. This is an AUTHORISED override of praxis-route-update.md's no-frontmatter
  rule — the substrate genuinely changed (recorded as a pre-approved deviation).
  PRESERVE verbatim: `name: init`, `argument-hint: <target>`, `user-invocable: true`,
  `model: sonnet`, `effort: max`.

- **`## Lifecycle Role`** — REVISE the two paragraphs that describe what `init`
  produces. Replace "`wireframes/` and `library/`, both created empty" with the
  altitude collection folders (`pages/`, `sections/`, `elements/`, created empty);
  replace "a served playground subtree at `playground/{target}/`" and the
  "one placeholder page and variant" wording with the Astro `src/pages/{target}/`
  tree, the `.astro` placeholder, and the `PlaceholderCard.astro` slot component.
  Keep the "deliberately does NOT write `sitemap.md`" paragraph and the "deterministic
  file-producing route, not a facilitation dialogue" paragraph intact in substance.
  The paragraph about NOT copying design-artefact templates stays (still true), but
  update the retired template list `page-scaffold.md` reference: `page-scaffold.md`
  was retired in ffr-5-1 — drop it from the enumerated template list.

- **`## Step 2 — Create Directories`** — REWORK the numbered directory list. Retire
  the flat `wireframes/` and `library/` entries. Add the altitude collection folders
  `pages/`, `sections/`, `elements/` (empty) under the target. Rework the playground
  entries from `playground/{target}/placeholder-page/` (retired flat model) to the
  Astro tree: `playground/src/`, `playground/src/pages/`, `playground/src/pages/{target}/`,
  `playground/src/pages/{target}/placeholder-page/`, and `playground/src/components/`.
  Preserve the live SKILL's shared-vs-per-target split: `playground/`, `playground/src/`,
  `playground/src/pages/`, and `playground/src/components/` are SHARED (created only if
  this is the first target ever instantiated in this project — like today's `playground/`
  entry); `playground/src/pages/{target}/` and `.../placeholder-page/` are PER-TARGET
  (created every run). The altitude collection folders under
  `.context/frontend/subjects/{subject}/targets/{target}/` are likewise per-target. The
  same "if a directory already exists, proceed" idempotence the current Step 2 uses
  applies unchanged.
  Update the trailing paragraph that explains why `wireframes/`/`library/` are empty
  to explain the altitude collection folders instead (per composition-model.md, the
  per-`{page}`/`{section}`/`{element}` subfolders with their `wireframes/`/`design/`
  are created at runtime by the content-hierarchy / wireframe / design routes).

- **`## Step 3 — Write Scaffold Files and Copy Seed Content`** — REWORK wholesale.
  The lockstep/drift-guard note, the residual-risk note, the File 1–5 mirror bodies,
  the package.json script-keys block, the Regenerate-the-nav block, and the
  Recursive-copy-operations block all change substrate. See
  `mirror-parity-anchors.md` for the exact new mirror set, the real source paths each
  must byte-match, and the per-mirror diff commands. The retired `.html`/Vite model
  is fully replaced by the Astro build-then-serve model. Reframe "File 1 of 5" etc.
  to the new mirror set (the count changes; see the anchor file).

- **`## Step 4 — Verification and Success Report`** — REVISE the verification table,
  the on-failure text, and the success report to name the new artefacts (`.astro`
  placeholder + `PlaceholderCard.astro`, astro.config.mjs, the four `design:*`
  scripts, the `pages/`/`sections/`/`elements/` collection folders, `playground/dist/`
  as a generated-not-committed tree). The `sitemap.md`-deliberately-absent row stays.

## Sections NOT to TOUCH (preserve verbatim)

- **`## Resolving `{target}` and `{subject}``** and all its numbered resolution rules —
  the subject/target resolution logic is substrate-independent and unchanged.
- **`## Step 1 — Pre-Flight Idempotence Check`** — the two-tree check, the decision
  logic, and the refusal message. NOTE the one exception: the refusal message's
  recovery instructions name `playground/{target}` and "Step 3's inline file below
  shows the exact placeholder page/variant content" — those path references shift to
  the Astro tree (`playground/src/pages/{target}/`). Update ONLY those path tokens
  inside the refusal message; do not rewrite the idempotence logic or the message's
  structure. (This is the single carve-out inside an otherwise NOT-to-touch section —
  surface it as a cold-read pre-flight hit, do not silently rewrite the section.)

## Cold-read pre-flight (run before editing)

Grep the live SKILL for the retired-model tokens and enumerate every hit, classifying
each as (a) unavoidable metadata, (b) vestigial text needing surgical carve-out, or
(c) structural node needing scope revision, per praxis-route-update.md's Cold-Read
Pre-Flight. Target tokens: `vite.config.ts`, `.html`, `playground/{target}/`,
`raw-Tailwind-HTML`, `page-scaffold`, `wireframes/`, `library/`, `design:dev`,
`playground.css` (link references). Two known (b)/(c) hits to expect and handle in
the same dispatch: the Step-1 refusal-message path references (carve-out above) and
the Lifecycle-Role `page-scaffold.md` template-list entry (retired — drop it).
