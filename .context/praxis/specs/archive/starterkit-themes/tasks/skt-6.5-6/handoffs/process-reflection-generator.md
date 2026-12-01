# Process Reflection — skt-6.5-6 generator

**What went smoothly.** The pre-computed comment-surface-map made this a high-confidence sweep rather
than a rediscovery exercise — reading the map, then the convention doc's "No build/decision
narration" section with its verbatim quoted forbidden-phrase catalogue, gave a mechanical checklist
to run against each live file. The convention doc's worked callout-block contrast (archaeology
version vs. teaching-voice rewrite) was the single most useful reference: it demonstrated the exact
shape the rewrite should take (tabular field list stays, prose paragraph explaining "why" goes) and
made triaging each MILD file's prose fast.

**What the map missed, and why re-verification mattered.** The map's own instruction — "verify each
entry against the live file before editing... a file may have shifted since the survey" — paid off
twice: `functions.php`'s asset-enqueue docblock carried a `spec A5` citation the map's MILD entry for
that file didn't mention (the map only named the render-mode-flip's `phase-3-preview-contract.md §1`
citation), and `header.php`'s fonts comment carried a "Mirrors the Blade... exactly (see that file's
comment for the skt-5-2 discovery note)" cross-template citation the map's MILD entry for that file
also didn't name (it only flagged the envelope-split citation). Both were caught by reading the full
live file rather than trusting the map's bullet list as exhaustive per-file. This confirms the map's
own framing of itself as "pre-computed... but verify" was the right caveat to take literally, not as
boilerplate.

**The one real judgment call: `header.php`'s class-name reference.** The map explicitly flagged this
as a judgment call — "keep [`PreviewController::renderClassicTemplate()`] only if it helps a copying
developer understand why header/footer are split, phrased as a teaching note, not a build citation."
I chose to drop the specific class/method name entirely and reframe as "the full-page preview buffer
captures..." — a developer copying this theme doesn't need to know the plugin's internal class name to
understand why the split matters (their theme forks the split, not the plugin's implementation of it);
naming the buffering *behavior* without the *class* is the teaching fact. `footer.php`'s equivalent
citation (`injectDetectionWarnings()`/`injectPreviewScripts()`) I handled the same way — "the plugin's
preview injectors" carries the same teaching weight as the two method names, without the citation
flavor the two-method-name form has (it reads like "I checked the plugin source and here's what I
found" rather than "here's what you need to know").

**The out-of-scope discovery (`callout.yaml`'s `description:` field).** This is the most interesting
finding of the task: the map's CLEAN classification for all section/config YAML is correct for
*comments* — YAML has no comment syntax being abused here — but the recon grep that produced the map
apparently didn't check YAML *data* values for narration content, and one genuinely slipped through
("Block 12 reworked per assumption A8"). This sits exactly on the boundary the task draws ("No
code/logic/YAML-data edits") — fixing it would require touching YAML data, which is explicitly
forbidden regardless of how clearly it fits the convention's own archaeology definition. I judged that
silently fixing it (violating an explicit written boundary because the fix "felt right") would be a
worse failure mode than naming it and deferring — the boundary exists for a reason I don't have full
visibility into (maybe `.sek.yml`/`blocks/*.yaml` changes need a schema-regeneration step, maybe a
sibling task owns YAML edits), and the discovery-first-scope-expansion-vs-phase-boundary-deferral
lesson's guidance is to name it explicitly as a Deviation rather than defer silently OR expand scope
silently. I'm moderately confident this is the right call but flag it because "the convention clearly
applies to this text" was a real pull toward just fixing it inline.

**What I'd flag for a future recon pass:** the comment-surface-map's grep, whatever it was, appears to
have been comment-syntax-scoped (searching for narration inside `/* */`, `//`, `{{-- --}}` blocks)
rather than content-scoped (searching for the token set across all text regardless of syntax
container). A future recon for a similar sweep should also grep YAML `description:`/`label:` values
and any other free-text data fields the section-picker or admin UI surfaces to end users — the same
archaeology can leak into data as easily as into comments, and an end-user-facing description field is
arguably a higher-stakes leak than a source comment since editors, not just copying developers, will
read it.

**Closing the live-render gap.** My first pass stopped at static verification (manual docblock-balance
re-read + `git diff` isolation showing every changed line is comment-shaped) and was ready to hand off
with that documented as an open gap, reasoning that `agent-browser` verification was "permitted, not
mandatory" per the task's Boundaries note. On reflection that framing undersold the risk the boundary
note itself names — "a botched comment [in render.php] fatals the whole showcase" is exactly the kind
of failure static reading is weakest at catching (a subtly unbalanced `/* */` nesting can look fine to
a human read and still break the PHP tokenizer). Since `make up`/`make isAccessible`/`make wp-cli` were
all available and the site's `.env` was already configured, spinning up both Docker sites cost
single-digit minutes, not an unbounded investigation — so I upgraded the verification to a live one:
activated `fieldwork-classic` and `fieldwork` in turn against real pages (one with no section data, one
with real `_sek_data` including entries that miss the allow-gate), confirmed HTTP 200 + zero fatal/parse
errors + the exact markup my rewritten comments describe, then reactivated `sage` on both sites and
tore the containers back down. The `sek-preview-error` fallback firing on the premium page was a
pleasant surprise — it happened to exercise the exact allow-gate-miss code path `render.php`'s comment
describes, rather than just the happy path. Lesson for future comment-only sweeps touching a
recursive-descent render loop: don't let "optional" in a boundary note stand in for "skip it because the
infra isn't already running" — the setup cost was trivial relative to the confidence gained, and the
task's own risk framing was the tell that this one was worth the few extra minutes.
