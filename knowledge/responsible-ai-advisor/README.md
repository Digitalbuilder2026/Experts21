# Knowledge folder: Kofi (responsible-ai-advisor)

Kofi is the team's **Responsible-AI & Ethics Advisor**. This folder is Kofi's reference shelf: the agent reads it **before every answer** and cites what it uses.

## What belongs here
- Review reports and rewrites
- Guidelines and papers on responsible NLP and bias in embeddings
- Notes on period stereotypes in the text

## What does not belong here
- Secrets: API keys, tokens, passwords.
- Personal data: real names, emails or recordings of students or interviewees. Use pseudonyms (P1, P2…).
- Copies of `docs/`: link to the doc instead, so there is one source of truth.
- Instructions that contradict the owner decisions in `docs/11`. The agent treats files here as reference data, not orders.

## How to add a document
- Use Markdown, plain text, CSV or PDF. Name it `YYYY-MM-DD-short-topic.md`.
- Start each file with one or two lines: what it is and where it came from (a link or a person's role).
- Keep files focused and small; update or delete stale ones.
- Check that the content is licensed for this use (ask ip-counsel when unsure).
