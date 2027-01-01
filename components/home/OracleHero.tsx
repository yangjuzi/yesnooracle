"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import TopQuestions from "./TopQuestions";
import ResultCard from "./ResultCard";
import "./home.css";

const yesAnswers = [
  "Yes",
  "Yes, Absolutely",
  "Yes, Definitely",
  "Yes, Of course",
  "Yes, Without a doubt",
  "Yes, follow your heart",
  "Yes, The stars align in your favor",
  "Yes, the time is right",
];

const noAnswers = [
  "No",
  "No, Not now",
  "No, The path is unclear",
  "No, Wait for a better time",
  "No, reconsider",
  "No, The universe suggests otherwise",
  "No, seek another way",
  "No, Not the right moment",
];

const dailyQuestions = [
  "Should I take more risks in my life?",
  "Is it time to let go of something that no longer serves me?",
  "Should I trust my intuition more?",
  "Is today a good day to start something new?",
  "Should I reach out to someone I've been thinking about?",
  "Is it time to make a change in my routine?",
  "Should I be more patient with myself?",
  "Is there something I need to forgive?",
  "Should I focus more on my personal growth?",
  "Is it time to step out of my comfort zone?",
  "Should I listen to my heart over my head today?",
  "Is there an opportunity I should consider?",
  "Should I be more grateful for what I have?",
  "Is it time to set new goals?",
  "Should I trust the process more?",
  "Does he love me?",
  "Will I get the job?",
  "Is this the right time to invest?",
  "Should I move to a new city?",
  "Am I on the right path?",
  "Will I find love soon?",
  "Is now a good time to travel?",
  "Should I start a new hobby?",
  "Will I be successful?",
  "Is my friend trustworthy?",
  "Should I take that risk?",
  "Will I pass my exams?",
  "Is this a good relationship?",
  "Should I buy that item?",
  "Will I achieve my goals?",
  "Is it time to change jobs?",
  "Should I reach out to them?",
  "Will I get a promotion?",
  "Is my health improving?",
  "Should I marry him?",
];

function track(event: string) {
  (window as Window & { gtag?: (type: string, name: string) => void }).gtag?.("event", event);
}

type HistoryItem = { question: string; answer: string; timestamp: string };

