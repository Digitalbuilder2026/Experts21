import { Ready } from "../components/common";
import { useAsync } from "../hooks";
import { loadMeta } from "../lib/data";

export function About() {
  const state = useAsync(() => Promise.all([loadMeta("classroom"), loadMeta("cleaned")]), []);
  return (
    <section aria-labelledby="about-title" className="prose">
      <h2 id="about-title">How this works</h2>
      <p>Word2Vec reads text and gives every word an address: a list of 100 numbers. Words that keep similar company in the text get nearby addresses. “You shall know a word by the company it keeps.”</p>
      <h3>The two models</h3>
      <div className="facts-slot"><Ready state={state} what="model details">{([cls, cln]) => (
        <dl className="facts">
          <dt>Classroom</dt>
          <dd>Exactly the notebook’s model: the raw Project Gutenberg file read one line at a time, Skip-gram, {cls.dim} dimensions, window 5, minimum count 5, 5 epochs, seed 42. {cls.n.toLocaleString()} words. Its numbers match the notebook (for example, war and peace score 0.7959).</dd>
          <dt>Cleaned</dt>
          <dd>The same settings on a cleaner text: the Gutenberg header, license and table of contents removed, the book split into real sentences, and accents folded so “natasha” finds Natásha. {cln.n.toLocaleString()} words.</dd>
        </dl>
      )}</Ready></div>
      <h3>Limits to keep in mind</h3>
      <ul>
        <li>The book has about 0.55 million words. The original Word2Vec paper trained on 24 million to 6 billion, so analogies mostly fail here (Mikolov et al., 2013).</li>
        <li>Scores reflect shared context in one translated novel, not meaning. Opposites like war and peace can score high.</li>
        <li>Words used fewer than 20 times have shaky neighbors, and some common words (war, peace, prince) change neighbors a lot when the model is retrained with another random seed. Both are flagged on each word.</li>
        <li>The character network uses a hand-checked list of names, so some mentions (“the Emperor”) aren’t counted. The tone arc comes from a general word list, not from reading the novel.</li>
        <li>“Explain this score” sends two words and up to five sentences to Claude. Claude can be wrong; check it against the passages.</li>
      </ul>
      <h3>Sources</h3>
      <ul>
        <li>Text: <cite>War and Peace</cite> by Leo Tolstoy, translated by Louise and Aylmer Maude, from Project Gutenberg eBook #2600. Public domain in the USA; check the law where you live. This site is not affiliated with Project Gutenberg.</li>
        <li>Mikolov, T., Chen, K., Corrado, G., &amp; Dean, J. (2013). <cite>Efficient Estimation of Word Representations in Vector Space</cite>. <a href="https://arxiv.org/abs/1301.3781">arXiv:1301.3781</a>.</li>
        <li>Models trained with gensim; tone scores from VADER (MIT license); fonts PT Serif and PT Sans by ParaType (OFL).</li>
      </ul>
    </section>
  );
}
