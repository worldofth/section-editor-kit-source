# Generator — skt-4-4: Document the commented-template convention

You are a generator authoring the reference that defines the **commented-template convention** — the terse, accurate header comment every starter-kit section template carries. This is a markdown deliverable — no source code. This template adapts `generator/general.md` for convention authoring.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Why this task exists

The spec's central teaching claim (Architecture Overview, Requirements): each section template carries "a terse, accurate header comment that links to its config, lists its fields and their stored data shapes, then threads that data into the pinned-design markup." That comment is what turns the kit from a working theme into a teaching artefact — a developer reads one template and sees exactly how a section's YAML config maps to its stored data shape and into the markup. For the two themes to teach the *same* lesson, both must comment to the *same* convention. This doc defines that convention once, so Phase 5 (Sage/Blade — skt-5-2 establishes it concretely on the Hero block) and Phase 6 (classic PHP) both follow it byte-consistently. It also underpins spec assumption **A6** (terse header comments stay accurate without an automated check) — the convention has to be disciplined enough that accuracy is natural, not policed.

## Deliverable

Create exactly one file:

```
.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md
```

(Create the `conventions/` directory.) This is the only file you create.

## Read first

- `.context/praxis/specs/starterkit-themes/spec.md` — the Architecture Overview + Requirements pin the comment's three parts (config link / field + data-shape list / inline threading). This is your contract for what the convention must contain.
- `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` — a CURRENT, UNCOMMENTED block. Read it as the contrast case: it threads `$data['heading']`, `$data['primary_button_url']`, etc. into Webflow-style markup with zero explanation of where those handles come from or how they are stored. Your convention doc shows what adding the convention's header comment to a block like this looks like.
- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` — for the stored `_sek_data` shapes the comment's field list must name accurately (e.g. `link` → `{label, type, url, ...}`, `gallery` → `[{id, url, alt, thumbnail}]`).
- If skt-4-1's vocabulary doc (`.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`) exists, read it — the convention's field/data-shape list draws from the same shapes it pins; keep them consistent. (skt-4-1 is a sibling Phase 4 task; derive from kitchen-sink.blade.php if it is not present yet.)

## What to produce

A prescriptive convention doc a Phase 5/6 template author can follow unambiguously. Cover:

1. **The three-part header comment.** Define precisely what the comment contains and in what order:
   - **Config link** — a pointer to the section's config (`.sek.yml` section entry / the section YAML) so a reader can jump from template to config.
   - **Field + data-shape list** — each field the template renders, with its handle, type, and stored `_sek_data` shape (the shapes from kitchen-sink.blade.php / the vocabulary doc). This is the "how is it stored" half.
   - **Inline threading** — how the stored data threads into the pinned-design markup, i.e. the mapping from each handle to where it renders. This is the "how is it used" half.

2. **A worked example — in BOTH engine idioms.** Show a real showcase block (the Hero block is the canonical example, since skt-5-2 establishes the convention there) with its header comment written out, once as a Blade comment (`{{-- ... --}}`) and once as a classic-PHP comment (`<?php /* ... */ ?>` or `<?php // ... ?>`). The two must carry the SAME field/data-shape content (parity is the point) and differ only in comment syntax and the threading idiom (`{!! sek_text($data['x']) !!}` vs `<?= sek_text($data['x']) ?>`). This example is what Phase 5/6 authors copy the shape from.

3. **The terseness discipline.** State explicitly that the comment is terse and accurate, NOT verbose — it lists fields and shapes and threading in a compact form, it does not narrate paragraphs. Give a short "good vs too-verbose" contrast so the discipline is legible. Accuracy matters more than completeness of prose: a comment that drifts from the actual fields is worse than a shorter accurate one (A6 — there is no automated checker, so the convention's own discipline is the guard).

4. **The contrast against `cta-1.blade.php`.** Briefly show what the uncommented `cta-1` block lacks and what its header comment would look like under the convention — making the delta concrete for a reader porting existing blocks.

## Boundaries

You author one markdown file. You do NOT write any section template, `.sek.yml`, config, or theme file (Phases 5/6). You do NOT modify `cta-1.blade.php` — you reference it as a contrast only. You do not run tests. You do not `git commit`. You do not spawn sub-agents.

Read before writing. `grep` is aliased to `rp`; use the Grep tool or `rg`.

## Process reflection

After authoring, write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only). Dependency-free task — `predecessor_reads: none` (skt-4-1 is a sibling; note if you read its doc).

## Output format

Return a summary per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the convention doc: the three-part header comment spec, the dual-engine worked example, the terseness discipline, the cta-1 contrast.
2. **Files changed** — the absolute path of the one file you created.
3. **Deviations** — any departure from the spec's three-part framing; "none" if you followed it.
4. **Lessons applied** — the task's `lessons` array is empty; state that explicitly.
5. **Parity note** — confirm the Blade and classic-PHP worked examples carry identical field/data-shape content (differing only in comment/threading idiom), since dual-engine parity is the convention's whole purpose.
