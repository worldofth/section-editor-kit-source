# Process Reflection: Generator — discovery-messaging SKILL.md

## Tool-Call Friction

**Initial parallel read batch**: Five files read in a single parallel call (prompt, predecessor-output, category-context, lessons index, progress index). No friction — all resolved cleanly.

**Second parallel read batch**: The two heaviest files (session-skill template and discovery-identity canonical SKILL.md) read in parallel. Clean resolution.

**Third parallel read batch**: Both Phase 5 siblings (discovery-positioning and discovery-audience) read in parallel. Clean resolution.

**Fourth parallel read batch**: Four framework definition files read in parallel (storybrand, value-proposition, three-word-brief-voice, three-word-brief). Clean resolution. Reading three-word-brief alongside three-word-brief-voice proved essential for grounding the IS-vs-SOUNDS split accurately — the Deliberate contrast sections in both files say exactly the same thing from opposite sides, which gave the facilitator-note paragraph its specific language.

**Directory creation**: The discovery-messaging route directory did not exist and had to be created before the Write call. One extra Bash call to `mkdir -p`. This could be templated into the task-creation phase (pre-create the route directory when the task folder is scaffolded) but is a minor friction point, not a blocking one.

**Guardrail tension discovery**: The stale-reference guardrail grep returned hits on terms that the prompt explicitly requires (cross-recruitment notes mandate `ideal-client`, `empathy-map`, `dunford`, `jobs-to-be-done`; canonical-source pin requires `identity`; Boundaries requires `identity` and `positioning`). This created a decision point: the file is correct and the guardrail is calibrated for accidental leakage rather than intentional citations. The resolution — document the conflict in the handoff and flag for review — was the right call, but it added a reasoning step. A future iteration of the guardrail prompt could exclude expected cross-recruitment terms from the zero-hits expectation, or add a note that load-bearing cross-category citations are exempt from the guardrail's zero-hits rule.

## Pattern-Source Reading Overhead

The create-spec and pause SKILL.md files were not re-read for this task because all four siblings had been read in the Phase 4 and prior Phase 5 tasks in this session sequence; the gating language and accumulated-state-read patterns were available from the canonical sibling (discovery-identity) without needing to trace back to the praxis patterns. The session-skill template was read in full as instructed. If this were a cold-start authoring (first task in a new session without prior context), re-reading create-spec and pause would add two more read calls. The template's "Pointers at Pattern Sources" section tells the generator to read them; the canonical sibling absorbs those patterns fully enough that for a third-or-fourth replication task, the template read alone is sufficient.

## IS-vs-SOUNDS Split Handling

The most substantive authoring challenge was the three-word-brief-voice facilitator note. The four requirements (reference the deliberate split, treat consistency-or-tension as diagnostic, warn against collapsing, distinguish IS from SOUNDS) are individually stated in category-context.md and the framework definition files; composing them into a single coherent paragraph without producing a bullet-enumerated list required several passes. The paragraph that resulted uses the example "bold, direct, uncompromising" (IS) vs "precise, conversational, dry" (SOUNDS) from the framework definition file — concrete enough to be usable as a teaching example rather than an abstract instruction.

## Cross-Recruitment Note Integration

The storybrand and value-proposition facilitator notes each carry a cross-recruitment sentence at the end, naming the frameworks from other categories that the session naturally recruits. Because those other-category framework names (ideal-client, empathy-map, jobs-to-be-done, dunford-positioning) are in the stale-reference guardrail pattern, this created the documented guardrail tension. The recruitment pattern is load-bearing content — it is what gives the facilitator a mental model of where one framework's lens ends and another category's begins — but it guarantees guardrail hits. Future task prompts for this type of skill could either exclude cross-recruitment terms from the stale-reference pattern or add an explicit note that "the cross-recruitment sentence per framework is exempt from the zero-hits rule."
