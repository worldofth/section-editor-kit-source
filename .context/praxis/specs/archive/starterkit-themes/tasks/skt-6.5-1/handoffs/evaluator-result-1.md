# Evaluator Result: skt-6.5-1

Markdown-only deliverable (`prompt-markdown-only.md` variant). `validations: []` — Phase 1
(Mechanical Checks) dropped entirely per task manifest. Phases S, P, Q run as the substance;
Phase Po skipped per the task-authored rationale below.

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed
```

## Phase S — Structural Verification

1. **Prior content preserved, not replaced.** `git diff --stat` shows `142 insertions(+), 2
   deletions(-)` against a single file. The two deletions are the two `eyebrowIcon` lines in the
   Hero worked example (Blade + classic) that the prompt explicitly authorized rewriting. The
   three-part comment definition, the Hero worked example's structure, the terseness discipline,
   and the `cta-1.blade.php` contrast section are all present, byte-identical, in the diff's
   unchanged context. PASS.
2. **Three required additions present as identifiable sections.** Confirmed via `git diff` and
   direct read: `## No build/decision narration` (with an eight-item enumerated forbidden-forms
   list), `## The keep-vs-cut razor` (with explicit KEEP and CUT lists), and `## Contrast against
   an over-narrated comment (the callout block)` (quoting the live callout comment, then a
   teaching-voice rewrite, then a "The delta" paragraph). PASS.
3. **`git status` scope.** Modified: the convention doc, plus
   `tasks/skt-6.5-1/handoffs/index.yaml`; untracked: `generator-result-1.md` and
   `process-reflection-generator.md` (task-folder bookkeeping). `git diff --stat` against both live
   `callout.blade.php` and `callout.php` returns empty — neither theme file was touched. PASS.

## Phase P — Pattern-Parity

1. New sections use `##` heading depth matching `## The terseness discipline` / `## Contrast
   against cta-1.blade.php`. The anti-example rewrite uses the same
   `fieldHandle  type  stored-shape  -> threading` tabular form as the Hero worked example (verified
   byte-for-byte column alignment against the config: `embeddedCta`/`sections (restricted to
   cta)`/`newsletterForm`/`shortcode`/`primaryLink`/`link` all match `callout.yaml`'s three field
   entries and types). PASS.
2. The rewrite's three-part spine (config link → field/shape list → threading) is present and
   correctly ordered in the new anti-example. PASS.

## Phase Po — Skipped

Per the evaluator prompt's own Phase Po section: praxis-spec content authored AT this project FOR
this spec's starter-kit theme work; skip-by-default per
`templates/evaluator/prompt-markdown-only.md` Phase Po codification. Task exempt from
`three-layered-portability-discipline`.

## Phase Q — Qualitative Review

1. **Anti-example quotes the real callout comment — PASS.** Diffed the doc's quoted Blade block
   (lines 250–284) against the live
   `site/web/app/themes/fieldwork/resources/views/blocks/callout.blade.php` (lines 1–34): identical
   except for the doc's closing code-fence marker. `rg -F "discovered live in skt-5-6 iteration"`
   hits both the live file and the doc's quote. Attribution line
   (`site/web/app/themes/fieldwork/resources/views/blocks/callout.blade.php, header comment,
   verbatim.`) is correct.

