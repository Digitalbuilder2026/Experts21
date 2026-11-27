#!/usr/bin/env python3
"""Validate the expert team: .claude/agents/*.md, .claude/skills/*/SKILL.md, docs/expert-roster.md, CLAUDE.md.

Checks the rules from the Claude Code subagent and skill docs that matter for this team:
- every agent file has YAML frontmatter on line 1 with `name` and `description`; the name is valid and unique
- only documented frontmatter fields are used (unknown fields are silently ignored by Claude Code)
- every skill an agent preloads exists and doesn't set disable-model-invocation
- every skill is used by at least one agent; at most 32 preloaded skills per agent
- the team size is between 10 and 50; every agent appears in docs/expert-roster.md, docs/agent-brains.md and CLAUDE.md
- every agent has a model, a unique persona first name, and a knowledge/<agent>/README.md it is told to read
Exit code 0 = pass, 1 = errors.
"""
import pathlib, re, sys

try:
    import yaml
    def parse(text): return yaml.safe_load(text) or {}
except ImportError:  # minimal fallback for simple key: value / list frontmatter
    def parse(text):
        data, key = {}, None
        for line in text.splitlines():
            if re.match(r"^\s+-\s+", line) and key:
                data.setdefault(key, []).append(line.split("-", 1)[1].strip()); continue
            m = re.match(r"^([A-Za-z_-]+):\s*(.*)$", line)
            if m:
                key, val = m.group(1), m.group(2).strip()
                data[key] = val.strip('"') if val else []
        return data

ROOT = pathlib.Path(__file__).resolve().parent.parent
AGENT_FIELDS = {"name", "description", "tools", "disallowedTools", "model", "permissionMode", "maxTurns", "autoCompactWindow",
                "skills", "mcpServers", "hooks", "memory", "background", "omitClaudeMd", "effort", "isolation", "color",
                "initialPrompt", "experimental"}
SKILL_FIELDS = {"name", "description", "when_to_use", "argument-hint", "arguments", "disable-model-invocation", "user-invocable",
                "allowed-tools", "disallowed-tools", "model", "effort", "context", "agent", "background", "hooks", "paths",
                "shell", "metadata", "license", "compatibility"}
errors, warnings = [], []

def frontmatter(path):
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        errors.append(f"{path}: frontmatter must start on line 1 with ---"); return None
    end = text.find("\n---", 4)
    if end < 0:
        errors.append(f"{path}: no closing ---"); return None
    try:
        return parse(text[4:end])
    except Exception as e:  # noqa: BLE001
        errors.append(f"{path}: YAML does not parse: {e}"); return None

skills = {}
for f in sorted((ROOT / ".claude/skills").glob("*/SKILL.md")):
    fm = frontmatter(f)
    if fm is None: continue
    d = f.parent.name
    for k in fm:
        if k not in SKILL_FIELDS: errors.append(f"{f}: unknown skill field '{k}'")
    if fm.get("name", d) != d: warnings.append(f"{f}: name '{fm.get('name')}' differs from directory '{d}'")
    if not fm.get("description"): errors.append(f"{f}: missing description")
    elif len(str(fm["description"]) + str(fm.get("when_to_use", ""))) > 1536: warnings.append(f"{f}: description is over 1,536 chars and will be truncated")
    if len(f.read_text(encoding="utf-8").splitlines()) > 500: warnings.append(f"{f}: over 500 lines")
    skills[d] = fm

agents, used = {}, set()
for f in sorted((ROOT / ".claude/agents").glob("*.md")):
    fm = frontmatter(f)
    if fm is None: continue
    name = fm.get("name")
    for k in fm:
        if k not in AGENT_FIELDS: errors.append(f"{f}: unknown subagent field '{k}' (fields are camelCase)")
    if not name: errors.append(f"{f}: missing name"); continue
    if not fm.get("description"): errors.append(f"{f}: missing description")
    if ":" in name or name.startswith("-") or len(name) > 256: errors.append(f"{f}: invalid name '{name}'")
    if name in agents: errors.append(f"{f}: duplicate name '{name}'")
    sk = fm.get("skills") or []
    if isinstance(sk, str): sk = [s.strip() for s in sk.split(",") if s.strip()]
    if len(sk) > 32: errors.append(f"{f}: {len(sk)} skills; only the first 32 are preloaded")
    if "project-context" not in sk: errors.append(f"{f}: must preload project-context")
    for s in sk:
        if s not in skills: errors.append(f"{f}: skill '{s}' not found in .claude/skills/")
        elif str(skills[s].get("disable-model-invocation", "false")).lower() in ("true", "yes", "on", "1"):
            errors.append(f"{f}: skill '{s}' sets disable-model-invocation, so it can't be preloaded")
        used.add(s)
    if len(f.read_text(encoding="utf-8").split("---", 2)[-1].strip()) < 200: warnings.append(f"{f}: very short system prompt")
    agents[name] = fm

MODELS = {"opus", "sonnet", "haiku", "fable", "inherit"}
first_names = {}
for name, fm in agents.items():
    m = str(fm.get("model", ""))
    if not (m in MODELS or m.startswith("claude-")): errors.append(f"agent '{name}': model '{m}' missing or not opus/sonnet/haiku")
    body = (ROOT / ".claude/agents" / f"{name}.md").read_text(encoding="utf-8")
    if not (ROOT / "knowledge" / name / "README.md").exists(): errors.append(f"agent '{name}': knowledge/{name}/README.md missing")
    if f"knowledge/{name}/" not in body: errors.append(f"agent '{name}': prompt does not tell it to read knowledge/{name}/")
    mm = re.search(r"You are \*\*([A-Z][a-z]+)\*\*", body)
    if not mm: errors.append(f"agent '{name}': no persona first name ('You are **Name**')")
    elif mm.group(1) in first_names: errors.append(f"agent '{name}': first name {mm.group(1)} already used by {first_names[mm.group(1)]}")
    else: first_names[mm.group(1)] = name
for k in sorted((ROOT / "knowledge").glob("*/")) if (ROOT / "knowledge").exists() else []:
    if k.name not in agents: warnings.append(f"knowledge/{k.name}/ has no matching agent")

for s in skills:
    if s not in used: errors.append(f"skill '{s}' is not used by any agent")
if not 10 <= len(agents) <= 50: errors.append(f"team size {len(agents)} is outside 10-50")
for doc in ("docs/expert-roster.md", "docs/agent-brains.md", "CLAUDE.md"):
    p = ROOT / doc
    text = p.read_text(encoding="utf-8") if p.exists() else ""
    if not text: errors.append(f"{doc} is missing")
    for a in agents:
        if f"`{a}`" not in text: errors.append(f"{doc}: agent '{a}' not listed")
for a in ("orchestrator", "team-builder"):
    if a not in agents: errors.append(f"required agent '{a}' is missing")

for w in warnings: print("WARN ", w)
for e in errors: print("ERROR", e)
print(f"{len(agents)} agents, {len(skills)} skills, {len(errors)} errors, {len(warnings)} warnings")
sys.exit(1 if errors else 0)