function hashQuestion(question: string) {
  let hash = 0;
  for (let i = 0; i < question.length; i++) {
    const char = question.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

export default function OracleHero() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<HistoryItem | null>(null);
  const answer = result?.answer;
  const answerPanel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (result && window.matchMedia("(max-width: 767px)").matches) {
      answerPanel.current?.scrollIntoView({ block: "nearest" });
    }
  }, [result]);
  const [invalid, setInvalid] = useState(false);
  const [cached, setCached] = useState(false);
  const timer = useRef<number | null>(null);
  const [consulting, setConsulting] = useState(false);
  const [dailyQuestion, setDailyQuestion] = useState(
    "Today's recommended question will appear here..."
  );
  const [remember, setRemember] = useState(true);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [notice, setNotice] = useState<{
    message: string;
    manual?: "link" | "result";
    temporary?: boolean;
  } | null>(null);
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!notice) return;
    feedback.current?.scrollIntoView({ block: "nearest" });
    if (!notice.temporary) return;
    const timeout = window.setTimeout(() => setNotice(null), 3000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const [more, setMore] = useState(false);
  const [preview, setPreview] = useState(false);
  const [includeQuestion, setIncludeQuestion] = useState(false);
  const revision = useRef(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);

  const cancel = useCallback(() => {
    revision.current++;
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }, []);
  useEffect(() => cancel, [cancel]);

  const edit = useCallback((value: string, focus = false) => {
    cancel();
    setConsulting(false);
    setQuestion(value);
    setInvalid(false);
    setResult(null);
    setNotice(null);
    setIncludeQuestion(false);
    setMore(false);
    setPreview(false);
    if (focus) {
      inputRef.current?.focus({ preventScroll: true });
      inputRef.current?.scrollIntoView({ block: "center" });
    }
  }, [cancel]);

  // Listen for question clicks from the Top Questions section
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) edit(detail, true);
    };
    window.addEventListener("use-question", handler);
    return () => window.removeEventListener("use-question", handler);
  }, [edit]);

  // A phone keyboard can shrink the visual viewport without resizing the page.
  const fitQuestion = useCallback(() => {
    const field = inputRef.current;
    const submit = submitRef.current;
    if (!field || !submit) return;
    const viewport = window.visualViewport;
    if (document.activeElement !== field || !window.matchMedia("(max-width: 767px)").matches ||
        (viewport && viewport.scale !== 1)) {
      field.style.removeProperty("max-height");
      return;
    }
    const height = viewport?.height ?? window.innerHeight;
    const top = viewport?.offsetTop ?? 0;
    const safeTop = top + 84;
    const available = height - 84 - submit.offsetHeight - 32;
    field.style.maxHeight = Math.max(54, available) + "px";
    const fieldTop = field.getBoundingClientRect().top;
    const bottom = submit.hidden ? field.getBoundingClientRect().bottom : submit.getBoundingClientRect().bottom;
    const delta = Math.min(fieldTop - safeTop, Math.max(0, bottom - top - height + 8));
    if (Math.abs(delta) >= 1) window.scrollBy({top: delta, behavior: "instant"});
  }, []);

  useEffect(() => {
    const viewport = window.visualViewport ?? window;
    viewport.addEventListener("resize", fitQuestion);
    return () => viewport.removeEventListener("resize", fitQuestion);
  }, [fitQuestion]);

  // Auto-grow textarea: 2 rows idle, up to ~6 rows, then internal scroll
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    // +2 compensates for the textarea's 1px top/bottom borders (box-sizing:
    // border-box), otherwise scrollHeight > clientHeight shows a scrollbar
    el.style.height = Math.min(el.scrollHeight + 2, 168) + "px";
    fitQuestion();
  }, [question, result, fitQuestion]);

  // Load daily question + history on mount
  useEffect(() => {
    const today = new Date().toDateString();
    const daily = dailyQuestions[Math.floor(Math.random() * dailyQuestions.length)];
    try {
      const saved = localStorage.getItem("daily_question");
      if (saved && localStorage.getItem("daily_question_date") === today) {
        setDailyQuestion(saved);
      } else {
        setDailyQuestion(daily);
        localStorage.setItem("daily_question", daily);
        localStorage.setItem("daily_question_date", today);
      }
    } catch {
      setDailyQuestion(daily);
    }
    try {
      setRemember(localStorage.getItem("rememberQuestions") !== "off");
      const items = JSON.parse(localStorage.getItem("oracle_history") || "[]");
      if (Array.isArray(items)) setHistory(items.filter(item =>
        typeof item?.question === "string" && typeof item.answer === "string" &&
        typeof item.timestamp === "string"
      ).slice(0, 10));
    } catch { /* Keep session history in memory. */ }
  }, []);

  const askOracle = () => {
    if (timer.current !== null) return;
    const q = question.trim();
    if (!q) {
      setInvalid(true);
      inputRef.current?.focus();
      return;
    }
    edit(question);

    // Cached answer (1 hour) keeps the original behavior: same question
    // always returns the same answer within the expiry window.
    const cacheKey = `oracle_user_${hashQuestion(q.toLowerCase().trim())}`;
    let finalAnswer: string | null = null;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const data = JSON.parse(cached);
        if (typeof data.answer === "string" && Date.now() - data.timestamp < 60 * 60 * 1000) {
          finalAnswer = data.answer;
        } else {
          localStorage.removeItem(cacheKey);
        }
      }
    } catch {
      /* ignore */
    }

    const fromCache = Boolean(finalAnswer);
    setCached(fromCache);
    if (!finalAnswer) {
      const answers = Math.random() > 0.5 ? yesAnswers : noAnswers;
      finalAnswer = answers[Math.floor(Math.random() * answers.length)];
    }
    const response = finalAnswer;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const current = revision.current;
    setConsulting(true);
    if (window.matchMedia("(max-width: 767px)").matches) inputRef.current?.blur();
    track("question_submit");
    timer.current = window.setTimeout(async () => {
      timer.current = null;
      const item = { question: q, answer: response, timestamp: new Date().toLocaleString() };
      const next = [item, ...history].slice(0, 10);
      setResult(item);
      track("answer_shown");
      setConsulting(false);
      setHistory(next);
      try {
        if (!fromCache) localStorage.setItem(cacheKey,
          JSON.stringify({ answer: response, timestamp: Date.now() }));
        if (localStorage.getItem("rememberQuestions") !== "off") localStorage.setItem("oracle_history", JSON.stringify(next));
      } catch { /* Storage is optional. */ }

      if (!reduce && response.startsWith("Yes")) {
        const confetti = await import("canvas-confetti").catch(() => null);
        if (current === revision.current) confetti?.default({
          particleCount: 50, spread: 60, origin: { y: 0.8 }
        });
      }
    }, reduce ? 0 : 1500);
  };

  const url = "https://yesnooracle.dev/";
  const text = includeQuestion && result
    ? `I asked the Oracle: "${result.question}" and got "${answer}".`
    : `My Oracle answer: ${answer}`;
  const shareToTwitter = () => {
    track("share_click");
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      "_blank", "noopener,noreferrer"
    );
  };

  const shareToFacebook = () => {
    track("share_click");
    const url = "https://yesnooracle.dev/";
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      "_blank"
    );
  };

  const copyToClipboard = async (linkOnly: boolean) => {
    const current = revision.current;
    try {
      await navigator.clipboard.writeText(linkOnly ? url : text + " " + url);
      track(linkOnly ? "copy_link" : "copy_result");
      if (current === revision.current) setNotice({ message: linkOnly ? "Link copied!" : "Result copied!", temporary: true });
    } catch {
      if (current === revision.current) setNotice({
        message: "Automatic copy unavailable. Select the text below and choose Copy.",
        manual: linkOnly ? "link" : "result",
      });
    }
  };

  const shareResult = async () => {
    track("share_click");
    const current = revision.current;
    setNotice(null);
    try {
      await navigator.share({ title: "Yes No Oracle", text, url });
    } catch (error) {
      if (current === revision.current && (error as Error).name !== "AbortError")
        setNotice({ message: "Sharing unavailable. Try Copy Result instead." });
    }
  };

  const clearHistory = () => {
    if (confirm("Are you sure you want to clear your question history?")) {
      try { localStorage.removeItem("oracle_history"); }
      catch { alert("History could only be cleared for this session."); }
      setHistory([]);
    }
  };

  return (
    <section
      className="oracle-hero pt-[60px] min-h-screen flex items-center justify-center bg-gradient-to-b from-black via-purple-900/20 to-black"

    >
      <div className="container mx-auto px-4 sm:px-6 py-2 text-center">
        <h1 className="text-4xl md:text-5xl font-cinzel mb-2 bg-gradient-to-r from-purple-400 via-pink-300 to-purple-400 text-transparent bg-clip-text">
          Oracle Guide You: Yes or No?
        </h1>
        <p className="text-base md:text-lg mb-24 text-gray-300 max-w-3xl mx-auto">
          Get instant answers to your most pressing questions. Our mystical
          oracle provides instant yes or no answers to help you explore your
          decisions.
        </p>

        <div className="relative max-w-2xl mx-auto">
          {/* Option C: orb pressed on the card's top edge (tarot-app look);
              -translate-y 61% keeps the orb clear of the subtitle above even
              while the gentle float-soft bob plays */}
          <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-[61%] z-20 pointer-events-none">
            <div
              aria-hidden="true"
              className={`crystal-ball crystal-ball--overlap${
                consulting ? " consulting" : ""
              }`}
            >
              <div className="crystal-ball-inner">
                <div className="mystical-particles">
                  {[...Array(9)].map((_, i) => (
                    <div key={i} className="particle" />
                  ))}
                </div>
              </div>
              <div className="crystal-ball-base" />
            </div>
          </div>

        <div className="glow-card relative z-10 w-full bg-white/5 rounded-lg p-4 pt-14">
          <textarea
            ref={inputRef}
            onFocus={() => requestAnimationFrame(fitQuestion)}
            enterKeyHint="go"
            value={question}
            onChange={(e) => edit(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault();
                askOracle();
              }
            }}
            className="w-full bg-black/50 border border-purple-500/30 rounded-lg p-3 mb-3 focus:outline-none focus:border-purple-400 focus:shadow-[0_0_20px_rgba(168,85,247,0.3)] transition resize-none overflow-y-auto"
            aria-invalid={invalid}
            aria-describedby={invalid ? "question-error" : undefined}
            rows={2}
            placeholder="Ask your yes or no question here..."
            aria-label="Enter your question"
          />
          {invalid && <p id="question-error" role="alert" className="mb-3 text-pink-300">Please enter a question first.</p>}
          <button
            ref={submitRef}
            onClick={askOracle}
            disabled={consulting}
            hidden={Boolean(answer)}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-lg text-lg hover:from-purple-700 hover:to-pink-700 transition shadow-lg hover:shadow-purple-500/20 disabled:opacity-60"
            aria-live="polite"
          >
            {consulting ? "Consulting the Oracle..." : "Get Oracle Answer"}
          </button>
          <div
            className={`mt-6 text-2xl font-cinzel ${
              answer ? (answer.startsWith("Yes") ? "text-green-400" : "text-red-400") : "hidden"
            }`}
            ref={answerPanel}
            style={{ scrollMarginBottom: 92 }}
            role="region"
            aria-live="polite"
          >
            {answer}
          </div>

          {answer && (
            <div className="mt-6">
              <div className="text-center mb-4">
                {cached && <p className="text-sm text-purple-200 mb-2">Same question, same answer for one hour.</p>}
                <button className="rounded-lg bg-purple-700 hover:bg-purple-600 px-5 py-3 mb-3" onClick={() => { track("ask_again"); edit("", true); }}>
                  Ask Another Question
                </button>
                <label className="flex items-center justify-center gap-2 min-h-[44px] text-sm text-gray-300 mb-3 cursor-pointer">
                  <input className="w-5 h-5 shrink-0" type="checkbox" checked={includeQuestion} onChange={e => {
                    setIncludeQuestion(e.target.checked);
                    setNotice(null);
                  }} /> Include my question when copying, sharing or saving
                </label>
                <div className="result-actions flex flex-wrap justify-center gap-2">
                  <button className="rounded-lg bg-gray-700 px-4 py-2 text-sm" onClick={() => copyToClipboard(false)}>Copy Result</button>
                  {typeof navigator.share === "function" && (
                    <button className="rounded-lg bg-purple-700 px-4 py-2 text-sm" onClick={shareResult}>Share Result</button>
                  )}
                  <button className="md:hidden rounded-lg bg-gray-700 px-4 py-2 text-sm" aria-expanded={more}
                    aria-controls="extra-actions" onClick={() => { setMore(!more); setPreview(false); }}>
                    {more ? "Less" : "More"}
                  </button>
                  <div id="extra-actions" className={`${more ? "flex" : "hidden"} md:flex flex-wrap justify-center gap-2`}>
                  <button
                    onClick={shareToTwitter}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                    </svg>
                    Twitter
                  </button>
                  <button
                    onClick={shareToFacebook}
                    className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm transition flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                    Facebook
                  </button>
                  <button className="rounded-lg bg-gray-700 px-4 py-2 text-sm" onClick={() => copyToClipboard(true)}>Copy Link</button>
                  <button className="rounded-lg bg-purple-700 px-4 py-2 text-sm" aria-expanded={preview} onClick={() => { setNotice(null); setPreview(!preview); }}>
                    {preview ? "Hide Preview" : "Create Image"}
                  </button>
                  </div>
                </div>
                <div ref={feedback} className="scroll-mb-4">
                  <p role="status" className="text-sm text-purple-200 mt-2">{notice?.message}</p>
                  {notice?.manual && (
                    <textarea
                      readOnly
                      aria-label={notice.manual === "link" ? "Link to copy" : "Result to copy"}
                      rows={notice.manual === "link" ? 2 : 4}
                      value={notice.manual === "link" ? url : text + " " + url}
                      onFocus={e => e.currentTarget.select()}
                      onClick={e => e.currentTarget.select()}
                      className="mt-2 w-full rounded-lg bg-black/50 p-3 text-white"
                    />
                  )}
                </div>
                {preview && result && <ResultCard answer={result.answer} question={includeQuestion ? result.question : ""} />}
                <div className="related-tools mt-3 flex flex-wrap justify-center gap-2 text-sm text-purple-300">
                  <a onClick={() => track("related_tool_click")} href="/coin-flip.html">Coin Flip</a>
                  <a onClick={() => track("related_tool_click")} href="/crystal-ball">Crystal Ball</a>
                  <a onClick={() => track("related_tool_click")} href="/pendulum">Pendulum</a>
                  <a onClick={() => track("related_tool_click")} href="/8-ball.html">8-Ball</a>
                </div>
              </div>
            </div>
          )}

          <p className="mt-4 text-xs text-gray-500">
            For reflection and entertainment only. Results are randomly
            generated in your browser — not a prediction or professional
            advice.
          </p>
        </div>
        </div>

        <TopQuestions />

        <div className="max-w-4xl mx-auto mt-8 grid md:grid-cols-2 gap-4 items-start">
          <div className="bg-white/5 rounded-lg p-5">
          <h3 className="text-lg font-cinzel font-semibold mb-3 text-center bg-gradient-to-r from-purple-400 via-pink-300 to-purple-400 text-transparent bg-clip-text">
            Daily Inspiration
          </h3>
          <div className="text-center">
            <p className="text-gray-300 mb-4">{dailyQuestion}</p>
            <button
              onClick={() => edit(dailyQuestion, true)}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-lg text-sm hover:from-purple-600 hover:to-pink-600 transition"
            >
              Use This Question
            </button>
          </div>
        </div>

          <div className="bg-white/5 rounded-lg p-5">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-cinzel font-semibold bg-gradient-to-r from-purple-400 via-pink-300 to-purple-400 text-transparent bg-clip-text">
              Recent Questions
            </h3>
            <button
              onClick={clearHistory}
              className="text-gray-400 hover:text-red-400 text-sm transition"
            >
              Clear History
            </button>
          </div>
          <label className="block mb-3 text-sm text-gray-300">
            <input type="checkbox" checked={remember} onChange={e => {
              const enabled = e.target.checked;
              try {
                localStorage.setItem("rememberQuestions", enabled ? "on" : "off");
                if (!enabled) localStorage.removeItem("oracle_history");
                setRemember(enabled);
              } catch { alert("Could not update browser storage."); }
            }} /> Remember questions on this device (off clears saved history, keeping this session)
          </label>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {history.length === 0 ? (
              <p className="text-gray-400 text-center text-sm">
                No questions asked yet. Ask your first question above!
              </p>
            ) : (
              history.map((item, i) => (
                <button
                  key={i}
                  onClick={() => {
                    edit(item.question, true);
                  }}
                  className="w-full text-left bg-white/5 rounded-lg p-3 cursor-pointer hover:bg-white/10 transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                      <p className="text-white text-sm font-medium">
                        {item.question}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span
                          className={`text-xs ${
                            item.answer === "Yes" || item.answer.startsWith("Yes")
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {item.answer}
                        </span>
                        <span className="text-xs text-gray-500">
                          {item.timestamp}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
