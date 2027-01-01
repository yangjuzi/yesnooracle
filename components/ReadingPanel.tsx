"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Some mobile keyboards resize only the visual viewport.
export function useReadingInput() {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const field = input.current;
    if (!field) return;
    const viewport = window.visualViewport;
    let frame = 0;
    function fit() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!field || document.activeElement !== field || (viewport && viewport.scale !== 1)) return;
        const height = viewport?.height ?? window.innerHeight;
        if (window.innerWidth > 767 || height > 500) return;
        const top = field.getBoundingClientRect().top - (viewport?.offsetTop ?? 0);
        if (top < 84 || top + 130 > height) window.scrollBy({ top: top - 96, behavior: "instant" });
      });
    }
    const target = viewport ?? window;
    target.addEventListener("resize", fit);
    field.addEventListener("focus", fit);
    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("resize", fit);
      field.removeEventListener("focus", fit);
    };
  }, []);
  return input;
}

export function ReadingPanel({ ready, children }: { ready: boolean; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = panel.current;
    if (!ready || !element) return;
    // Keep the answer and retry control together below the fixed header.
    const available = (window.visualViewport?.height ?? window.innerHeight) - 100;
    element.scrollIntoView({ block: element.offsetHeight > available ? "start" : "nearest" });
  }, [ready]);

  return <div ref={panel} className="flow-root scroll-mb-4">{children}</div>;
}

export function ReadingQuestion({ text }: { text: string }) {
  const quote = <span dir="auto" className="block [overflow-wrap:anywhere]">“{text}”</span>;
  if (text.length <= 60 && !text.includes("\n")) return quote;
  return (
    <details>
      <summary className="cursor-pointer min-h-[44px] py-2 underline">View question</summary>
      {quote}
    </details>
  );
}
