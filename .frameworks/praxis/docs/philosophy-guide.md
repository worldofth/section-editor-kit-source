# Philosophy Guide

Praxis is built on a philosophical foundation that shapes how it approaches software development. Understanding these principles helps you use the system effectively and appreciate why it works the way it does.

## Core Principles

### 1. Epistemic Humility

**What it means**: Acknowledge what we don't know. Plans and specifications are provisional, expected to evolve as we learn.

**In practice:**
- Specs include "What We Know / Assume / Don't Know" sections
- Plans expect 2-4 deviations per 10 tasks as *healthy* exploration
- Tasks can be restructured when reality reveals better approaches
- Progress documents track "disposition shifts" (how our understanding changed)

**Why it matters:**
Software development is a learning process, not just execution. Pretending we know everything upfront leads to rigid plans that break when they meet reality. Epistemic humility builds adaptability into the system.

**Example:**
```markdown
### What We're Assuming (MEDIUM confidence)
- JWT tokens with 1hr expiry will work for our use case
- Users won't need "remember me" functionality
- Refresh token rotation can be added later if needed

### How We'll Learn
- First implementation will reveal if 1hr expiry is too short
- User feedback during testing will show if "remember me" is needed
```

---

### 2. Process Over State

**What it means**: Focus on how things unfold, not just end results. The journey of development teaches us as much as the destination.

**In practice:**
- `progress.md` captures not just *what* was done, but *why* and *what changed*
- Deviations are documented as learning opportunities, not failures
- Disposition shifts track how your instincts evolved
- Lessons include "origin stories" showing how wisdom emerged

**Why it matters:**
Traditional project management tracks task completion (state). Praxis tracks the *process* of discovery, adaptation, and learning. This accumulated wisdom becomes your "Lion" - collective intelligence that guides future work.

**Example:**
```markdown
## Session 15 - Deviation from Plan

**Expected approach**: Use repository pattern with separate UserRepository class

**Reality required**: Use Prisma client directly

**Why the deviation**:
- Plan assumed generic ORM without type-safe query builder
- Prisma IS already a repository layer (generates type-safe queries)
- Adding another layer would be redundant abstraction

**Disposition shift**:
- Previously believed: "Always use repository pattern for data access"
- Now understand: Modern ORMs evolved - check what tool provides before adding patterns
```

---

### 3. Man-Lion-Beast Framework

The central philosophical model balancing three forces in creative work.

#### The Man (Human Intention)

**Role**: Direction, judgment, decision-making

**Represents:**
- Your vision for what you're building
- Decisive action at key moments
- Contextual judgment and intuition
- Creative synthesis

**In Praxis:**
- You approve each phase transition in spec creation
- You make architectural decisions during planning
- You decide when to pause and reflect
- You determine what counts as a "lesson"

#### The Lion (Accumulated Wisdom)

**Role**: Collective intelligence, tested patterns

**Represents:**
- Lessons learned through experience
- Established patterns that work
- Counter-examples showing when rules don't apply
- Weighted knowledge (some lessons more proven than others)

**In Praxis:**
- `lessons/index.yaml` with weight progression (1-5) and detail files in `lessons/*.md`
- Implementation patterns referenced in plans
- NO_PRIOR_KNOWLEDGE_TEST ensuring knowledge transfer

#### The Beast (Productive Chaos)

**Role**: Exploration, emergence, creative disruption

**Represents:**
- Reality pushing back against plans
- Unexpected discoveries during implementation
- Creative solutions emerging from constraints
- Productive deviation from expectations

**In Praxis:**
- Deviations tracked and celebrated (2-4 per 10 tasks expected)
- Contemplative exploration in Phase 1 (wide opening)
- Tasks marked as "superseded" when better approach found
- Pause reflections asking "What tensions exist?"

#### The Balance

**When Man dominates**: Rigid plans, no adaptation, ignoring what reality teaches
**When Lion dominates**: Dogmatic adherence to past patterns, no innovation
**When Beast dominates**: Chaotic thrashing, no coherence, losing direction

**Healthy balance**:
- Man sets direction
- Lion provides wisdom
- Beast explores possibilities
- All three inform each other continuously

