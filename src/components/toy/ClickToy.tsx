"use client";

import { useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";

const COLORS = ["#ff5d5d", "#ffb400", "#4ade80", "#38bdf8", "#a78bfa", "#f472b6", "#facc15"];

interface Particle {
  id: number;
  dx: number;
  dy: number;
  color: string;
  size: number;
}

let particleId = 0;

export function ClickToy() {
  const t = useTranslations("toy");
  const [count, setCount] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [celebrate, setCelebrate] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);

  function playPop(step: number) {
    try {
      const Ctx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return;
      if (!audioRef.current) audioRef.current = new Ctx();
      const ctx = audioRef.current;
      if (ctx.state === "suspended") void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const base = 420 + (step % 10) * 42;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(base, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(base * 2, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.16, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      /* audio not available */
    }
  }

  function handleClick() {
    const next = count + 1;
    setCount(next);
    playPop(next);

    const burst: Particle[] = Array.from({ length: 12 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.5;
      const dist = 55 + Math.random() * 50;
      return {
        id: ++particleId,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: 5 + Math.random() * 7,
      };
    });
    setParticles((p) => [...p, ...burst]);
    window.setTimeout(() => {
      setParticles((p) => p.slice(burst.length));
    }, 950);

    if (next % 10 === 0) {
      setCelebrate(true);
      window.setTimeout(() => setCelebrate(false), 1500);
    }
  }

  const inLevel = count % 10;
  const ring = 2 * Math.PI * 54;

  return (
    <div className="toy-root">
      {celebrate ? (
        <div className="toy-celebrate">
          <div className="toy-celebrate-text">{t("thanks")}</div>
        </div>
      ) : null}

      <button
        type="button"
        onClick={handleClick}
        aria-label={t("hint")}
        className="toy-button"
      >
        <svg className="toy-ring" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="54" className="toy-ring-bg" />
          <circle
            cx="60"
            cy="60"
            r="54"
            className="toy-ring-fg"
            style={{ strokeDashoffset: ring * (1 - inLevel / 10) }}
          />
        </svg>
        <span className="toy-face">{count}</span>

        {particles.map((p) => (
          <span
            key={p.id}
            className="toy-particle"
            style={
              {
                "--dx": `${p.dx}px`,
                "--dy": `${p.dy}px`,
                background: p.color,
                width: p.size,
                height: p.size,
              } as CSSProperties
            }
          />
        ))}
      </button>

      <div className="toy-label">{t("hint")}</div>
    </div>
  );
}
