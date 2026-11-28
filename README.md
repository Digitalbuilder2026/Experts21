# War & Peace Word Atlas

Explore Tolstoy's *War and Peace* through a Word2Vec model trained on the novel alone. It's a free, no-install web app for intro-NLP students, built from the classroom notebook *Build Your Own Word2Vec*.

![The Neighbors view: the word "love", its ten nearest neighbors, and three sentences where Tolstoy uses it](docs/images/neighbors.png)

## What it does

| View | Notebook step | What you can do |
|---|---|---|
| **Neighbors** | STEP 6 and STEP 10 | Look up any word (accents optional: `natasha` finds Natásha). You get its 10 nearest neighbors, how often it appears, whether its neighbors are stable, and three sentences where Tolstoy uses it. |
| **Compare** | STEP 7 | Give the cosine similarity of two words (war and peace = 0.7959). Show the sentences that contain both. **Explain this score** asks Claude to explain it. |
| **Analogy** | STEP 8 | Run B − A + C as an honest experiment. It shows where the textbook answer ranks and a nearest-neighbor check, because king − man + woman doesn't land on queen in one novel. |
| **Map** | STEP 9 | Draw a 2-D PCA map and a cosine heatmap for 2–3 teams of words. Each chart has a table view. |
| **Epoch lab** | STEP 11, Q4 | Compare the same model trained for 5 and 10 epochs. |
| **Characters** | NLP enhancement | Show which characters are named in the same paragraphs, Book by Book. To avoid spoilers it starts at Book 11. |
| **Emotional arc** | NLP enhancement | Plot the tone of all 365 chapters, scored with the VADER word list. |
| **How it works** | | Describe the models, their limits and their sources. |

There are two models, and you switch between them at the top of the page:
- **Classroom** reproduces the notebook exactly. It's tested to within 1e-4.
- **Cleaned** uses the same settings on the book text without the Project Gutenberg header, split into real sentences.

Every view's state is in the URL, so you can share a link to exactly what you see.

<img src="docs/images/characters-dark.png" alt="The character network in dark mode" width="640">

## Deploy on Netlify (step by step)

The repo is ready for Netlify. `netlify.toml` tells Netlify how to build it, so **you only set one thing yourself: the API key**.

