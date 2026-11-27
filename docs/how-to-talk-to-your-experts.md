# How to Talk to Your Experts

The team is 28 Claude Code subagents (`.claude/agents/`) that share 37 skills (`.claude/skills/`). The roster and skill matrix are in
[`expert-roster.md`](expert-roster.md). This page shows the three ways to use them.

| You want… | Use | Who answers |
|---|---|---|
| One expert's view | Name or @-mention that agent | That agent alone |
| A combined answer from several experts | Start a session as the **orchestrator** | The orchestrator picks the experts, runs them in parallel and merges their views |
| The team from a normal session | `/expert-routing <question>` | Your main session routes the question and runs the experts itself |

---

## 1. Ask one specific agent

Name the agent in plain English, or @-mention it. Agent names are the file names in `.claude/agents/` without `.md`.

**Plain English** (Claude delegates to it):
```text
Have the ip-counsel agent review whether we can show Gutenberg passages in the app.
```

**@-mention** (forces that agent for this task). Type `@`, pick it from the list, or type it out:
```text
@agent-nlp-scientist Why does "war" score 0.80 with "peace" in the Classroom model, and is that a bug?
```

**A whole session as that agent:**
```bash
claude --agent tolstoy-expert
```

More one-expert examples:
- `@agent-finance-analyst What will Netlify cost at 500, 5,000 and 50,000 visits a month?`
- `@agent-accessibility-specialist What does the character network need to pass WCAG 2.2 AA?`
- `@agent-team-builder Add a "voice and audio" expert for a read-aloud feature, with any new skills it needs.`

Advisory agents (legal, finance, marketing, ethics, domain) only read and advise. Core agents (engineers, designer, writer) can also edit files on a feature branch.

---

## 2. Ask the whole team (through the orchestrator)

**Recommended: run the session as the orchestrator.** This is the setup that was tested and works: the orchestrator can start experts directly.
```bash
claude --agent orchestrator
```
Then type any question. For a single question without an interactive session:
```bash
claude -p --agent orchestrator "Should we launch v1.0 before the character network is ready?"
```

**From a normal session**, use the routing skill. Your main conversation then plays the orchestrator role:
```text
/expert-routing Should we launch v1.0 before the character network is ready?
```

**Why not "use the orchestrator agent" from a normal session?** That runs the orchestrator *as a subagent*. When nested subagents are not allowed in your environment, it can't call experts. It will then tell you so and return a *routing plan* (which experts to ask and what to ask each). Run that plan with `/expert-routing`, or start a session with `claude --agent orchestrator`.

### What the orchestrator does with your question
1. Restates the question and the constraints (owner decisions in `docs/11`).
2. Picks 2–6 experts from the routing table in `.claude/skills/expert-routing/SKILL.md`.
3. Briefs them and runs them **in parallel**.
4. Lists agreements and conflicts; if a conflict matters, runs a second round.
5. Returns **one answer**: the bottom line, key points credited to each expert, decisions needed (with a recommended default), risks, next steps, and who it consulted.

### Tips for good team questions
- Name the decision you need ("go / no-go", "pick one", "give me a plan").
- Add constraints such as time, budget or audience ("by Friday", "free tier only", "for students").
- Ask for the format you want ("one page", "a table", "under 200 words").
- Say whether you want advice only, or files changed. Changes are made on a feature branch, never pushed to `main` without your OK.

---

## 3. Example prompts that bring several experts together

Run each one in a `claude --agent orchestrator` session (or after `/expert-routing`). The "likely experts" column shows who the routing table normally brings in; the orchestrator decides the final set.

### Example 1: Launch go / no-go
```text
We want to launch v1.0 (core notebook features plus the "Why?" passages) to an intro-NLP class
in three weeks, before the character network is ready. Give me a go / no-go recommendation, the
three biggest risks, and a launch checklist covering quality, accessibility, legal, privacy and
announcement copy. One page.
```
**Likely experts:** product-strategist, qa-engineer, accessibility-specialist, ip-counsel, privacy-counsel, product-marketer, engagement-lead.
**Why several:** launch readiness spans product scope, quality gates, legal and privacy clearance, and marketing.

### Example 2: Character network accuracy and spoilers
```text
For the v1.1 character network: how do we make sure characters like Prince Andrew, Natásha and
"the old prince" are identified correctly, how do we stop it spoiling the plot for first-time
readers, and how should the graph look and work on a phone? Give me the method, the
spoiler rules by Book, and a design spec.
```
**Likely experts:** tolstoy-expert, nlp-scientist, ml-pipeline-engineer, responsible-ai-advisor, dataviz-specialist, ux-designer, accessibility-specialist.
**Why several:** the answer needs literary knowledge (aliases and spoilers), NLP method (named-entity recognition and alias resolution), and visualization and accessibility design.

### Example 3: Cost, speed and feasibility of semantic search
```text
Before we commit to v1.2 semantic passage search: what will it add to page weight and hosting
cost, will it run acceptably on a school Chromebook, what are the license obligations for the
model, and is there a cheaper design that still teaches "static vs contextual embeddings"?
Recommend build / simplify / defer, with numbers.
```
**Likely experts:** search-engineer, performance-engineer, finance-analyst, ip-counsel, learning-designer, software-architect.
**Why several:** it is a trade-off between engineering feasibility, performance, cost, licensing and teaching value.

### Example 4: Classroom-ready for instructors
```text
An instructor wants to use the Word Atlas in a 50-minute intro NLP lecture next month. What
should we build or write so it works on a projector and helps students avoid misconceptions
(like "similar score means same meaning"), what data are we allowed to collect about the
session, and how do we reach more instructors like this one? Give me a prioritized list.
```
**Likely experts:** learning-designer, icp-researcher, ux-designer, technical-writer, privacy-counsel, analytics-analyst, community-marketer.
**Why several:** it combines teaching design, user research, UI, documentation, student-data privacy and outreach.

---

## 4. Changing the team

Ask the meta agent, then check the result:
```text
@agent-team-builder The orchestrator keeps missing accessibility on chart questions. Improve the routing and the dataviz agent's description.
```
```bash
python3 scripts/validate_team.py
```
