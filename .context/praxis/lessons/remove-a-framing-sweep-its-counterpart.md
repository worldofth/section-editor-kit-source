# Remove a framing: sweep its counterpart

**What we learned**: When copy removes a framing axis (an audience, size or positioning contrast such as teams and scale against solo), the removal is not done when the banned words are gone. Sweep for the axis's antonyms and for the line paired with each changed line (the sibling card, the other column, the counterpart heading), and show the maker those paired lines at the copy gate even when they are unchanged. A word-ban test cannot see framing by contrast: an unchanged "solo" line beside a rewritten paid line still says the paid tier is for teams.

**Origin story**: go-live gl-7.5-1, found at phase-7.5-review (M2; Section 2 Suggested Actions). The maker asked for the compare page to stop framing Pro by teams or scale. gl-7.5-1 rewrote the paid group, the note under the matrix and the paid chooser card ("A team, or many sites" became "Shared sections, or changes across pages"), and a built-output `it` banned `teams?|multi-?site|scale` on the page. The free chooser card's title, "Solo, or a first project", was the counterpart of the removed paid title, and it survived: the task-creation sweep had no pattern for it, the word ban cannot match it, and the copy gate showed only changed lines, so the maker never saw it. Read as a pair, the two cards still said Free is for one person and Pro for more. The fix went to phase 7.55 with a copy gate that shows the paired card.

**When it applies**:
- Any copy task whose purpose is to remove a positioning axis (audience, team size, site count, scale, seniority, budget) from a page or a set of pages.
- Building the task-creation sweep: list the axis's words and its antonyms (team and solo, many sites and one site, scale and small), and every line paired with a changed line.
- The copy-approval gate's shown surface: the paired and same-axis lines, each marked "unchanged, shown for consistency" (`base/human-gate-pipeline.yaml` rule (h)).
- Built-output assertions: a word ban is still worth having, but say in the handoff that it does not cover framing by contrast.

**Counter-examples**:
- A wording change that keeps the framing (a tone or length edit): there is no removed axis, so the ordinary changed-line gate is enough.
- An antonym used in an unrelated sense (for example "solo" in a product name, or "scale" for an image): record the hit and its disposition, do not rewrite it.

**Validation**: Codified at go-live gl-7.5-1 (phase-7.5-review M2, Section 2 and Section 3 Rec 2). First prescribed use at gl-7.55-1, where it worked as designed: the task-creation sweep listed the antonyms and paired lines, the copy gate showed the paid card, eyebrow and heading as "unchanged, shown for consistency", and the maker approved "Sections, fields, and safe changes", a free title that contrasts by what each tier holds, not who it is for; the live antonym sweep exits 1 with its control hitting (phase-7.55-review). Weight 3 (raised from 2 at phase-7.55-review Section 2), category process.
