# Task Creation Result — ds-9.5-1

## Task overview

ds-9.5-1 is the first task of Phase 9.5 (post-review content completion). Its job is
to make the `sek` CLI documentation honest about how the tool is actually run and to
give adopters a real invocation path. Two coupled deliverables: (1) add a repo-root
`package.json` script (`"sek": "node cli/bin.js"`) so the CLI runs via `npm run sek`
(plus the documented inline `node cli/bin.js` form), explicitly NOT installed to a
global `bin`/PATH; and (2) rewrite `defining-sections/cli.mdx` and `reference/cli.mdx`
to replace the bare-`sek` global-binary framing, delete the `build:cli`/`test:cli` +
bundled-path (`site/web/app/plugins/section-editor-kit/cli/sek.js`) dev-tooling block,
and document the cwd→`.sek.yml` upward-search theme resolution. The gap it fills:
Phase 6/8 authored the CLI pages against an assumed global binary; the CLI package is
`private` with no `bin`, so the pages instruct a reader to run a tool that does not
exist on PATH and to build dev artefacts they should never touch.

## Template catalogue patterns referenced

Backbone: `generator/general.md` (the advisory template). It is adapted as a hybrid
rather than used verbatim, drawing two disciplines from the catalogue:

- The **config-file-edit** discipline (composition-diagram `generator/config-file-edit.md`
  notes + general.md's config-edit guidance) for the surgical one-key `package.json`
  addition — inline the literal script shape, match sibling quote/indent style, leave
  the existing `build:cli`/`test:cli` scripts intact.
- The **product-documentation-brief** reshape (composition-diagram.md line 179; the
  lpl-5-1 archetype): a truthfulness pin where every command/flag/path/invocation is
  traced to live `cli/` source and the live code wins over predecessor prose. This is
  the load-bearing discipline for the two MDX rewrites.

These interact cleanly: the config edit establishes the factual anchor (the real
invocation), and the product-docs pin makes the prose describe exactly that. No
departure from the catalogue — both disciplines live within the general.md family.

## Validations rationale

`validations: [docs-build]`. `docs-build` (`cd docs-site && npm run build`) is the
real gate — it catches any MDX breakage introduced by the rewrite and confirms the
page count. The root `type-check`/`lint`/`test`/`build` tokens are marked N/A by the
evaluator (Isolated Sub-Package Profile) because they do not traverse into
`docs-site/`, and the `package.json` change is a single script-key addition with no
type/lint surface. There is no `commands.json` token for the CLI itself, so the npm
script is smoke-tested by the generator (`npm run sek -- --help`) and re-verified by
the evaluator in Phase 2 rather than expressed as a validation token. No `browser`
gate — nothing user-facing renders differently in a way that needs live capture.

## Prompt design choices

The generator prompt is optimised for *not trusting the page it is rewriting*: the
existing pages carry the wrong framing, so the prompt front-loads a runtime-read list
(`cli/bin.js`, `cli/package.json`, `cli/lib/config.js`, `cli/commands/`, root
`package.json`, both MDX pages) and a truthfulness pin that makes live source
authoritative. Context is declined (empty `context[]`) per the canonical-file
runtime-read discipline — snapshotting `package.json` or the CLI source would risk
staleness and these are short, stable, live-readable files. The residue self-check
(anti-grep for `build:cli`/`test:cli` and the bundled path) is written into both the
generator and evaluator prompts so "the old framing is gone" is mechanically checkable
rather than a matter of careful reading. The `cli/lib/config.js` read is called out
specifically because the theme-resolution prose must match `resolveConfig`'s actual
upward-search behaviour, not a plausible paraphrase (spec-assumption-verification).

## Concerns and risks

- The two invocation forms (`npm run sek -- <command>` and `node cli/bin.js
  <command>`) must both be verified to actually run before the docs are written
  around them; the prompt requires the generator to run `npm run sek -- --help` first.
  Low risk, but if `cli/bin.js`'s entrypoint differs from the assumed path the script
  string must follow the source, not the prompt's example.
- Scope discipline: source-path leaks and getting-started scope hygiene on OTHER pages
  are explicitly out of scope (ds-9.5-8 and ds-9.5-2 own those). The prompt fences the
  generator to the two CLI pages; a tempting adjacent fix on a third page should be
  deferred via a coordination note, not absorbed.
- Thin automated coverage is acceptable here — the deliverable is prose + one config
  line; docs-build plus the truthfulness/residue review is proportionate.
