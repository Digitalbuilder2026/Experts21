# 12: Sources

Accessed 2026-11-27. "Verified" means the page was read directly; "excerpt" means only a search snippet was seen.

## Claude Design
- Get started with Claude Design, Claude Help Center (verified): https://support.claude.com/en/articles/14604416-get-started-with-claude-design
  (availability, Claude Code `/design` and `/design-sync`, export and handoff options, standalone closes 2026-12-14, limitations)
- Introducing Claude Design by Anthropic Labs (excerpt): https://www.anthropic.com/news/claude-design-anthropic-labs
- Set up your design system in Claude Design: https://support.claude.com/en/articles/14604397-set-up-your-design-system-in-claude-design
- Move from standalone Claude Design to Claude: https://support.claude.com/en/articles/17440474

## Netlify
- Set up Claude Code for Netlify (verified): https://docs.netlify.com/build/build-with-ai/agent-setup-guides/set-up-claude-code-for-netlify/
  (`npx netlify@latest init`, MCP `https://mcp.netlify.com/mcp`, draft/prod/anonymous deploys, Node 24+)
- Agent setup overview (excerpt): https://docs.netlify.com/build/build-with-ai/agent-setup-guides/agent-setup-overview/
- Functions get started (excerpt; TS/JS/Go, `netlify/functions/`): https://docs.netlify.com/build/functions/get-started/
- Functions configuration (excerpt): https://docs.netlify.com/build/functions/configuration/
- Functions environment variables (excerpt): https://docs.netlify.com/build/functions/environment-variables/
- Python version in builds (excerpt): https://www.netlify.com/blog/announcing-configurable-python-versions-in-netlify-builds/
- Netlify docs index for agents: https://docs.netlify.com/llms.txt

## NLP
- Gensim Word2Vec docs: https://radimrehurek.com/gensim/models/word2vec.html
- Transformers.js: https://huggingface.co/docs/transformers.js/index
- all-MiniLM-L6-v2 (excerpt): https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2
- Client-side semantic search tutorial (excerpt): https://machinelearningmastery.com/building-semantic-search-with-transformers-js-and-sentence-embeddings/
- SemanticFinder (excerpt): https://github.com/do-me/SemanticFinder
- spaCy NER: https://spacy.io/usage/linguistic-features#named-entities

## Claude API
- Claude API docs: https://platform.claude.com/docs (model IDs and parameter rules in `09` come from Anthropic's current SDK reference; re-check at build time)

## Research papers
Verified 2026-11-28 against the PDF itself (title page, tables 1-8).
- Mikolov, T., Chen, K., Corrado, G., & Dean, J. (2013). *Efficient Estimation of Word Representations in Vector Space.* arXiv:1301.3781 [cs.CL] (version 3, 7 Sep 2013). https://arxiv.org/abs/1301.3781
  Use: the origin of the Skip-gram architecture our models use (Fig. 1); the analogy test (§4, e.g. big : bigger :: small : smaller); and the trends that more data and more dimensions raise accuracy with diminishing returns (§4.2, Table 2: 24M to 783M training words).
  Reference card (citation, links, license): `knowledge/nlp-scientist/2013-mikolov-word2vec-paper.md`. License: arXiv non-exclusive distribution license 1.0, so we link to the paper and don't store the PDF. Summary by the nlp-scientist (Amara).

## Inputs
- Project Gutenberg #2600, *War and Peace*: https://www.gutenberg.org/ebooks/2600 (license: https://www.gutenberg.org/policy/license.html)
- Original notebook (Colab/GitHub): `Digitalbuilder2026/Intro-to-NLP/Build_Your_Own_Word2Vec_Final.ipynb`
