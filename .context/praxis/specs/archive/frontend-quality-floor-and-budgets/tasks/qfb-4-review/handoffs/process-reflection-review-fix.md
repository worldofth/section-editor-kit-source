# Process Reflection — review-fix (qfb-4-review)

Tool-call friction only; substance is in `review-fix-result-1.md`.

## NUL-byte corruption from an Edit new_string, and the matching failures it caused

The single sharpest friction point: after the first successful L1 Edit against `scripts/design-motion.mjs`, two ASCII spaces I had typed inside template-literal / `split(' ')` expressions landed on disk as **NUL bytes** (`\x00`), not spaces — one in `` `${d.kind} ${d.animationName || ''}` `` and one in `key.split(' ')[1]`. The Read tool rendered both NULs as ordinary spaces, so the source *looked* correct on read-back. Three subsequent Edits then failed with "String to replace not found" because my `old_string` carried a real space where the file carried a NUL — an invisible mismatch. `rg` flagged it indirectly ("binary file matches, found \0 byte around offset 31994"); `od -c` on the single line confirmed `'  \0  '`. Fix: `perl -i -pe 's/\x00/ /g'` (replace, not delete — the NULs occupied intended space positions; deleting them would have silently joined tokens). After the replace, Edits matched normally.

Lesson for next time: when an Edit's `old_string` fails to match text that a fresh Read shows verbatim, suspect a non-printing byte before re-reading again — go straight to `od -c` / `rg`'s binary-match signal on the specific line. A Read-vs-Read comparison cannot surface it because Read normalises the display.

## Template-recommendation anchors named sections that did not exist

Two of the three approved template edits (R2, R3) cited a target section by a name the file does not carry — R2 "under Behavioural validation" (skill-implementation.md has no such heading) and R3 "`## Preconditions`" (prompt-markdown-only.md has no such heading; the precondition guidance lives in the un-headed intro preamble). Resolved by placing each addition in the closest genuine structural home (a new How-to-Work H3 for R2; the intro precondition preamble beside the existing single-trivial-gate exception for R3) and noting the placement decision in the handoff. No wasted rounds, but it required reading each template's actual heading structure rather than trusting the recommendation's section name.

## Everything else ran first-attempt

Type-check / lint / full test suite each passed on first run after the fixes. The subprocess sweep, the fixture analysis (confirming the bad/clean fixtures still produce the asserted stagger findings under the new grouping before running), and the composition-diagram per-template note edits all landed without retries. Reading the two JSON fixtures up front — to confirm the new grouping preserved the existing tests' expected results before editing — avoided a guess-and-check loop on the stagger assertions.