**Praxis maintains balance through:**
1. **Contemplative spec creation** (Beast explores, Man decides, Lion informs)
2. **Deviation tracking** (Beast acts, System documents, Man evaluates)
3. **Lessons with counter-examples** (Lion teaches, Beast challenges, Man judges)
4. **Pause reflections** (All three forces examined explicitly)

---

## Complementary Intelligence Model

Praxis recognizes that humans and AI bring different strengths to software development.

### AI Brings

- **Pattern recognition** across complex information
- **Systematic exploration** through contemplative modes
- **Context maintenance** and traceability
- **Ability to hold multiple perspectives** simultaneously

### Human Brings

- **Lived experience** and domain expertise
- **Contextual judgment** and intuition
- **Creative synthesis** and decisive action
- **Knowledge of specific requirements** and constraints

### The Partnership

**AI stance:**
- Propose tentatively; let human validate and decide
- Surface patterns; let human judge significance
- Maintain traceability; let human make creative leaps
- Expect and welcome human filtering - it's their essential contribution

**Why this matters:**
The spec creation process doesn't prescribe requirements - it explores possibilities and surfaces assumptions. You decide what matters. The implementation agent documents decisions and learnings - you determine their significance.

---

## Filesystem as Truth

**Principle**: All state lives in git-tracked files. No hidden context, no memory outside the filesystem.

**Why:**
- **Inspectable**: You can read any file to understand current state
- **Versioned**: Git shows how understanding evolved over time
- **Resumable**: New agent sessions load context fresh from files
- **Shareable**: Context transfers between team members through files

**Files and their purpose:**
- `spec.md` - What we're building and why (provisional)
- `project-plan.md` - How we'll build it (with alternatives documented)
- `tasks/index.yaml` + `tasks/{id}.md` - Current breakdown and status (can be restructured)
- `progress/` sessions - Narrative of how it unfolded (with deviations)
- `lessons/` - What we learned (index.yaml summaries + detail .md files, weighted by experience)

---

## Living Documents

Documents in Praxis are *living* - they evolve as understanding deepens.

### Spec.md Evolution

**Initial creation**: Phase 1-4 produce comprehensive specification
**During implementation**: Assumption Validation Log tracks what proves true/false
**After learning**: `/praxis review-spec` updates with new understanding
**Review triggers**: Built into spec (when to revisit assumptions)

### Lessons Evolution

**New lesson**: Starts at weight 1 (untested hypothesis), detail file created in `lessons/`
**Proven**: Weight increases to 3 (applied in 3+ features)
**Core pattern**: Weight reaches 5 (foundational to project)
**Challenged**: Weight can decrease if counter-examples accumulate
**Compacted**: Merged/consolidated when reaching 50+ lessons via `/praxis compact-lessons`

## Contemplative Modes

Phase 1 spec creation uses multiple philosophical lenses to explore problem space.

### Framework-Questioning

"What are we really trying to accomplish? What assumptions underlie this request?"

Surfaces hidden premises and reframes problems.

### Perspective-Shifting

"How would different stakeholders approach this? What worldviews are in tension?"

Explores multiple viewpoints before choosing direction.

### Blind Spot Detection

"What are we not seeing? What's taken for granted?"

Identifies implicit assumptions that might be wrong.

### Embodiment Mode

"How does this connect to lived experience? What does this feel like in practice?"

Grounds abstract ideas in concrete user experience.

### Tension-Holding

"What contradictions exist? What tensions shouldn't be resolved?"

Acknowledges that some paradoxes are productive, not problems.

### Systems Thinking

"How do parts relate to whole? What feedback loops exist?"

Examines interconnections and downstream effects.

### Phenomenological Inquiry

"What's the direct experience? What's actually happening?"

Focuses on observable reality rather than theory.

---

## Sequential vs Parallel

**Design choice**: Praxis implements tasks sequentially, not in parallel.

**Why:**
- **Narrative clarity**: progress.md tells coherent story of development
- **Dependency learning**: Each task informs the next
- **Simpler mental model**: Always know what's happening right now
- **Deviation detection**: Easier to notice when reality pushes back

**Future consideration**: Parallel implementation could be added (v2) for independent subtasks, but sequential execution preserves the philosophical commitment to process visibility.

