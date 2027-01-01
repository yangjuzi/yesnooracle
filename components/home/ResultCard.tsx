import { useEffect, useLayoutEffect, useRef } from "react";

export default function ResultCard({ answer, question }: { answer: string; question: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  useEffect(() => {
    preview.current?.scrollIntoView({ block: "nearest" });
  }, []);

  useLayoutEffect(() => {
    const ctx = canvas.current!.getContext("2d");
    if (!ctx) return;
    const sky = ctx.createRadialGradient(540, 350, 20, 540, 350, 820);
    sky.addColorStop(0, "#55257a");
    sky.addColorStop(1, "#090413");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1080, 1080);
    ctx.strokeStyle = "#c4a1e777";
    ctx.strokeRect(40, 40, 1000, 1000);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f5dfff";
    ctx.font = "40px Georgia, serif";
    ctx.fillText("✦   YES NO ORACLE   ✦", 540, 139);
    const orb = ctx.createRadialGradient(500, 267, 4, 540, 305, 107);
    orb.addColorStop(0, "#fffaff");
    orb.addColorStop(0.52, "#c28afa");
    orb.addColorStop(1, "#7130ca");
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(540, 305, 107, 0, 2 * Math.PI);
    ctx.fill();
    const [verdict, detail] = answer.split(", ");
    ctx.fillStyle = verdict === "Yes" ? "#86efcb" : "#ffacc5";
    ctx.font = "bold 140px Georgia, serif";
    ctx.fillText(verdict.toUpperCase(), 540, 575);
    ctx.fillStyle = "#fff";
    ctx.font = "52px Georgia, serif";
    ctx.fillText(detail || "", 540, 660, 900);
    ctx.font = "38px sans-serif";
    ctx.fillStyle = "#e3cfef";
    const lines = [""];
    for (const char of question.replace(/\s+/g, " ")) {
      const i = lines.length - 1;
      if (ctx.measureText(lines[i] + char).width < 850) lines[i] += char;
      else if (i < 2) lines.push(char);
      else {
        lines[i] += "…";
        break;
      }
    }
    lines.forEach((line, i) => ctx.fillText(line, 540, 796 + (i - (lines.length - 1) / 2) * 54));
    ctx.font = "34px Georgia, serif";
    ctx.fillText("yesnooracle.dev", 540, 977);
  }, [answer, question]);

  function download() {
    const link = document.createElement("a");
    link.href = canvas.current!.toDataURL("image/png");
    link.download = "yes-no-oracle.png";
    link.click();
  }

  return (
    <div ref={preview} className="mt-4 scroll-mb-4">
      <canvas ref={canvas} width={1080} height={1080} className="mx-auto block w-full max-w-xs rounded-xl result-canvas" role="img" aria-label={question ? question + " — " + answer : answer} />
      <button className="mt-3 rounded-lg bg-purple-700 px-4 py-3" onClick={download}>Download PNG</button>
    </div>
  );
}
