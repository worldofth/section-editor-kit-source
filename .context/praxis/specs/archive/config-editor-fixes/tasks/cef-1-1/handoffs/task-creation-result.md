# Task Creation Result: cef-1-1

## Task overview

`cef-1-1` updates [post-object.yaml](site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml) so the `post_type` field is modelled as a repeater of strings rather than a single text input, and removes the outdated design comment that described `post_type` as a scalar. It is the first of three tasks in Phase 1 of the `config-editor-fixes` spec. Its job is narrow and foundational: establish the shape contract that cef-1-2's transformer update will honour. The root cause of the showcase save crash is the asymmetry between YAML (array) and editor state (scalar) — this task fixes the YAML side of that asymmetry.

## Template catalogue patterns referenced

The structural backbone comes from `generator/add-field-type-yaml.md`. Although the task edits an existing YAML rather than authoring a new one, the add-field-type-yaml template carries the specific discipline this task needs — shape checklist, common-options block sanity, picker-visibility invariant, category stability. The alternative was `generator/general.md`, but its guidance is too generic to catch the kinds of drift (comment re-introduction, dual-path preservation, `category` mutation) that most threaten this edit.

The template was adapted rather than used verbatim. The new-file-authoring sections (building the SectionConfig from scratch, picking a category, deciding on picker visibility for a net-new type) were stripped. The common-options discipline, picker-visibility invariant, and round-trip-coverage reminder were retained and repurposed as "verify none of these shifted during the edit". `refactors-replace` was threaded through the prompt as the dominant discipline: the prompt calls out the old comment explicitly, requires its complete removal, and names what a "dual-path" violation would look like so the generator cannot argue its way into keeping one.

The evaluator template is `evaluator/prompt.md` adapted heavily. TypeScript mechanical checks, build, and browser phases were stripped because the task's validations array is `[lint-config-field-types]`. Only the field-types lint runs. The qualitative-review phase was tuned to this task's concerns: repeater shape integrity, inner field correctness, complete comment removal, SectionConfig invariants, no unrelated edits.

The documentation template is `documentation/standard.md` because the task is tightly specified with little latitude for design-level deviation — a generator that strays here is a generator that misread the brief, not one that found a better path. The standard flow (progress session, index updates, commit message, process reflection) suffices. The one custom note is that the `Lessons Applied` section must honestly reflect whether the old modelling was genuinely removed; claiming `refactors-replace` was applied while leaving the old comment in place is a lie worth catching at documentation time.

## Validations rationale

The validations array is `[lint-config-field-types]`. This maps to `npm run lint:config:field-types` per [.claude/config/commands.json](.claude/config/commands.json), confirmed present. No other validation applies: the task touches a single YAML file, so `type-check` / `lint` / `test` / `build` are all irrelevant (no TypeScript is edited and no bundle changes). `browser` is deliberately deferred to cef-1-2, where the end-to-end save round-trip actually exercises the editor path. `php-test` does not run because no PHP is touched. Running the field-types lint is sufficient evidence that the edited YAML is schema-valid — its failure mode is exactly the class of regression this task can introduce.

## Prompt design choices

The generator prompt is optimised for one thing: producing a clean replacement of the `post_type` modelling with no residue of the old approach. Two patterns are cited by path (`link.yaml`'s `types` and `address.yaml`'s `countries`) because both are battle-tested repeater-of-strings shapes already round-tripped by `ConfigTransformer`, which means the generator can follow either and trust the pipeline to handle it. The prompt deliberately does not paste a pre-baked diff — the generator should Read both references, pick the more idiomatic one, and justify the pick in the handoff. That decision has near-zero blast radius (both shapes are equivalent in practice) but asking for it keeps the generator alert.

The `refactors-replace` lesson is threaded into the instruction set rather than referenced by name alone. The prompt explicitly enumerates the negative-space requirements (no commented-out old block, no rewritten-but-equivalent comment, no fallback alternative) because lesson-by-name citations are easy to pay lip service to, while negative-space requirements force the generator to actually look at the diff.

No static context files are provided. The referenced YAMLs (`post-object.yaml`, `link.yaml`, `address.yaml`) are the live source of truth, and duplicating their contents into a `generator/patterns.md` invites drift — per your decision during authoring. The generator reads them at runtime.

## Concerns and risks

The task scope is narrow enough that generator failure is unlikely unless the generator decides to "help" by also fixing something adjacent (the `taxonomy` block, the showcase.yaml usage, a stray typo elsewhere). The prompt explicitly boxes the task to `post-object.yaml` only, but a generator with a strong desire to unblock Phase 1 in one shot may still drift. The evaluator's "no unrelated edits" qualitative check is the backstop. A second risk is that the generator reads the old comment and infers the comment was correct (rather than an invalidated assumption) and preserves it in a new phrasing — the prompt calls this out by name, but prompt defences are porous. The `refactors-replace` check in the evaluator covers the residue; the documentation step's honest-lessons check covers the self-report.

One risk not directly addressed: the existing PHP test `test_post_object_field_round_trip` in [ConfigTransformerTest.php:636-645](site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php#L636-L645) asserts a round-trip with `post_type: 'posts'` (a string). That test will begin failing after cef-1-2 lands, not cef-1-1 — cef-1-1 on its own does not invalidate it because no PHP changes yet. The cef-1-2 prompt will need to instruct the generator to update that test to use the array shape; that is a cef-1-2 concern, flagged here for continuity.