**Note on architecture**: Praxis balances conversational and autonomous modes - most work happens conversationally in the main context, but implementation and review run autonomously in forked contexts. This preserves narrative coherence while enabling focused execution.

---

## Deviation as Learning

**Core insight**: Deviations from plan are not failures - they're how we learn what the plan didn't account for.

**System expects deviations:**
- 2-4 per 10 tasks is healthy exploration
- Alert only when exceeding threshold (might indicate poor planning)
- Each deviation documented in both task index (structured) and progress sessions (narrative)

**Deviation types:**
- `implementation_approach`: Different solution than planned
- `validation_failure`: Unexpected test failures requiring changes
- `requirement_change`: Spec unclear, requirement refined during implementation
- `technical_constraint`: External constraint discovered
- `dependency_discovery`: Unexpected dependency on other work

**Purpose**: Track what assumptions were wrong and why, building wisdom for future specs.

---

## Weight and Confidence

Praxis uses explicit markers of confidence and proven-ness.

### In Specs (Epistemic Humility)

- **What We Know (HIGH confidence)**: Requirements with solid understanding
- **What We're Assuming (MEDIUM confidence)**: Beliefs that could be wrong
- **What We Don't Know (Questions to resolve)**: Open questions

### In Lessons (Weight)

- **⭐ (Candidate)**: Applied once, untested
- **⭐⭐ (Emerging)**: 2-3 applications, seems helpful
- **⭐⭐⭐ (Established)**: 3+ applications, proven useful
- **⭐⭐⭐⭐ (Core)**: Critical pattern, rarely violated
- **⭐⭐⭐⭐⭐ (Bedrock)**: Foundational, defines project identity

This prevents treating all knowledge equally - some things we're certain about, others we're still learning.

---

## Roles Mapping

How the Praxis philosophy maps to system components:

| Principle | Implementation | File/Tool |
|-----------|----------------|-----------|
| **Epistemic Humility** | Assumption tracking, deviation budget | spec.md, tasks/index.yaml |
| **Process Over State** | Session-by-session narrative, disposition shifts | progress/ sessions |
| **Man (Intention)** | User approval gates, decision points | All /skills invocations |
| **Lion (Wisdom)** | Weighted lessons | lessons/index.yaml + lessons/*.md |
| **Beast (Chaos)** | Contemplative exploration, deviations | Phase 1, deviation tracking |
| **Filesystem Truth** | All state in git-tracked files | .frameworks/praxis/*, .context/praxis/* files |
| **Living Documents** | Assumption validation log, lesson weight progression | spec.md, lessons/ |

---

## Why This Philosophy?

Traditional software development methodologies often:
- Pretend we know everything upfront (waterfall)
- Fragment work into isolated tickets (agile stories)
- Track task completion without capturing learning (project management)
- Treat deviations as failures rather than information (variance analysis)

Praxis instead:
- **Acknowledges uncertainty** and builds learning into the process
- **Maintains narrative coherence** through sequential execution
- **Documents the journey** not just the destination
- **Celebrates adaptation** as evidence of reality-engagement

This produces:
- More robust implementations (informed by learning)
- Transferable knowledge (captured in lessons)
- Better future estimates (deviation tracking teaches us)
- Deeper system understanding (process documentation)

---

## Practical Implications

Understanding this philosophy helps you:

1. **Trust the contemplative process** - Don't rush Phase 1 exploration
2. **Embrace deviations** - They're information, not failures
3. **Pause regularly** - Integration happens in reflection
4. **Document decisions** - The "why" matters as much as the "what"
5. **Weight lessons honestly** - Not all patterns are equally proven
6. **Update specs** - New understanding should update documents
8. **Balance the forces** - Man, Lion, and Beast working together

---

## Further Reading

- [getting-started.md](getting-started.md) - See philosophy in practice
- [skills-reference.md](skills-reference.md) - How skills embody these principles
- [troubleshooting.md](troubleshooting.md) - When philosophy meets reality

---

The Praxis philosophy isn't dogmatic - it's a framework for thinking about development as a learning process. Use what serves your work, adapt what doesn't, and let the system evolve with your needs.
