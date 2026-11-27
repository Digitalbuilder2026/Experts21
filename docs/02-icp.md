# 02: Ideal Customer Profile (ICP)

> An ICP for a free educational web app describes the **user segment that gets the most value and spreads the app**,
> not a buyer company. These are **hypotheses**; validate them with the plan in §6 before the design is locked.

## 1. Candidate segments
| Segment | Pain | Value from the app | Reach channel | Score (fit × reach × urgency, 1–5 each) |
|---|---|---|---|---|
| **A. Intro NLP / data science students** (community college, undergrad, bootcamp) | Embeddings feel abstract; Colab setup is fragile; output is walls of numbers | A visual, no-install place to *play* with a real model and build intuition | Course LMS, instructor links, Discord, r/learnmachinelearning | **5×4×5 = 100** |
| **B. NLP / CS instructors** | Need a ready demo that works in the classroom on any laptop | A projector-ready demo with a shareable state URL | Teaching communities, conference talks, GitHub | 5×3×4 = 60 |
| C. Literature students / book clubs / Tolstoy readers | 1,200 pages, 500+ characters, hard to keep track | Character network, "who is close to whom", themes by book | Goodreads groups, r/literature, r/books | 3×4×3 = 36 |
| D. Digital humanities researchers | Need reproducible distant reading | Methods page, downloadable vectors | DH mailing lists | 3×2×2 = 12 |
| E. Hiring managers viewing a portfolio | Judge skill fast | A polished, deployed, documented project | LinkedIn, GitHub | 2×3×3 = 18 (secondary goal: the owner's portfolio) |

## 2. Primary ICP: "The curious intro-NLP learner"
- **Who:** a student aged 18–30 in their first NLP, ML, or data course. Comfortable with a browser and Colab, not yet fluent in vector math.
- **Context:** has just trained (or seen) a Word2Vec model in a notebook and must explain the results in a reflection or assignment.
- **Devices:** laptop (60%+), with mobile used to share or check. Often on school Wi-Fi or Chromebooks, so **no installs and a light payload**.
- **Jobs-to-be-done:**
  1. "When I see a similarity score, help me understand *why* the model thinks so" → show the shared contexts and passages.
  2. "Let me test my own hypotheses quickly" → instant search, pairs, and analogies with no code.
  3. "Help me explain it in my reflection or presentation" → shareable URLs, exportable charts, plain-English explanations.
- **Success signal:** they run 5+ queries per session, open "why?" explanations, and share a link.
- **Anti-ICP:** people who want a production embedding API or state-of-the-art semantic search. Point them to modern models.

## 3. Secondary ICP: "The instructor running a demo"
Needs: a presenter mode (large type, high contrast), deep links to preset explorations (e.g. "war vs peace"), a clear statement of
limits (small corpus, analogies fail), and a methods page that matches the notebook.

## 4. Tertiary ICP: "The reader lost in Tolstoy"
This segment drives the NLP enhancement. A character network, a "who appears with whom" view by book, and spoiler-aware browsing by
Book/Chapter give literature users a reason to visit even if they do not care about vectors.

## 5. Implications for design (input for `03-claude-design.md`)
- **Tone:** curious, literary, honest about uncertainty. Every number has a "what does this mean?" affordance.
- **First screen:** one search box plus 3 suggested explorations (war ↔ peace, love's neighbors, Napoleon vs Kutúzov).
- **Teaching layer:** inline explainer cards ("cosine similarity = angle between word addresses"), using the notebook's own metaphor of "addresses".
- **Shareability:** all state goes in the URL query string.
- **Accessibility:** WCAG 2.2 AA; charts need text alternatives and table fallbacks; keyboard-first search.
- **Performance:** first load under 1 MB before the vectors are lazy-loaded; usable on a Chromebook.

## 6. Validation plan (lightweight)
1. Five 15-minute interviews with intro-NLP students or classmates, using the Claude Design prototype link (Share → comment).
2. Tasks: "find what the model thinks is closest to *love*", "explain why war ≈ peace", "share it".
3. Measure: task completion, time to first insight, and the confusion points noted in comments.
4. After launch: Netlify Analytics or a privacy-friendly counter for queries per session and share-link opens (no personal data).
5. Promote segment C to co-primary if literature users engage more with the character network than students do with vectors.

## 7. One-line positioning
"Explore *War and Peace* through the eyes of a neural network: see which words, people and ideas Tolstoy keeps together, and *why*."
