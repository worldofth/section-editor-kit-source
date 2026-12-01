# Line-number anchors couple every edit above them

**What we learned**: A committed fixture that names a `file:line` couples every edit above that line in that file to an unrelated test. An edit made for a different reason (a chapter correction, a new header comment, a widened rule) shifts the line, and the fixture's test fails in a suite the editing step never ran. Anchor on content instead: a literal excerpt that occurs on exactly one line of the file, found by content, so an edit above it cannot move it. Where a line anchor must stay, name the test that reads it in every prompt that edits the file.

**Origin story**: public-source-launch Phase 3, codified at psl-3-review (finding M2, Section 2 Suggested Action 1). `scripts/prefix-rename/allowlist.yaml` gave each rule an `example: <file>:<line>`, and `check-prefix-sweep.test.ts` read that line and applied the rule's pattern to it. Four unrelated edits broke a pointer in one phase:

- psl-3-1 D1: `check-package.mjs:90` moved to `:174` when the channel rules landed above it;
- psl-3-2 D1: the same pointer moved from `:174` to `:295` when the `vendor-tree` rule landed;
- psl-3-4 D1: `operations/release-free.md:162` moved to `:164` when a chapter edit landed above it;
- psl-3-review H1: `:164` moved to `:166` when psl-3-6's documentation step applied a Block D correction and ran no tests, so `c2cec3c5` left HEAD's Vitest run red.

Each break surfaced only in a full-suite run after the release builds and Plugin Check, and three of Phase 3's five budget-counted deviations were this one class. The review-fix replaced the pointers with content anchors (`example: '<file> :: <excerpt>'`) and taught the test to find the excerpt, require it on exactly one line, and require the pattern to match inside it. A positive control proved the property: two lines inserted above the heredoc line left the test green, where the old pointer form failed.

**When it applies**:
- Any committed fixture, allowlist, baseline or record that a test resolves to a line of another tracked file (`example:`, `evidence:`, `see <file>:<line>` used as test input).
- Choosing an anchor for a new entry: pick a short excerpt that holds the asserted token and is unique in its file; the test asserts the uniqueness, so a later duplicate fails loudly instead of resolving to the wrong line.
- Reviewing a phase whose deviations repeat one class: count them by class, because one systemic anchor costs a deviation per unrelated edit.

**Counter-examples**:
- Prose pointers that no test reads (a handoff's `session-023.md:150`, a review's `file:line` citations): they go stale harmlessly and are re-derived when read; locator-style citations (`rg -n -F '<token>'`) are still preferred for coordination notes.
- A line that genuinely has no unique content (a bare closing brace, a repeated heredoc terminator): extend the excerpt to the nearest unique neighbouring text on the same line, or choose another occurrence; if none exists, keep the line anchor and name the reading test in every prompt that edits the file.

**Validation**: One phase, four breaks of one class (psl-3-1, psl-3-2, psl-3-4, psl-3-6 via H1), fixed at psl-3-review review-fix with six allowlist mutants (line-pointer form, non-unique excerpt, absent excerpt, excerpt without the hit, broadened H2 rule, stale H2 anchor), each failing as expected, and the moved-line positive control passing. Related template change: `documentation/standard.md` Step 3f item 5 (run the tests that read the edited files). Weight 3, category testing.
