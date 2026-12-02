# A repo story skill overrides only what it defines; story guarantees stay

`/story` reads a repo story skill first, and the repo skill owns the parts of the flow it defines. Everything it doesn't define still runs the generic way, including a named set of **story guarantees**: the `## Next` Waiting states and Log, Stop here vs Close story, neighbour checks and `waits-for`, ticket status following its build, and a failed verify blocking the PR. A repo skill drops a guarantee only by replacing that one explicitly. We decided this after ApplicationController's repo story skill showed the cost of the earlier wording ("this skill fills in the rest: slug stories and routing"). That wording read as a closed list, so every guarantee quietly lapsed wherever the repo skill defined a nearby part. One result: a failed verify could still reach the PR question.

## Considered Options

- **Closed list** (the old §0): simple, and the repo skill is in full control, but guarantees vanish without anyone choosing that.
- **Guarantees with no opt-out**: safest, but it blocks repos whose tracker or flow genuinely differs (no `in-progress` role, a different close).
