# Praxis Future plans

## review fix skill (complete)
create a skill to do the fixes after a review
to create progress updates
to review lessons used and update lessons
use the coding agent, validation agent, documentation agent etc.
re-review afterwards to verify it's work

## Audit progress usage (completed)
go through an make sure how progress entries are being used
for instance if a task is dependant on a previous task are we bringing in the trail of progress updates to help inform as well as the related git commits?
are the progress entries being used in pause and review skills correctly?
so this makes me think we need to associate a progress entry to a passed task along with the commit hash or hashes

## Audit lesson usage (complete)
be more intentional on how we use lessons, like for instance we might want to put in tasks what lessons we want to make sure we looked at and understood for a particular task, or if we have any other ideas. Like if we are making a breaking change and not wanting backwards compat then we should make sure we are having a clean break instead of a messy attempt for keep backwards compat.
Also make sure we have a way to dynamically interact with the lessons to keep them up to date and track how useful they are, so when we compact lessons we have the data we need to know how best to compact.

## Be more intentional about the use of diagrams
I feel we are currently not using the diagrams feature as much as we should, just tracking overall functionality. We could be tracking how code links up and is dependant with each other. We could be traking interface design for features etc. better at tracking flows and using this to feed into tasks.

## Testing flows (complete)
one major issue i've been seeing is testing flow using agent-browser
we should be monitoring the console for javascript errors by default
If we are making post requests, then we should be looking at the request sent, the url, headers and payload.
also for images it would be good to save them in the spec, but in a gitignored folder.
checklist:
- Before interacting: check console for errors/warnings
- After each major action: check console again
- If something doesn't appear: console first, then DOM inspection, then retry
- If the page is blank/broken: console + network tab, never just retry
- Screenshots at each checkpoint, not just at the end

## Migrate to thin skills and agents (complete)
change tasks into folders
The folders contains:
- prompts
- tooling
- data
This means the workflow is unique to the task instead of generic in the skills and agents
common workflow tasks become templates that are used to create the task prompts
we can break this up so we only read the context we need for each task.

## be more specific on how we capture and use filesystem memory (complete)
How we use git log as memory
- standardise git commit messages, we currently have [task-id] message and [review-fix] message
- might want to change [review-fix] to include the phase
- maybe template all commit messages
- look at https://github.com/coleam00/context-engineering-intro/raw/refs/heads/main/use-cases/ai-coding-wisc-framework/.claude/commands/commit.md

## spec creation updates (complete)
add in a prompt to spin up research subagents
ideas of having a subagent to explore the codebase based on the feature request and one to search the web relavent information

## transition skills over to folder structure as well (complete)
instead of having very thick skills to generate the tasks we move to a folder structure of gentle disclosing of context as we go through each step
for for instance create-spec, create-plan and create-tasks are prime candidates for this.
This also allows us to break these up into steps that can be done over multiple sessions instead of one go, as we are moving a lot of complexity to these steps
This also means we could move from 3 skills to 1 skill to create the spec, reducing context.

## Template tracking
like lessons, have a way to track template ussage, have an importance scale based on how useful it is. have a way to consilidate templates like lessons instead of just growing.

## Expand lesson and template handling
The index file for templates by itself is getting very large.
we're around 50 lessons with an issue where we don't want to reduce the lessons.
Look into a better organise and retrieval method like adding categories and exploration.

## Change up parrallel workflows (complete)
instead of having multiple worktrees per task, we have worktrees per agent. Which means we need to shift how parallel works and have it as a more manual step. (by agent i mean per claude session).

## move praxis back into skills, so each framework is a skill to remove the top level need for routes. (completed)

## additional docs
we have PRD as spec, we have implementation plan as the plan we create from the spec.
We don't have TRD technical requirements document, this is currently found through exploration, like tools, libs, frameworks, apis etc.
we are working on a design.md for all ui/ux designs
user journeys or app flows, ways in which a user will use the app and how we need to create for this.

## file indexing
instead of a single index, or using the file system as the index, we use a tag based system to organise links to the files. so instead of one index file we have multiple files which you can progressivly and lazily open and read to drill down to the file you want based on the tags. the extreme would be a tag has a single file with links, but the less extreme is similar tags in one file. using a soft limit on how many links per tag until it needs it's own file.

## Content generation task flow
the generator/evaluator auto loop we have is the wrong shape for content generation (marketing articles + social posts, plus the log tasks that go with them). content needs a collaborative, human-in-the-loop flow, not an autonomous gen/eval loop. rather than build a separate marketing-content framework, expand praxis to carry this new task shape so all generation lives in one framework and every consumer benefits, not just marketing. this is where the "AI skills" for generating content should live.

the shape came out of the marketing content-system planning (pillar-cluster-architecture, repurposing-engine, production-workflow). what a content task actually needs:
- a translate-to-angle step before drafting: fix the reader/tone/jargon/structure first, driven by a standing altitude rule (e.g. credible-to-the-target-dev, legible-to-a-junior, deep technical detail routes to docs). the audience map comes from discovery/brand/positioning, not guessed - this is the step that used to stall me and the marketing corpus is what unblocks it.
- a draft <-> de-AI collaborative loop instead of a waterfall: AI drafts, i rewrite in my own words, AI analyses/adjusts, i improve its version and it improves mine, until we're both happy. the de-AI/precision pass is load-bearing (AI-skeptical Roots/Sage audience, voice guide bans the em-dash-as-AI-tell), so it can't be an auto-judged step.
- derivative generation: one anchor article -> facet-differentiated derivatives per channel, never copy-paste reposts. three post classes to support: drive-to-article, native-value (no off-site link, for algo favour), and probe (float next-article ideas to gauge interest + gather angle data that feeds the translate-to-angle step back).
- structured log-entry generation: AI drafts the log entry (piece, date, channels, angle run, which probe tested what); i only add the qualitative engagement-quality read. feeds the review / reporting rhythm.
- maybe cross-posting the same content across the channels with light per-platform adaptation (a noted want from capacity-envelope - could be a third-party tool or a small build).

key difference from the current auto loop: this is co-authoring with the human at the centre and a quality bar that can't be auto-judged (the de-AI trust bar, the angle call), so the "evaluator" is me, iteratively, not an auto-eval agent. the task-folder shape (prompts/tooling/data) still fits - a content task's prompts encode the altitude rule + facet mapping + de-AI loop; its data is the corpus/plan-doc + the anchor piece.

improves generation for all: any praxis consumer that produces prose or collaborative artefacts (docs, design writeups, user journeys, TRD) can reuse the same co-authoring shape, not just marketing.

## improve research
so maybe during the create plan, or maybe create spec, when we are thinking of the shape of the solution we should have some research agents go out and find what potentials shapes exist and if there is merrit to using those shapes over existing or initial planned shapes. For instance the spec around re-constructing the strings.php file is based on moving away from functions returning strings to enums, as it's a better shape for string literals. This would of been caught if we had a research agent look into this before implementation.
