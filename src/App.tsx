import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Ready } from "./components/common";
import { useAsync } from "./hooks";
import { afterFirstPassages, loadModel } from "./lib/data";
import { readUrl, TABS, writeUrl, type Tab, type UrlState } from "./lib/urlState";
import { About } from "./views/About";
import { Analogy } from "./views/Analogy";
import { Characters } from "./views/Characters";
import { Compare } from "./views/Compare";
import { EpochLab } from "./views/EpochLab";
import { Emotion } from "./views/Emotion";
import { MapView } from "./views/MapView";
import { Neighbors } from "./views/Neighbors";

const TAB_LABEL: Record<Tab, string> = {
  neighbors: "Neighbors", compare: "Compare", analogy: "Analogy", map: "Map", lab: "Epoch lab",
  characters: "Characters", emotion: "Emotional arc", about: "How it works",
};
const USES_MODEL: Tab[] = ["neighbors", "compare", "analogy", "map"];

export function App() {
  const [s, setS] = useState<UrlState>(() => readUrl());
  const update = (patch: Partial<UrlState>) => setS((prev) => ({ ...prev, ...patch }));
  useEffect(() => writeUrl(s), [s]);

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onTabKey = (e: KeyboardEvent, i: number) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const k = (next + TABS.length) % TABS.length;
    update({ tab: TABS[k] });
    tabRefs.current[k]?.focus();
  };

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <header className="masthead">
        <div className="masthead-inner">
          <div>
            <h1 className="title"><a href="/">War &amp; Peace Word Atlas</a></h1>
            <p className="subtitle">Explore Tolstoy’s novel through a Word2Vec model trained on it alone.</p>
          </div>
          <div className="controls">
            {USES_MODEL.includes(s.tab) && (
              <fieldset className="switch">
                <legend>Model</legend>
                {(["classroom", "cleaned"] as const).map((m) => (
                  <label key={m}>
                    <input type="radio" name="model" value={m} checked={s.model === m} onChange={() => update({ model: m })} />
                    <span>{m === "classroom" ? "Classroom" : "Cleaned"}</span>
                  </label>
                ))}
              </fieldset>
            )}
            <ThemeToggle />
          </div>
        </div>
        <div className="tabs-wrap">
          <div role="tablist" aria-label="Views" className="tabs">
            {TABS.map((t, i) => (
              <button key={t} ref={(el) => { tabRefs.current[i] = el; }} role="tab" id={`tab-${t}`} aria-selected={s.tab === t}
                      aria-controls="panel" tabIndex={s.tab === t ? 0 : -1} onClick={() => update({ tab: t })} onKeyDown={(e) => onTabKey(e, i)}>
                {TAB_LABEL[t]}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <div role="tabpanel" id="panel" aria-labelledby={`tab-${s.tab}`}>
          <View s={s} update={update} />
        </div>
      </main>
      <footer className="footer">
        <p>Text: <cite>War and Peace</cite>, Leo Tolstoy, translated by Louise and Aylmer Maude (Project Gutenberg eBook #2600). Model method: Mikolov et al., 2013. <a href="?tab=about">How it works and its limits</a>.</p>
      </footer>
    </>
  );
}

function View({ s, update }: { s: UrlState; update: (p: Partial<UrlState>) => void }) {
  const needsModel = USES_MODEL.includes(s.tab);
  const model = useAsync(async () => {
    if (!needsModel) return null;
    if (s.tab === "neighbors") await afterFirstPassages(); // text first, then the 2.6 MB of vectors
    return loadModel(s.model);
  }, [s.model, needsModel]);
  const lab = useAsync(() => (s.tab === "lab" ? Promise.all([loadModel("classroom"), loadModel("classroom-10ep")]) : Promise.resolve(null)), [s.tab === "lab"]);
  if (s.tab === "characters") return <Characters book={s.book} setBook={(book) => update({ book })} />;
  if (s.tab === "emotion") return <Emotion />;
  if (s.tab === "about") return <About />;
  if (s.tab === "lab") {
    return <div className="view-slot"><Ready state={lab} what="the 5- and 10-epoch models">{(v) => v && <EpochLab five={v[0]} ten={v[1]} word={s.w} setWord={(w) => update({ w })} />}</Ready></div>;
  }
  if (s.tab === "neighbors") return <Neighbors model={model} word={s.w} setWord={(w) => update({ w })} />;
  const pair = s.cmp.split(",").concat("", "").slice(0, 2) as [string, string];
  return (
    <div className="view-slot">
    <Ready state={model} what={`the ${s.model === "classroom" ? "Classroom" : "Cleaned"} model (about 2.6 MB)`}>
      {(space) => space && (
        s.tab === "compare" ? <Compare space={space} model={s.model} pair={pair} setPair={(p) => update({ cmp: p.join(",") })} />
        : s.tab === "analogy" ? <Analogy space={space} abc={[s.a, s.b, s.c]} setAbc={([a, b, c]) => update({ a, b, c })} />
        : <MapView space={space} set={s.set} setSet={(set) => update({ set })} />
      )}
    </Ready>
    </div>
  );
}

function ThemeToggle() {
  const [theme, setTheme] = useState<string | null>(() => {
    try { return localStorage.getItem("theme"); } catch { return null; }
  });
  useEffect(() => {
    if (theme) document.documentElement.dataset.theme = theme;
    else delete document.documentElement.dataset.theme;
    try { if (theme) localStorage.setItem("theme", theme); else localStorage.removeItem("theme"); } catch { /* storage blocked */ }
  }, [theme]);
  const next = theme === null ? "light" : theme === "light" ? "dark" : null;
  const label = theme === null ? "Theme: automatic" : theme === "light" ? "Theme: light" : "Theme: dark";
  return <button type="button" className="theme" onClick={() => setTheme(next)} aria-label={`${label}. Change theme`}>{label}</button>;
}
