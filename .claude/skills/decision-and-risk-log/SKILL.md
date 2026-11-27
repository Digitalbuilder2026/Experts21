---
name: decision-and-risk-log
description: "Record decisions, risks and open questions in docs/11-risks-and-open-questions.md with date and owner. Use whenever a choice is made, a risk is found, or a question needs the project owner."
---

# Decision and risk log

Target file: `docs/11-risks-and-open-questions.md`. Keep its existing tables; append rows and never delete history (strike through what has closed).

## Decision row
`| # | Question | Decision |`. Include the date (YYYY-MM-DD), who decided (the owner, or the agent with "proposed"), and the doc it affects.
Only the **owner** can make a decision final. Agents add **proposed** decisions under "Still open".

## Risk row
`| ID | Risk | Likelihood | Impact | Mitigation |`. Use the next free `R#`; Likelihood and Impact are Low/Med/High/Certain; give one concrete mitigation and an owner role.

## Open question
One line per question, phrased so the owner can answer it in one word or one choice, with a recommended default:
`- <question>? (Recommended: <default>, because <reason>.)`

## Checks
- Did the decision change any other doc (brief, architecture, roster)? List the docs to update, or update them.
- Never record secrets or personal data.