2. **Forbidden-forms list — mostly complete, one real gap (Medium).** The doc's eight bullets cover
   every category the prompt's own minimum list names (task ids, iteration narration, Field.tsx
   citations, assumption notes, process cross-refs, cross-build archaeology, design-source
   cross-refs, classic parity-source paragraph). However, cross-checking against the *actual*
   archaeology in both live callout comments surfaces a recurring form not named by any bullet:
   **cross-template precedent citations** — citing another live template file's rendering as
   justification/precedent, distinct from citing a `Field.tsx`/type file as shape-verification
   evidence (bullet 3 is scoped narrowly to `<Name>Field.tsx` / `src/types/index.ts`). Verbatim
   instances in the live comments that no bullet's example phrasing would catch on a literal grep:
   - Blade: `Matches cta-1.blade.php's own \`cta_shortcode\` precedent ({!! sek_text($data['cta_shortcode'] ?? '') !!}) exactly.`
   - Blade: `matching hero.blade.php's primaryCta precedent`
   - Classic: `Matches the Sage twin's cta-1.blade.php precedent exactly.`
   - Classic: `matching hero.php's primaryCta precedent`
   - Classic: `this theme's own render.php precedent (fieldwork_render_section() never re-invokes the section partial for a \`sections\`-typed field's instances; the block reads \`values\` directly)`

   A cluster-task author mechanically grepping their own draft comments against the doc's eight
   bullets (as the doc's own "greppable and unambiguous" framing invites) would not catch
   "matching hero.blade.php's primaryCta precedent"-shaped phrasing, since it contains neither
   `Field.tsx` nor any of the other seven bullets' example substrings. Per the evaluator prompt's
   own instruction: "A forbidden form that appears verbatim in the live comments but is NOT named
   by the rule is a Medium finding — the cluster tasks grep against this list, so a gap in it is a
   gap in every downstream gate."

3. **Keep-vs-cut razor is operational — PASS.** KEEP list covers all six load-bearing facts named
   in the evaluator prompt (helper threading, compound sub-key read, `$instance['values'][…]`
   access rule, `wp_oembed_get()` theme-side resolution, `$sekAttr`-or-preview-breaks,
   intentionally-degrading icons) verbatim. CUT list correctly points back at the section-1
   enumeration. No load-bearing KEEP item is mis-routed to CUT.

4. **Cutting voice must not cut accuracy — PASS.** Explicit paragraph present: "Cutting voice must
   not cut accuracy. The field/type/stored-shape/threading facts stay exactly as accurate as Phase
   6 made them (A6 is not to be regressed)."

5. **Anti-example rewrite accuracy — PASS.** Read live `callout.yaml`: three fields
   (`embeddedCta`/sections restricted to `cta`, `newsletterForm`/shortcode, `primaryLink`/link).
   The doc's teaching-voice rewrite names the same three fields, same types, same stored shapes,
   correct threading (`values.heading`/`values.description`, `do_shortcode()`, `.url`/`.label`).
   No inaccuracy found.

6. **Hero worked example brought into compliance — literal grep check PASSES, but surfaces a
   misattribution defect (High).** `rg -n -i 'matches ksIcon|Hero\.astro' <doc>` returns one hit
   (line 200), but it falls inside the *new* "No build/decision narration" section's own
   design-source-cross-reference bullet, not inside the "Worked example — Hero block" section
   (lines 75–133) — the Hero example itself is clean in both idioms (`git diff` confirms
   `matches ksIcon` was removed from both Blade and classic `eyebrowIcon` lines and not
   reintroduced elsewhere in that section). So the specific check the prompt names ("a surviving
   `matches ksIcon` / design-source clause **in the Hero example**") passes.

   However, investigating *where* the new bullet's example phrase — `matches Hero.astro, which
   does not literally draw this glyph` — actually comes from surfaces two false claims the
   generator makes about it:

   - The section's lead sentence says: "Every forbidden form below is quoted **verbatim from the
     live callout header comment**." This phrase is not in either live callout comment
     (`rg -n -i '\.astro' callout.blade.php callout.php` finds only `Callout.astro`, never
     `Hero.astro`). It is instead quoted **verbatim from the live, already-existing
     `hero.blade.php` (line 4) and `hero.php` (line 5)** — files built in Phase 5 (`skt-5-2`,
     commit `bb886e6b`) that this task's own Scope Note claims do not yet exist ("The worked
     example below is a reference comment, not a claim that `hero.blade.php`/`hero.php` already
     exist" — pre-existing text, not part of this diff, but the generator's new content builds on
     the same stale premise without correcting or flagging it).
   - The bullet's parenthetical then claims: "this is exactly the clause **the convention's own
     Hero worked example** carried until this revision — see the scrubbed `eyebrowIcon` line
     above." This is false. `git show HEAD:<doc>` confirms the convention doc's own pre-edit Hero
     worked example carried `no resolving helper; matches ksIcon` — a reference to the
     kitchen-sink `ksIcon` field, not to `Hero.astro`. The phrase actually being quoted has never
     appeared in the convention doc at any point in its history; it lives only in the real,
     already-built `hero.blade.php`/`hero.php` templates.

   Net effect: the underlying taught rule (forbid design-source cross-refs) is sound and the
   quoted phrase is real, live, verbatim text — but it is **misattributed on both counts** (wrong
   source file, wrong claimed history) in a document whose own stated selling point for this
   section is that every forbidden form is "greppable and unambiguous." A downstream reader
   who tries to verify the parenthetical against `git diff`/`git log` on the convention doc will
   not find what it describes. This also surfaces (incidentally, not as something skt-6.5-1 must
   itself fix) that the already-built `hero.blade.php`/`hero.php` currently violate the very rule
   this document just introduced — worth a note for whichever cluster task inherits Hero, since the
   convention's own canonical exemplar is stale relative to the live file it's modeled on.

# Qualitative Feedback

feedback:
  - issue: "Design-source-cross-reference bullet's example phrase is misattributed: claimed as quoted verbatim from the live callout comment and as the clause the convention's own Hero worked example carried, but it is neither — it is verbatim text from the live hero.blade.php/hero.php files (Phase 5, skt-5-2), which the doc's own pre-edit Hero worked example never contained (that carried \"matches ksIcon\")."
    why: "The section explicitly sells itself as 'quoted verbatim ... so the rule is greppable and unambiguous.' A false attribution for one of eight bullets undermines that guarantee and will mislead a reader who tries to trace the claim against git history or the callout file. It also masks that hero.blade.php/hero.php already contain a live instance of the forbidden pattern."
    suggestion: "Correct the attribution: either cite hero.blade.php/hero.php by path (paralleling how the callout bullet is attributed) as the real source of the design-source-cross-reference example, or restate what the convention doc's own prior Hero example actually said (\"matches ksIcon\") if the intent is to reference the doc's own history specifically."
    files: [".context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md"]
  - issue: "Forbidden-forms list omits a recurring live pattern: cross-template precedent citations (e.g. \"Matches cta-1.blade.php's own cta_shortcode precedent... exactly\", \"matching hero.blade.php's primaryCta precedent\", \"this theme's own render.php precedent\"), which none of the eight bullets' example phrasing would catch on a mechanical grep."
    why: "Cluster tasks (skt-6.5-2 ... skt-6.5-6) are told to treat the eight bullets as the exhaustive forbidden-form checklist and grep against it. A gap here is a gap in every downstream gate — this exact pattern appears at least five times across the two live callout comments alone."
    suggestion: "Add a ninth bullet, e.g. 'Cross-template precedent citations — citing another live template's rendering as justification (\"matches X.blade.php's own <field> precedent exactly\", \"matching hero.php's primaryCta precedent\"), as distinct from citing a Field.tsx/type file as shape-verification evidence (bullet 3).'"
    files: [".context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md"]

# Verdict
verdict: iterate
iteration: 1
next_step: generator
```

## Summary

Structural and pattern-parity checks pass cleanly — the doc extends rather than replaces prior
content, the three required sections exist, no theme file was touched, and the anti-example
correctly quotes the live callout comment with correct attribution. The qualitative substance has
two real defects: (1) a misattribution in the "Design-source cross-references" bullet — the
example phrase is real and verbatim, but from the live `hero.blade.php`/`hero.php` (not callout,
and not the convention doc's own prior Hero example, as claimed), which undercuts the section's own
"greppable and unambiguous" promise; (2) a Medium gap in the forbidden-forms list around
cross-template precedent citations, a pattern that recurs at least five times in the live callout
comments and would not be caught by a mechanical grep against any of the eight named bullets.
Recommend the generator correct the attribution and add a ninth forbidden-form bullet (or fold the
pattern into an existing one with corrected example phrasing), then resubmit.
