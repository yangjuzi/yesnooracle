"use client";

import { useEffect, useRef, type ReactNode } from "react";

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
