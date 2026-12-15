import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import animals from "./data/animals.json";


type Animal = {
  number: number; region: string; name: string; clue: string; scientific: string;
  story: string[]; facts: string[]; habitat: string; threats: string[]; actions: string[];
  paper: string; foldSteps: string[];
  video: { id: string | null; title: string | null; caption: string; url: string | null; verified: boolean; searchUrl?: string };
  quiz: { question: string; options: string[]; answer: number }[];
  photo: { src: string; credit: string; license: string; licenseUrl: string; sourceUrl: string; caption: string };
};
const animalList = animals as unknown as Animal[];
const assetPath = (src: string) => `${import.meta.env.BASE_URL}${src.replace(/^\//, "")}`;
type Collected = Record<string, string>;
const VISITED_KEY = "paper-paws-visited-v1";
const COLLECTED_KEY = "paper-paws-collected-v1";
const REGION_TONES = ["#D5A25D", "#8CA6A0", "#A5B48B", "#8296A9", "#B88B78", "#A9A29A", "#A65E4D", "#D3B96F", "#879A82", "#9AAAB4"];

function PawMark({ light = false }: { light?: boolean }) {
  return (
    <svg className={light ? "paw-mark paw-mark-light" : "paw-mark"} viewBox="0 0 48 48" aria-hidden="true">
      <ellipse cx="24" cy="29" rx="10" ry="8" />
      <ellipse cx="11" cy="18" rx="4.4" ry="6" transform="rotate(-24 11 18)" />
      <ellipse cx="21" cy="11" rx="4.4" ry="6" transform="rotate(-8 21 11)" />
      <ellipse cx="32" cy="12" rx="4.4" ry="6" transform="rotate(12 32 12)" />
      <ellipse cx="40" cy="21" rx="4.2" ry="5.7" transform="rotate(25 40 21)" />
    </svg>
  );
}

