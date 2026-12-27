"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import PreviewArt, { type Mood, type Scene } from "./PreviewArt";
import styles from "./demo.module.css";

interface Preview {
  id: string;
  prompt: string;
  scene: Scene;
  mood: Mood;
  car: boolean;
  seed: number;
}

const examples = [
  "A red sports car on a mountain road at sunset",
  "A neon city skyline at night",
  "An abstract color study in daylight",
];

function describe(prompt: string, previous?: Preview, choice?: Mood): Preview {
  const text = prompt.toLowerCase();
  const followUp = /^(make|change|more|another|same|keep|try|with)\b/.test(text);
  const context = followUp ? previous : undefined;
  const scene: Scene = /city|urban|street|skyline|neon/.test(text) ? "city"
    : /mountain|road|landscape|sunset|forest/.test(text) ? "mountain"
    : context?.scene ?? "abstract";
  const mood: Mood = choice ?? (/night|neon|dark|moon/.test(text) ? "night"
    : /sunset|warm|gold|dusk/.test(text) ? "sunset"
    : /day|bright|cool|morning/.test(text) ? "day" : context?.mood ?? "sunset");
  const car = /car|sports car|vehicle/.test(text) || Boolean(context?.car);
  const seed = Array.from(text).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  return { id: crypto.randomUUID(), prompt, scene, mood, car, seed };
}

function PreviewCard({ preview }: { preview: Preview }) {
  const artRef = useRef<HTMLDivElement>(null);
  function save() {
    const svg = artRef.current?.querySelector("svg");
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "frame-preview.svg";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className={styles.result}>
    <div ref={artRef}><PreviewArt {...preview} /></div>
    <div className={styles.resultBar}>
      <span>Local illustration · {preview.scene} · {preview.mood}</span>
      <button onClick={save}>Save SVG</button>
    </div>
  </div>;
}

export default function DemoPage() {
  const [prompt, setPrompt] = useState("");
  const [previews, setPreviews] = useState<Preview[]>([]);
  const [stage, setStage] = useState("");
  const [question, setQuestion] = useState("");
  const busy = Boolean(stage);

  async function generate(text: string, mood?: Mood) {
    if (busy || !text.trim()) return;
    setQuestion("");
    setPrompt("");
    setStage("Reading the brief");
    try {
      await new Promise(resolve => setTimeout(resolve, 450));
      setStage("Drawing the local illustration");
      const preview = describe(text.trim(), previews.at(-1), mood);
      await new Promise(resolve => setTimeout(resolve, 650));
      setPreviews(current => [...current, preview]);
    } finally {
      setStage("");
    }
  }

  function submit() {
    const text = prompt.trim();
    if (!text || busy) return;
    if (text.length < 24 && !previews.length) {
      setQuestion(text);
      return;
    }
    void generate(text);
  }

  return <main className={styles.shell}>
    <header className={styles.header}>
      <Link href="/" className={styles.brand}><span>F</span> Frame</Link>
      <span className={styles.badge}>Interactive preview</span>
    </header>
    <div className={styles.layout}>
      <section className={styles.intro}>
        <div className={styles.eyebrow}>CREATIVE WORKSPACE</div>
        <h1>Turn a brief into a visual.</h1>
        <p>Explore the chat flow with a locally drawn illustration. This preview uses a small set of scene templates.</p>
        <div className={styles.notice}>Preview mode · no fal generation or credits used</div>
        <button className={styles.reset} disabled={busy} onClick={() => {
          setPreviews([]); setPrompt(""); setQuestion("");
        }}>New preview</button>
      </section>
      <section className={styles.workspace}>
        <div className={styles.thread} aria-live="polite">
          {!previews.length && <div className={styles.examples}>
            <strong>Try a brief</strong>
            {examples.map(example => <button key={example} onClick={() => {
              setPrompt(example); setQuestion("");
            }}>{example}</button>)}
          </div>}
          {previews.map(preview => <article className={styles.turn} key={preview.id}>
            <div className={styles.label}>YOU</div>
            <p className={styles.userText}>{preview.prompt}</p>
            <div className={styles.label}>✦ FRAME PREVIEW</div>
            <PreviewCard preview={preview} />
          </article>)}
          {stage && <p className={styles.status}>● {stage}…</p>}
          {question && <div className={styles.question}>
            <strong>Which lighting should this preview use?</strong>
            <div className={styles.choices}>
              {(["sunset", "night", "day"] as Mood[]).map(mood =>
                <button key={mood} onClick={() => void generate(question, mood)}>{mood}</button>)}
            </div>
          </div>}
        </div>
        <form className={styles.composer} onSubmit={event => { event.preventDefault(); submit(); }}>
          <textarea value={prompt} maxLength={4000} rows={3}
            onChange={event => { setPrompt(event.target.value); setQuestion(""); }}
            placeholder="Describe a scene or ask for a lighting change…" aria-label="Creative brief" />
          <div className={styles.composerBar}>
            <span>Illustration preview</span>
            <button disabled={busy || !prompt.trim()}>{busy ? "Drawing…" : "Create preview"}</button>
          </div>
        </form>
      </section>
    </div>
  </main>;
}

