"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Button.module.css";

type Answer = "Yes" | "No";
type Stats = { yes: number; total: number; recent: Answer[] };
const empty: Stats = { yes: 0, total: 0, recent: [] };
const questionLimit = 240;
const key = "yes-no-button:session";

export default function YesNoButtonTool() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [stats, setStats] = useState(empty);
  const [notice, setNotice] = useState("");
  const [canVibrate, setCanVibrate] = useState(false);
  const [haptic, setHaptic] = useState(false);
  const revision = useRef(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCanVibrate(typeof navigator.vibrate === "function");
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || "null");
      if (saved && Number.isSafeInteger(saved.total) && Number.isSafeInteger(saved.yes)
        && saved.yes >= 0 && saved.yes <= saved.total && Array.isArray(saved.recent)
        && saved.recent.length === Math.min(8, saved.total)
        && saved.recent.every((a: unknown) => a === "Yes" || a === "No")) setStats(saved);
    } catch { /* Storage is optional. */ }
    return () => { revision.current++; };
  }, []);

  function updateStats(next: Stats) {
    setStats(next);
    try {
      if (next.total) sessionStorage.setItem(key, JSON.stringify(next));
      else sessionStorage.removeItem(key);
    } catch { /* Keep counting in memory. */ }
  }

  function edit(value: string) {
    revision.current++;
    setQuestion(value);
    setAnswer(null);
    setNotice("");
  }

  function press() {
    const id = ++revision.current;
    const next = Math.random() < 0.5 ? "Yes" : "No";
    setAnswer(next);
    setNotice("");
    updateStats({
      total: stats.total + 1,
      yes: stats.yes + Number(next === "Yes"),
      recent: [next, ...stats.recent.slice(0, 7)],
    });
    if (haptic) navigator.vibrate(20);
    if (next === "Yes" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      import("canvas-confetti").then(({ default: burst }) => {
        if (revision.current === id) burst({
          particleCount: 28, spread: 65, ticks: 70, disableForReducedMotion: true,
          colors: ["#72ffd6", "#ffe08b"], origin: { y: 0.6 },
        });
      }).catch(() => { /* The answer works without the effect. */ });
    }
  }

  async function share() {
    const id = revision.current;
    const url = "https://yesnooracle.dev/yes-no-button";
    const text = "My Yes No Button result: " + answer;
    setNotice("");
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(text + " " + url);
        if (id === revision.current) setNotice("Result copied.");
      }
    } catch (error) {
      if (id === revision.current && (error as Error).name !== "AbortError")
        setNotice(text + " " + url);
    }
  }

  const percent = Math.round(100 * stats.yes / (stats.total || 1));
  return (
    <div className={styles.panel} data-answer={answer}>
      <form onSubmit={e => { e.preventDefault(); press(); }}
        onKeyDown={e => {
          if (e.key === "Enter" && e.repeat) e.preventDefault();
        }}>
        <input ref={input} value={question} maxLength={questionLimit} enterKeyHint="go"
          onChange={e => edit(e.target.value.slice(0, questionLimit).replace(/[\uD800-\uDBFF]$/, ""))}
          aria-label="Your question (optional)" placeholder="Enter your question (optional)"
          className="w-full max-w-md rounded-xl border border-purple-300/30 bg-black/40 px-4 py-3 text-white placeholder:text-gray-400" />
        <button type="submit" className={styles.press}>Press Me</button>
      </form>
      <div role="status" aria-atomic="true">
        {answer ? (
          <div key={stats.total}>
            <strong className={styles.answer}>{answer.toUpperCase()}!</strong>
            <span className="sr-only">Press {stats.total}</span>
            {question.trim() && <p className={styles.question}>{question.trim()}</p>}
          </div>
        ) : <p className="text-purple-200">Click the button to get your answer!</p>}
      </div>
      {answer && (
        <>
          <p className="text-sm text-gray-400 mt-2">Press again for a fresh result</p>
          <button className={styles.action} onClick={() => { edit(""); input.current?.focus(); }}>New question</button>
          <button className={styles.action} onClick={share}>{typeof navigator.share === "function" ? "Share result" : "Copy result"}</button>
          <p role="status" className="text-sm text-purple-200">{notice}</p>
        </>
      )}
      {canVibrate && <label className="block text-sm mt-3 text-gray-300">
        <input type="checkbox" checked={haptic} onChange={e => setHaptic(e.target.checked)} /> Vibrate on press
      </label>}
      {stats.total > 0 && (
        <section className={styles.stats} aria-label="Session statistics">
          <div className="flex justify-between items-center">
            <strong>This session · {stats.total}</strong>
            <button className={styles.action} onClick={() => { updateStats(empty); edit(question); }}>Reset stats</button>
          </div>
          <div className="flex justify-between">
            <span className="text-emerald-300">Yes {stats.yes} · {percent}%</span>
            <span className="text-rose-300">No {stats.total - stats.yes} · {100 - percent}%</span>
          </div>
          <div className="my-3 rounded-full overflow-hidden bg-rose-300">
            <div className="h-1.5 bg-emerald-300" style={{ width: stats.yes / stats.total * 100 + "%" }} />
          </div>
          <p className="text-left text-gray-400">Recent results · newest first</p>
          <ol className="flex flex-wrap gap-2 mt-2">
            {stats.recent.map((a, i) => <li key={stats.total - i} data-value={a}>{a}</li>)}
          </ol>
        </section>
      )}
    </div>
  );
}
