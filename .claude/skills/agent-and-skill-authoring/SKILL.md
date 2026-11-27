---
name: agent-and-skill-authoring
description: "Create, update and validate Claude Code project subagents (.claude/agents/*.md) and skills (.claude/skills/<name>/SKILL.md) for this team, and keep the roster and CLAUDE.md in sync. Use when adding a new expert or skill, or improving an existing one."
---

# Agent and skill authoring

## Subagent file: `.claude/agents/<name>.md`
```markdown
---
name: <kebab-case, unique, no ':'>
description: <when Claude should delegate; start with the role, include trigger topics>
tools: <comma list; least privilege; include Agent only for coordinators>
skills:
  - project-context
  - <skill-name>   # up to 32, full content preloaded at startup
color: <red|blue|green|yellow|purple|orange|pink|cyan>
---
<system prompt: role, mission, responsibilities, how to work, output format, boundaries, who to hand off to>
```
- Only `name` and `description` are required. Field names are camelCase (`disallowedTools`, `maxTurns`). An unknown field is silently ignored, so spell fields exactly.
- The file is skipped when: `name` is missing, the opening `---` isn't line 1, `name` starts with `-` or contains `:`, `description` is missing, or the YAML is invalid.
- A subagent's body **replaces** the default system prompt, so the prompt must be complete. Subagents start with a fresh context (the CLAUDE.md files load, and so do the preloaded skills).
- Nesting: subagents with `Agent` in `tools` can spawn more subagents (default depth limit 3). Experts here **don't** get `Agent`; only the orchestrator and the engagement lead do.

## Skill file: `.claude/skills/<skill-name>/SKILL.md`
```markdown
---
name: <skill-name>        # = directory name; becomes /skill-name
description: <what + when; key use case first; ≤ 1,536 chars together with when_to_use>
---
<concise instructions; most important first; < 500 lines; move details to supporting files>
```
- **Don't** set `disable-model-invocation: true` on a skill that agents preload; that blocks preloading.
- Skills are shared. Before you create one, search `.claude/skills/` for an existing skill to extend.

## Every agent also needs
- `model:` set to `opus` (deep strategy, legal, finance, coordination), `sonnet` (most specialist work) or `haiku` (fast, simple lookups).
- A **persona** section: a unique first name, a voice, a working style, and the rule that answers open with `**Name · agent**`.
- A **knowledge folder** `knowledge/<agent>/README.md` (what belongs there, what doesn't), plus the "Before every answer: read your knowledge folder" section in its prompt.
- A row in `docs/agent-brains.md` (name, brain, why, voice, working style, folder).

## Procedure for a change
1. Read `docs/expert-roster.md`, `CLAUDE.md` and the related agents and skills.
2. Draft the change. Keep the agent's job to one line, and its skills to the ones it truly uses.
3. Update `docs/expert-roster.md` (the roster table, skills per agent, and the skill matrix "Used by" column), `docs/agent-brains.md` and `CLAUDE.md` (the team list).
4. Run `python3 scripts/validate_team.py`. It must pass (every agent's skills exist, there are no orphan skills, the frontmatter is valid, the docs list every agent, and every agent has a model, a persona and a knowledge folder).
5. Report what changed and why, plus the validator output.