1. **Get an Anthropic API key.** At [console.anthropic.com](https://console.anthropic.com), open *API keys* and create a key. Copy it, because you'll paste it in step 5.
   - Also set a monthly spend limit in the Console.
   - The app caps each visitor at 8 explanations a minute, but that cap is best-effort.
2. **Sign in to Netlify** at [app.netlify.com](https://app.netlify.com) and choose the team **Digitalbuilder2026**.
3. **Import the repo.** Choose *Add new project* → *Import an existing project* → *GitHub*. Authorize Netlify if it asks, then pick **`digitalbuilder2026/experts21`**.
4. **Check the build settings.** Leave them as Netlify fills them in from `netlify.toml`:
   - Branch to deploy: `main`
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`

   Don't add anything else.
5. **Add the API key as a secret environment variable.** Before or right after the first deploy, open *Project configuration* → *Environment variables* → *Add a variable*:
   - Key: `ANTHROPIC_API_KEY`
   - Value: the key from step 1
   - Tick **Contains secret values**
   - Scope: **Functions** (it isn't needed at build time)
6. **Deploy.** Click *Deploy*. If you added the key after the first deploy, go to *Deploys* and choose *Trigger deploy* → *Deploy site*. A running site only sees new environment variables after a new deploy.
7. **Check it works.**
   - Open your `*.netlify.app` URL.
   - Go to **Compare** and click **Explain this score**. A short explanation from Claude should appear.
   - If it says the key isn't set, repeat steps 5–6.
8. **Optional:**
   - Rename the site under *Project configuration* → *General*, and add a custom domain under *Domain management*.
   - Pull requests automatically get a Deploy Preview URL.

> Netlify's menus get renamed from time to time. If a label above has moved, look for *Environment variables* in the project's configuration.

### How the API key stays secret

- The browser only calls `/api/explain` on your own site.
- That endpoint is a Netlify Function, `netlify/functions/explain.ts`, which reads `ANTHROPIC_API_KEY` from Netlify's environment on the server.
- The key is never sent to the browser or committed to Git, and the build doesn't use it. A test fails if `src/` ever mentions it.
- The function doesn't trust what the browser sends. It recomputes the similarity from the model files and reads the passages itself, by id.
- Without a key the function returns a clear "explanations are turned off" message, and the rest of the app works normally.

### Settings you can change (Netlify environment variables)

| Variable | Default | What it does |
|---|---|---|
| `ANTHROPIC_API_KEY` | (none) | **Required** for explanations |
| `CLAUDE_MODEL` | `claude-opus-5-5` | The model used for explanations. Set `claude-haiku-5-5` for faster, cheaper answers, for example if explanations hit Netlify's function time limit. |

## Run it locally

You need Node 20+.

```bash
npm install
```

```bash
npm run dev
```

Then open the URL Vite prints. Everything works locally except **Explain this score**, which needs the Netlify Function. To try it locally, run it through the Netlify CLI with your key in the environment:

```bash
ANTHROPIC_API_KEY=sk-ant-... npx netlify-cli dev
```

## Tests

```bash
npm run test
```

```bash
npm run build && npm run e2e
```

- The unit tests (Vitest) check that the browser maths reproduces gensim and the notebook: neighbors, scores, analogies and the 10-epoch numbers. They also check the explain function's key handling, input validation, rate limit and refusal handling.
- The end-to-end tests (Playwright) cover every view on desktop and at 360 px phone width. They also run an axe accessibility scan, which must show no serious or critical violations.
- GitHub Actions runs both on every pull request (`.github/workflows/ci.yml`).

## Rebuild the data (optional)

The trained models and all data files are committed in `public/data/v1/`, so Netlify only needs Node. To rebuild them you need Python 3.12+:

```bash
python -m venv .venv && . .venv/bin/activate
```

```bash
pip install -r pipeline/requirements.txt
```

```bash
PYTHONHASHSEED=0 python pipeline/build_assets.py
```

```bash
pytest pipeline/tests
```

What the build does:
- It takes about 2 minutes and is deterministic: the same input gives byte-identical vectors.
- It trains the Classroom, 10-epoch and Cleaned models.
- It scores every word's neighbor stability across 6 random seeds.
- It splits the book into Books, chapters and sentences.
- It builds the character network from `pipeline/aliases.yaml`, a hand-checked list of name forms, and the emotional arc.
- The file formats are documented in `public/data/v1/schema.md`.

## The model and its limits

- **Settings:**
  - Skip-gram, 100 dimensions, window 5, minimum count 5, negative sampling 5, 5 epochs, seed 42.
  - Classroom vocabulary: 6,581 words.
  - Method: Mikolov et al. (2013), *Efficient Estimation of Word Representations in Vector Space*, [arXiv:1301.3781](https://arxiv.org/abs/1301.3781).
- **Small corpus:** the book has about 0.55 million words, and the paper trained on 24 million to 6 billion. That's why analogies mostly fail here. Our experiment is in [`docs/experiments/2026-11-28-word2vec-ablation.md`](docs/experiments/2026-11-28-word2vec-ablation.md).
- **Context, not meaning:** scores measure shared context in one translated novel. War and peace score 0.80 because the novel discusses them side by side.
- **Rare and unstable words are flagged:**
  - Rare words (under 20 uses) are marked.
  - So are words whose neighbors change a lot when the model is retrained with another random seed, such as war, peace and prince.
- **Character network and emotional arc:**
  - The character network uses exact name matching, so ambiguous titles like "the Emperor" aren't counted.
  - The emotional arc comes from a general-purpose word list, not from reading the novel.
- **Explanations:** Claude writes them, and they can be wrong. Check them against the passages shown above them.

## Sources and credits

- **Text:** *War and Peace* by Leo Tolstoy, translated by Louise and Aylmer Maude, from Project Gutenberg eBook #2600.
  - It's public domain in the USA; check the law where you live.
  - This project isn't affiliated with Project Gutenberg.
  - The unmodified file, including its license, is in `data/raw/pg2600.txt`.
- **Libraries and fonts:**
  - gensim (training)
  - VADER (tone scores; MIT license)
  - React, Vite and d3-force
  - PT Serif and PT Sans by ParaType (SIL Open Font License)
- **Project docs:** research, decisions and the expert-agent team are in [`docs/`](docs/README.md) and [`CLAUDE.md`](CLAUDE.md).
