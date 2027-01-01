"use client";

import { ReadingPanel, ReadingQuestion, useReadingInput } from "../ReadingPanel";

import { useState, useRef, useEffect } from "react";
import "./crystal-ball.css";

const visions = [
  "The path ahead is illuminated by your inner strength. Trust in your abilities and move forward with confidence.",
  "A new opportunity approaches like the dawn. Be ready to embrace change when it arrives.",
  "The answer you seek lies within your heart. Listen to your intuition and it will guide you true.",
  "Patience is your greatest ally now. What you desire will manifest in divine timing.",
  "Your kindness will return to you threefold. Continue to spread light wherever you go.",
  "A door that seemed closed will soon open. Persistence is the key you need.",
  "The universe conspires in your favor. Align your actions with your highest purpose.",
  "Wisdom comes through experience. Embrace both joy and challenge as teachers.",
  "Your creativity holds the solution. Think outside the boundaries of convention.",
  "A meaningful connection awaits. Be open to new relationships and collaborations.",
  "The seeds you plant today will bloom magnificently. Have faith in your efforts.",
  "Balance is needed in your life. Seek harmony between work, rest, and play.",
  "Your intuition is particularly strong now. Trust the subtle messages you receive.",
  "Courage is not the absence of fear, but action despite it. Be brave.",
  "The stars align for positive change. Embrace transformation with an open heart.",
  "Your generosity creates ripples of goodness. Continue to give freely.",
  "A lesson from the past will prove valuable. Reflect on your experiences.",
  "The energy you put out returns to you. Choose positivity and watch it multiply.",
  "Your dreams are closer than they appear. Take one more step forward.",
  "Communication is key to resolving current challenges. Speak your truth kindly.",
  "A period of growth and expansion begins. Prepare for new horizons.",
  "Your perseverance will be rewarded. Don't give up just before the breakthrough.",
  "The crystal reveals a time of healing and renewal. Allow yourself to recover.",
  "Adventure calls to your spirit. Say yes to new experiences and discoveries.",
  "Your leadership qualities are needed. Step forward and guide others.",
  "The answers you seek are already within you. Quiet your mind and listen.",
  "A cycle completes and a new one begins. Celebrate your progress.",
  "Your compassion is a gift to the world. Share it freely and abundantly.",
  "The path may seem unclear, but each step reveals the next. Keep walking.",
  "Your unique talents are about to be recognized. Shine your light brightly.",
];

export default function CrystalBallTool() {
  const [question, setQuestion] = useState("");
  const [consulting, setConsulting] = useState(false);
  const [vision, setVision] = useState<{
    question: string;
    text: string;
  } | null>(null);

  const input = useReadingInput();

  const timer = useRef<number | null>(null);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  function edit(value: string) {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    setConsulting(false);
    setInvalid(false);
    setVision(null);
    setQuestion(value.slice(0, 240).replace(/[\uD800-\uDBFF]$/, ""));
  }

  function revealVision() {
    if (timer.current !== null) return;
    const q = question.trim();
    if (!q) {
      setInvalid(true);
      input.current?.focus();
      return;
    }
    setVision(null);
    if (window.matchMedia("(max-width: 767px)").matches) input.current?.blur();
    setConsulting(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setVision({ question: q, text: visions[Math.floor(Math.random() * visions.length)] });
      setConsulting(false);
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1200);
  }

  function resetCrystalBall() {
    edit(consulting ? question : "");
    input.current?.focus();
  }

  return (
    <div className="crystal-tool bg-white/5 rounded-xl p-4 sm:p-8 shadow-2xl mb-8">
      <form className="text-center" onSubmit={e => { e.preventDefault(); revealVision(); }}>
        <label htmlFor="crystal-question" className="block text-lg font-semibold mb-3 text-indigo-300">
          Ask the Crystal Ball
        </label>
        <input ref={input} id="crystal-question" value={question} maxLength={240}
          aria-invalid={invalid} aria-describedby={invalid ? "crystal-error" : undefined}
          onChange={e => edit(e.target.value)} enterKeyHint="go"
          placeholder="What do you seek to know?"
          className="block w-full max-w-md mx-auto px-4 py-3 rounded-xl bg-black/40 border border-indigo-400" />
        {invalid && <p role="alert" id="crystal-error" className="text-rose-300 mt-2">Please enter a question first.</p>}
        <div className="vision-orb relative mx-auto mt-6 w-fit">
          <div
            className={`mystical-smoke${consulting ? " active" : ""}`}
            aria-hidden="true"
          />
          <button type="submit" disabled={consulting}
            className="crystal-ball mx-auto glow"
            aria-label="Tap the crystal ball to receive your vision" />
          <div className="crystal-base" />
          <span className="md:hidden text-sm text-indigo-200">Tap the crystal ball</span>
        </div>
        <button type="submit" disabled={consulting}
          className="mt-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-3 font-semibold disabled:opacity-60">
          {consulting ? "Consulting..." : "Reveal My Vision"}
        </button>
      </form>
      <ReadingPanel ready={Boolean(vision)}>
        <div role="status" aria-atomic="true">
          {consulting && <p className="text-center mt-4">The mists are gathering... your vision is forming...</p>}
          {vision && (
            <div className="fade-in">
              <div className="vision-text">
                <div className="text-center">
                  <div className="text-lg font-semibold mb-4 text-indigo-300">
                    The Crystal Ball Reveals...
                  </div>
                  <div className="text-base mb-4 text-gray-300">
                    <ReadingQuestion text={vision.question} />
                  </div>
                  <div className="text-lg leading-relaxed font-medium">
                    {vision.text}
                  </div>
                  <div className="text-sm text-gray-400 mt-6">
                    ✨ The visions are ever-changing ✨
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        {(consulting || vision) && (
          <div className="text-center mt-3">
            <button onClick={resetCrystalBall} className="px-5 py-3 rounded-xl border border-indigo-400">
              {consulting ? "Cancel" : "Seek Another Vision"}
            </button>
          </div>
        )}
      </ReadingPanel>

      <p className="text-center text-xs text-gray-500 mt-6">
        For reflection and entertainment only. Results are randomly generated in
        your browser — not a prediction or professional advice.
      </p>
    </div>
  );
}