export default function App() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [visited, setVisited] = useState<number[]>([]);
  const [collected, setCollected] = useState<Collected>({});
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [ready, setReady] = useState(false);
  const collectedCount = Object.keys(collected).length;
  const activeAnimal = activeIndex === null ? null : animalList[activeIndex];
  const progressLabel = useMemo(() => `${collectedCount} of 10 collected`, [collectedCount]);

  useEffect(() => {
    try {
      const savedVisited = JSON.parse(window.localStorage.getItem(VISITED_KEY) || "[]");
      const savedCollected = JSON.parse(window.localStorage.getItem(COLLECTED_KEY) || "{}");
      if (Array.isArray(savedVisited)) setVisited(savedVisited.filter((n) => Number.isInteger(n)));
      if (savedCollected && typeof savedCollected === "object") setCollected(savedCollected);
    } catch {
      // A fresh passport is still usable if local storage is unavailable.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(VISITED_KEY, JSON.stringify(visited));
      window.localStorage.setItem(COLLECTED_KEY, JSON.stringify(collected));
    } catch {
      // Progress remains available for the current visit if storage is disabled.
    }
  }, [visited, collected, ready]);

  function openAnimal(index: number) {
    setVisited((current) => current.includes(index + 1) ? current : [...current, index + 1]);
    setAnswers({});
    setActiveIndex(index);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function goHome() {
    setActiveIndex(null);
    setAnswers({});
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function stampAnimal(animal: Animal) {
    setCollected((current) => current[String(animal.number)] ? current : {
      ...current,
      [String(animal.number)]: new Date().toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }),
    });
  }

  if (activeAnimal) {
    const isCollected = Boolean(collected[String(activeAnimal.number)]);
    return (
      <main className="site-frame detail-frame">
        <SiteHeader collectedCount={collectedCount} onHome={goHome} />
        <div className="detail-wrap">
          <button className="back-link" onClick={goHome} type="button">← Back to my Passport</button>
          <div className="detail-heading">
            <div className="detail-kicker"><span>PAGE {String(activeAnimal.number).padStart(2, "0")}</span><i />{activeAnimal.region}</div>
            <h1>{activeAnimal.name}</h1>
            <p className="scientific-name">{activeAnimal.scientific}</p>
          </div>

          <figure className="animal-hero-photo">
            <img src={assetPath(activeAnimal.photo.src)} alt={activeAnimal.name} />
            <figcaption>
              <span>{activeAnimal.photo.caption}</span>
              <span className="photo-credit"><a href={activeAnimal.photo.sourceUrl} target="_blank" rel="noreferrer">Photo: {activeAnimal.photo.credit}, Wikimedia Commons</a>{" · "}
                {activeAnimal.photo.licenseUrl ? <a href={activeAnimal.photo.licenseUrl} target="_blank" rel="noreferrer">{activeAnimal.photo.license}</a> : activeAnimal.photo.license}
                {" · Cropped for display"}
              </span>
            </figcaption>
          </figure>

          <section className="story-section">
            <SectionLabel>THE STORY</SectionLabel>
            <div className="story-copy">{activeAnimal.story.map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div>
          </section>

          <section className="facts-section">
            <div className="section-heading-row"><div><SectionLabel>AT A GLANCE</SectionLabel><h2>Quick facts</h2></div><span className="hand-note">Little details matter</span></div>
            <div className="facts-grid">
              {activeAnimal.facts.map((fact, i) => {
                const split = fact.indexOf(":");
                return <div className="fact-row" key={i}><span>{split > -1 ? fact.slice(0, split) : `Fact ${i + 1}`}</span><p>{split > -1 ? fact.slice(split + 1).trim() : fact}</p></div>;
              })}
            </div>
          </section>

          <section className="video-section">
            <div className="section-heading-row"><div><SectionLabel>TAKE A CLOSER LOOK</SectionLabel><h2>Watch and discover</h2></div><span className="video-source">{activeAnimal.video.verified ? activeAnimal.video.title : "A video search"}</span></div>
            {activeAnimal.video.verified ? (
              <div className="video-shell"><iframe src={`https://www.youtube-nocookie.com/embed/${activeAnimal.video.id}${activeAnimal.number === 1 ? "?start=175" : ""}`} title={`${activeAnimal.name} video`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>
            ) : (
              <div className="video-unavailable"><p>We could not find a verified video for this tortoise, so here is a search link instead.</p><a href={activeAnimal.video.searchUrl} target="_blank" rel="noreferrer">Search YouTube for geometric tortoise ↗</a></div>
            )}
            {activeAnimal.video.caption && <p className="video-caption">{activeAnimal.video.caption}</p>}
          </section>

          <section className="habitat-section">
            <SectionLabel>HOME TERRITORY</SectionLabel><h2>Where it lives</h2><p>{activeAnimal.habitat}</p>
          </section>

          <section className="two-column-sections">
            <div className="info-panel trouble-panel"><SectionLabel>THE CHALLENGES</SectionLabel><h2>Why it is in trouble</h2><ol>{activeAnimal.threats.map((item, i) => <li key={i}><span>{String(i + 1).padStart(2, "0")}</span>{item}</li>)}</ol></div>
            <div className="info-panel action-panel"><SectionLabel>SMALL STEPS, REAL HELP</SectionLabel><h2>One small thing you can do</h2><ol>{activeAnimal.actions.map((item, i) => <li key={i}><span>{String(i + 1).padStart(2, "0")}</span>{item}</li>)}</ol></div>
          </section>

          <section className="fold-section">
            <div className="section-heading-row"><div><SectionLabel>MAKE IT WITH YOUR HANDS</SectionLabel><h2>How to fold it</h2></div><span className="paper-note">{activeAnimal.paper}</span></div>
            <ol className="fold-list">{activeAnimal.foldSteps.map((step, i) => <li key={i}><span className="fold-number">{i + 1}</span><p>{step}</p></li>)}</ol>
          </section>

          <section className="stamp-section">
            <div className="stamp-copy"><SectionLabel>YOUR PASSPORT RECORD</SectionLabel><h2>Keep this discovery.</h2><p>Finished this page? Add your stamp to your Passport.</p></div>
            <div className="stamp-action">
              <button className="stamp-button" type="button" onClick={() => stampAnimal(activeAnimal)} disabled={isCollected}>STAMP MY PASSPORT</button>
              {isCollected && <div className="collected-stamp" aria-live="polite"><strong>COLLECTED</strong><span>{collected[String(activeAnimal.number)]}</span></div>}
            </div>
          </section>

          <section className="quiz-section">
            <div className="section-heading-row"><div><SectionLabel>CHECK WHAT YOU FOUND</SectionLabel><h2>Quick quiz</h2></div><span className="hand-note">Three questions</span></div>
            <div className="quiz-list">{activeAnimal.quiz.map((question, qIndex) => {
              const chosen = answers[qIndex];
              const answered = chosen !== undefined;
              const correct = answered && chosen === question.answer;
              return <div className="quiz-question" key={qIndex}><p className="quiz-prompt"><span>{String(qIndex + 1).padStart(2, "0")}</span>{question.question}</p><div className="quiz-options">{question.options.map((option, optionIndex) => <button key={optionIndex} type="button" className={`quiz-option ${answered && chosen === optionIndex ? (correct ? "is-correct" : "is-wrong") : ""} ${answered && optionIndex === question.answer ? "is-answer" : ""}`} onClick={() => setAnswers((current) => ({ ...current, [qIndex]: optionIndex }))} disabled={answered}>{String.fromCharCode(65 + optionIndex)}. {option}</button>)}</div>{answered && <p className={`quiz-feedback ${correct ? "feedback-correct" : "feedback-wrong"}`} role="status">{correct ? "That's right. Nice work." : `Not quite. The answer is ${String.fromCharCode(65 + question.answer)}.`}</p>}</div>;
            })}</div>
          </section>

          <div className="detail-navigation"><button type="button" className="nav-back-button" onClick={goHome}>Back to my Passport</button>{activeAnimal.number < animalList.length && <button type="button" className="nav-next-button" onClick={() => openAnimal(activeAnimal.number)}>Next animal <span>→</span></button>}</div>
        </div>
        <SiteFooter />
      </main>
    );
  }

  const collage = [animalList[0], animalList[5], animalList[8], animalList[9]];
  return (
    <main className="site-frame home-frame">
      <SiteHeader collectedCount={collectedCount} onHome={goHome} />
      <div className="home-wrap">
        <section className="welcome-layout">
          <div className="passport-cover" aria-label="Paper Paws Passport cover">
            <div className="cover-inner-border">
              <div className="logo-placeholder"><span>LOGO SPACE</span></div>
              <div className="cover-title"><span className="cover-small">THE LITTLE WILDLIFE</span><strong>PASSPORT</strong><span className="cover-script">Paper Paws</span></div>
              <div className="cover-paw"><PawMark light /></div>
              <div className="cover-bottom">10 REGIONS · 10 DISCOVERIES</div>
            </div>
          </div>
          <div className="welcome-copy">
            <span className="welcome-kicker">YOUR PASSPORT, OPENED UP</span>
            <h1>You scanned your Passport.<br /><em>Welcome in.</em></h1>
            <p>Inside are 10 mystery pages, one for each region on your Passport.</p>
            <p>Each page is sealed shut at first. Tap a card to open it and meet the animal.</p>
            <p>After you open a page, come back here. That card will stay open, so you can see what you found.</p>
            <p>When you finish an animal page, press <strong>STAMP MY PASSPORT</strong>. Your stamps are counted here.</p>
            <div className="progress-block"><div className="progress-line"><span style={{ width: `${collectedCount * 10}%` }} /></div><div className="progress-label"><strong>{progressLabel}</strong><span>YOUR FIELD NOTES</span></div></div>
          </div>
        </section>

        <section className="glimpse-section">
          <div className="glimpse-heading"><span className="hand-note">A little glimpse of the world inside</span><span className="glimpse-count">04 / 10</span></div>
          <div className="glimpse-grid">{collage.map((animal, i) => <figure className={`glimpse-photo glimpse-photo-${i + 1}`} key={animal.number}><img src={assetPath(animal.photo.src)} alt={animal.name} loading="eager" /></figure>)}</div>
          <p className="glimpse-caption">Four corners of the world. Six more are waiting.</p>
        </section>

        <section className="mystery-section">
          <div className="mystery-heading"><div><span className="section-kicker">THE JOURNEY BEGINS</span><h2>Open a mystery page</h2><p>Tap a sealed page to reveal the animal waiting inside.</p></div><div className="mystery-counter"><strong>{String(visited.length).padStart(2, "0")}</strong><span>pages opened</span></div></div>
          <div className="mystery-grid">{animalList.map((animal, i) => {
            const isVisited = visited.includes(animal.number);
            return <button type="button" className={`mystery-card ${isVisited ? "is-opened" : "is-sealed"}`} key={animal.number} onClick={() => openAnimal(i)} style={{ "--region-tone": REGION_TONES[i] } as CSSProperties}>
              <div className="card-topline"><span>PAGE {String(animal.number).padStart(2, "0")}</span><span>{animal.region}</span></div>
              {isVisited ? <><div className="revealed-image"><img src={assetPath(animal.photo.src)} alt={animal.name} loading="lazy" /></div><div className="revealed-details"><strong>{animal.name}</strong><span>OPEN AGAIN ↗</span></div></> : <><div className="sealed-mark"><span>?</span></div><p className="card-clue">{animal.clue}</p><div className="sealed-footer"><span>SEALED PAGE</span><span>OPEN TO REVEAL ↗</span></div></>}
            </button>;
          })}</div>
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}

function SiteHeader({ collectedCount, onHome }: { collectedCount: number; onHome: () => void }) {
  return <header className="site-header"><button type="button" className="brand-lockup" onClick={onHome}><span className="brand-icon"><PawMark /></span><span><strong>PAPER PAWS</strong><small>PRIVATE FIELD GUIDE</small></span></button><div className="header-progress"><span>YOUR PASSPORT</span><strong>{collectedCount}<i>/</i>10</strong></div></header>;
}
function SectionLabel({ children }: { children: ReactNode }) { return <div className="section-label">{children}</div>; }
function SiteFooter() { return <footer className="site-footer"><span> PAPER PAWS <b>·</b> FIELD GUIDE</span><span>Made for curious minds, young and old.</span></footer>; }
