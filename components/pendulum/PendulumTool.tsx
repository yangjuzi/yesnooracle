"use client";

import { ReadingPanel, ReadingQuestion, useReadingInput } from "../ReadingPanel";

import { useEffect, useRef, useState } from "react";
import "./pendulum.css";

const interpretations = {
  yes: [
    "The pendulum swings with confidence toward YES. The universe supports your path forward.",
    "A clear YES emerges from the cosmic energies. Trust in this positive guidance.",
    "The pendulum's movement is decisive - YES is your answer. Move forward with faith.",
    "Strong positive energy flows through the pendulum, indicating YES to your question.",
    "The sacred pendulum confirms YES. Your intuition aligns with universal wisdom.",
  ],
  no: [
    "The pendulum gently guides you toward NO. Sometimes protection comes through pause.",
    "A clear NO resonates from the pendulum's wisdom. Consider alternative paths.",
    "The pendulum's energy suggests NO for now. Timing may need adjustment.",
    "The universe speaks through the pendulum with a gentle NO. Trust this guidance.",
    "The pendulum's movement indicates NO. Perhaps deeper reflection is needed.",
  ],
};

type Reading = {
  answer: "yes" | "no";
  question: string;
  interpretation: string;
};

export default function PendulumTool() {
  const [question, setQuestion] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [reading, setReading] = useState<Reading | null>(null);
  const [consulting, setConsulting] = useState(false);
  const input = useReadingInput();
  const board = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);
  const result = consulting ? null : reading;

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  function edit(value: string) {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    setConsulting(false);
    setReading(null);
    setInvalid(false);
    setQuestion(value.slice(0, 240).replace(/[\uD800-\uDBFF]$/, ""));
  }

  function consult() {
    if (timer.current !== null) return;
    const text = question.trim();
    if (!text) {
      setInvalid(true);
      input.current?.focus();
      return;
    }
    const answer = Math.random() < 0.5 ? "yes" : "no";
    const pool = interpretations[answer];
    setReading({ answer, question: text, interpretation: pool[Math.floor(Math.random() * pool.length)] });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      setConsulting(true);
      timer.current = window.setTimeout(() => {
        timer.current = null;
        setConsulting(false);
      }, 2200);
    }
    if (window.matchMedia("(max-width: 767px)").matches) input.current?.blur();
    board.current?.scrollIntoView({ block: "center", behavior: reduced ? "instant" : "smooth" });
  }

  return (
    <div className="pendulum-panel">
      <form onSubmit={event => { event.preventDefault(); consult(); }}
        onKeyDown={event => {
          if (event.key === "Enter" && event.repeat) event.preventDefault();
        }}>
        <label htmlFor="pendulum-question" className="block text-lg font-semibold mb-3 text-violet-300">
          Ask Your Question
        </label>
        <input id="pendulum-question" ref={input} value={question}
          onChange={event => edit(event.target.value)}
          aria-invalid={invalid} aria-describedby={invalid ? "pendulum-error" : undefined}
          maxLength={240} enterKeyHint="go" placeholder="Ask a yes or no question..."
          className="w-full max-w-md px-4 py-3 rounded-xl bg-black/40 border border-violet-400/60 mx-auto block" />
        {invalid && <p role="alert" id="pendulum-error" className="mt-2 text-rose-300">Please enter a question first.</p>}
        <button id="consult-pendulum" disabled={consulting}
          className="mt-4 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-3 font-semibold hover:brightness-110 disabled:opacity-70">
          {consulting ? "Consulting..." : "Consult the Pendulum"}
        </button>
      </form>

      <div ref={board} className="pendulum-board" aria-hidden="true" data-answer={result?.answer}>
        <svg viewBox="0 0 320 210" width="100%">
          <defs>
            <linearGradient id="pendulum-gold">
              <stop stopColor="#b78446" /><stop offset=".45" stopColor="#fff4bf" /><stop offset="1" stopColor="#c89249" />
            </linearGradient>
          </defs>
          <g fill="none" stroke="#c4b5fd" opacity=".35">
            <path d="M34 130 A180 180 0 0 0 286 130" strokeDasharray="2 6" />
            <path d="M50 122 A160 160 0 0 0 270 122" />
            <path d="M160 163v21 M75 143l-9 14 M245 143l9 14" />
          </g>
          <path d="M60 16H260" stroke="url(#pendulum-gold)" strokeWidth="3" strokeLinecap="round" />
          <g className={consulting ? "pendulum-arm moving" : "pendulum-arm"} data-target={reading?.answer}>
            <path d="M160 16V145" stroke="#eac58b" strokeWidth="2" />
            <path d="M160 137l17 22-17 34-17-34Z" fill="url(#pendulum-gold)" />
            <path d="M160 137l-6 22 6 34 6-34Z" fill="#fff8cf" />
            <path d="M143 159h34l-17 34Z" fill="#a66432" opacity=".3" />
          </g>
          <circle cx="160" cy="16" r="8" fill="url(#pendulum-gold)" />
        </svg>
        <div className="flex"><span>YES</span><span>NO</span></div>
      </div>
      <ReadingPanel ready={Boolean(result)}>
        <div role="status" aria-atomic="true">
          {consulting && <span className="sr-only">Consulting the pendulum...</span>}
          {result && (
            <div className="mt-5">
              <p className="text-sm text-violet-300">The Pendulum Has Spoken</p>
              <strong className={result.answer === "yes" ? "text-4xl text-emerald-300" : "text-4xl text-rose-300"}>
                {result.answer.toUpperCase()}
              </strong>
              <div className="my-2 text-gray-300"><ReadingQuestion text={result.question} /></div>
              <p>{result.interpretation}</p>
            </div>
          )}
        </div>
        {(consulting || result) && (
          <button className="mt-3 px-5 py-3 rounded-xl border border-violet-400/60 hover:bg-violet-500/20"
            onClick={() => { edit(consulting ? question : ""); input.current?.focus(); }}>
            {consulting ? "Cancel" : "Ask Another Question"}
          </button>
        )}
      </ReadingPanel>
      <p className="text-xs text-gray-400 mt-4">
        For reflection and entertainment only. Results are randomly generated in your browser — not a prediction or professional advice.
      </p>

      <div className="pendulum-instructions">
        <h3 className="text-lg font-semibold mb-3 text-violet-300">
          How to Use the Pendulum
        </h3>
        <div className="meditation-text">
          &quot;Clear your mind, focus on your question, and watch as the pendulum
          reveals the universe&apos;s answer&quot;
        </div>
        <div className="text-sm text-gray-400 space-y-2">
          <p>1. Enter your question in the field above</p>
          <p>2. Take a deep breath and center yourself</p>
          <p>3. Click &quot;Consult the Pendulum&quot; with focused intention</p>
          <p>4. Watch as the pendulum swings to reveal your answer</p>
        </div>
      </div>

    </div>
  );
}
