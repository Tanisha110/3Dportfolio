"use client";

/* ====================================================================
   fix.js — glass + brutalist UI kit (trimmed for the World design)
   Lives at:  src/app/components/fix.js   (next to Hud.js and World.js)

   Render <FxStyles /> right AFTER <HudStyles /> on every page.

   TUNING (top of FxStyles):
     --glass-blur   22px   set to 0px if scrolling ever stutters
     --ink          #e0f2fe the "paper" colour of brutalist blocks
     --m            page margin used by every section
   ==================================================================== */

/* Glass tile with a solid, square brutalist label tab */
export function Panel({ title, tone = "cyan", className = "", pad = true, children }) {
  return (
    <div className={`fx-panel fx-${tone} ${className}`}>
      {title && <div className="fx-tab">{title}</div>}
      <div className={`fx-inner ${pad ? "fx-body" : ""}`}>{children}</div>
    </div>
  );
}

/* Soft colour behind the page so the glass has something to refract */
export function Aurora() {
  return (
    <div className="fx-aurora" aria-hidden="true">
      <i />
      <i />
    </div>
  );
}

export function Progress() {
  return <div className="scroll-progress" aria-hidden="true" />;
}

/* Fixed vertical hairlines that line up with the page margins */
export function GridLines() {
  return (
    <div className="fx-grid" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}

/*
  Letters slam up out of a mask.
    trigger="ready" -> plays when the boot sequence ends
    trigger="in"    -> plays when its .reveal ancestor scrolls into view
  className="outline" gives stroked, see-through letters.
*/
export function Slam({ text, trigger = "in", className = "", delay = 0 }) {
  return (
    <span
      className={`slam ${className}`}
      data-t={trigger}
      aria-label={text}
      style={{ "--d": `${delay}ms` }}
    >
      {Array.from(text).map((ch, i) => (
        <i key={i} aria-hidden="true" style={{ "--k": i }}>
          {ch === " " ? "\u00a0" : ch}
        </i>
      ))}
    </span>
  );
}

/* Print-style details: crop marks, a vertical spine label, a live "01 / 03" index.
   Tiny and desktop-only. The index text is kept in sync by useStage (data-hud="sector"). */
export function Marks({ label = "Portfolio — Tanisha Sonkar — 2026" }) {
  return (
    <div className="fx-marks" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <span className="fx-spine">{label}</span>
      <span className="fx-index">
        <b data-hud="sector">01</b> / 03
      </span>
    </div>
  );
}

/* Colour swatches, because a designer's portfolio should show its palette */
export function Swatches() {
  const c = ["#e0f2fe", "#7dd3fc", "#818cf8", "#6d63a3", "#030a1a"];
  return (
    <span className="fx-swatches" aria-hidden="true">
      {c.map((x) => (
        <i key={x} title={x} style={{ background: x }} />
      ))}
    </span>
  );
}

export function FxStyles() {
  return (
    <style>{`
      :root {
        --mono: ui-monospace, SFMono-Regular, Menlo, monospace;
        --glass-blur: 22px;
        --glass-tint: rgba(8, 18, 42, 0.42);
        --ink: #e0f2fe;
        --m: clamp(1.25rem, 6vw, 6rem);
      }

      /* ---------- backdrop pieces ---------- */
      .fx-aurora { position: fixed; inset: 0; z-index: -10; pointer-events: none; overflow: hidden; }
      .fx-aurora i { position: absolute; border-radius: 50%; will-change: transform; }
      .fx-aurora i:nth-child(1) {
        width: 60vw; height: 60vw; left: -15vw; top: 10vh;
        background: radial-gradient(circle, rgba(129,140,248,0.24), transparent 65%);
        animation: auroraA 40s ease-in-out infinite alternate;
      }
      .fx-aurora i:nth-child(2) {
        width: 55vw; height: 55vw; right: -10vw; bottom: -20vh;
        background: radial-gradient(circle, rgba(109,99,163,0.26), transparent 65%);
        animation: auroraB 50s ease-in-out infinite alternate;
      }
      @keyframes auroraA { to { transform: translate3d(6vw, -4vh, 0); } }
      @keyframes auroraB { to { transform: translate3d(-7vw, 5vh, 0); } }

      .fx-grid {
        position: fixed; inset: 0; z-index: 1; pointer-events: none;
        display: flex; justify-content: space-between; padding: 0 var(--m);
      }
      .fx-grid i { width: 1px; height: 100%; background: rgba(224,242,254,0.06); }
      @media (max-width: 767px) { .fx-grid i:nth-child(2), .fx-grid i:nth-child(4) { display: none; } }

      /* ---------- glass tile ---------- */
      .fx-panel {
        --tint: var(--glass-tint);
        position: relative; display: flex; flex-direction: column;
        border-radius: 16px; overflow: hidden;
        background:
          radial-gradient(120% 70% at 0% 0%, rgba(255,255,255,0.16), transparent 55%),
          linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.02) 45%, rgba(255,255,255,0.05)),
          var(--tint);
        -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(170%);
        backdrop-filter: blur(var(--glass-blur)) saturate(170%);
        box-shadow:
          inset 0 1px 0 rgba(255,255,255,0.3),
          inset 0 -26px 50px -36px rgba(125,211,252,0.22),
          0 40px 80px -32px rgba(0,6,18,0.9);
      }
      .fx-panel.fx-indigo { --tint: rgba(22, 20, 58, 0.46); }
      .fx-panel::after {
        content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px;
        pointer-events: none; z-index: 6;
        background: linear-gradient(145deg, rgba(255,255,255,0.65), rgba(255,255,255,0.08) 34%,
          rgba(125,211,252,0) 60%, rgba(129,140,248,0.5));
        -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
        -webkit-mask-composite: xor; mask-composite: exclude;
      }
      .fx-panel::before {
        content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 5;
        background: linear-gradient(110deg, transparent 36%, rgba(255,255,255,0.16) 48%, transparent 60%);
        transform: translateX(-130%); transition: transform 1.1s cubic-bezier(.22,1,.36,1);
      }
      .fx-panel:hover::before { transform: translateX(130%); }
      .fx-inner { position: relative; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
      .fx-body { padding: 16px 20px 20px; }
      /* brutalist label: solid, square, mono, glued to the corner */
      .fx-tab {
        position: relative; z-index: 7; align-self: flex-start; margin: 0; padding: 6px 12px 6px 11px;
        background: var(--ink); color: #00101c; border-radius: 0 0 10px 0;
        font: 700 0.62rem var(--mono); letter-spacing: 0.2em; text-transform: uppercase;
      }
      .fx-indigo .fx-tab { background: #a5b4fc; }

      /* ---------- bento helpers ---------- */
      .bento-item { perspective: 1400px; }
      .sp-tile {
        height: 100%;
        transform: rotateY(-7deg) translateZ(-12px); transform-origin: 0 50%;
        transition: transform 0.6s cubic-bezier(.22,1,.36,1);
      }
      .sp-tile:hover { transform: rotateY(0deg) translateZ(18px); }
      .tilt-wrap, .tilt-card { height: 100%; }
      .tilt-card, .tilt-card::after { border-radius: 16px; }
      .term-window::after { display: none; }

      /* ---------- glass navbar ---------- */
      .fx-nav {
        border-radius: 16px;
        background:
          linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03)),
          rgba(6, 14, 34, 0.66);
        -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(170%);
        backdrop-filter: blur(var(--glass-blur)) saturate(170%);
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.24), inset 0 0 0 1px rgba(255,255,255,0.1),
          0 20px 50px -24px rgba(0,6,18,0.85);
      }
      /* An animated ANCESTOR kills backdrop blur, so the slide-down lives on the glass itself */
      .page-ready .fx-nav { animation: slideDown 0.7s cubic-bezier(.22,1,.36,1) both; }

      /* ---------- brutalist section rule ---------- */
      .fx-rule {
        display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 16px;
        padding-top: 10px; border-top: 2px solid var(--ink);
        font: 0.66rem var(--mono); letter-spacing: 0.3em; text-transform: uppercase; color: #bae6fd;
      }

      /* ---------- slam letters ---------- */
      .slam { display: block; overflow: hidden; padding-bottom: 0.08em; margin-bottom: -0.08em; }
      .slam i { display: inline-block; font-style: normal; transform: translateY(108%); }
      .page-ready .slam[data-t="ready"] i,
      .in .slam[data-t="in"] i {
        animation: slamUp 0.95s cubic-bezier(.16,1,.3,1) both;
        animation-delay: calc(var(--k) * 55ms + var(--d, 0ms));
      }
      @keyframes slamUp { from { transform: translateY(108%); } to { transform: none; } }
      .slam.outline { color: transparent; -webkit-text-stroke: 1.5px var(--ink); }

      /* ---------- chips, segmented control, status dot ---------- */
      .fx-chip {
        display: inline-flex; align-items: center; padding: 5px 11px; border-radius: 0;
        background: rgba(255,255,255,0.06); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.22);
        font: 0.66rem var(--mono); letter-spacing: 0.14em; text-transform: uppercase; color: #dbeafe;
        transition: background 0.25s, color 0.25s;
      }
      a.fx-chip:hover, button.fx-chip:hover { background: var(--ink); color: #00101c; }
      .fx-seg {
        display: inline-flex; padding: 3px; background: rgba(255,255,255,0.07);
        box-shadow: inset 0 0 0 1px rgba(255,255,255,0.2);
      }
      .fx-seg button {
        padding: 4px 12px; font: 0.62rem var(--mono); letter-spacing: 0.16em;
        text-transform: uppercase; color: #94a3b8; transition: all 0.25s;
      }
      .fx-seg button[data-on="true"] { background: var(--ink); color: #00101c; }
      .fx-dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; box-shadow: 0 0 10px #34d399; }

      .fx-link {
        display: flex; align-items: center; justify-content: space-between; padding: 14px 16px;
        border-radius: 14px; font: 600 0.72rem var(--mono); letter-spacing: 0.18em; text-transform: uppercase;
        color: var(--ink); background: rgba(255,255,255,0.06);
        box-shadow: inset 0 0 0 1px rgba(255,255,255,0.16), inset 0 1px 0 rgba(255,255,255,0.22);
        -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px);
        transition: background 0.25s, color 0.25s;
      }
      .fx-link::after { content: "↗"; }
      .fx-link:hover { background: var(--ink); color: #00101c; }

      /* ---------- brutalist buttons: hard edge, hard offset shadow ---------- */
      .fx-btn {
        position: relative; display: inline-flex; align-items: center; justify-content: center;
        padding: 15px 28px; border-radius: 0; border: 2px solid var(--ink);
        font: 700 0.78rem var(--mono); letter-spacing: 0.16em; text-transform: uppercase;
        transition: transform 0.18s, box-shadow 0.18s, background 0.2s, color 0.2s;
      }
      .fx-btn:hover { transform: translate(4px, 4px); box-shadow: 2px 2px 0 var(--sh) !important; }
      .fx-btn-primary, .fx-btn-purple { --sh: #7dd3fc; color: #fff; background: #6d63a3; box-shadow: 6px 6px 0 var(--sh); }
      .fx-btn-soft, .fx-btn-white { --sh: #6d63a3; color: #00101c; background: var(--ink); box-shadow: 6px 6px 0 var(--sh); }
      .fx-btn-ghost {
        --sh: rgba(125,211,252,0.45); color: var(--ink); background: rgba(255,255,255,0.05);
        -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); box-shadow: 6px 6px 0 var(--sh);
      }

      /* ---------- print-style details (tiny, desktop only) ---------- */
      .fx-marks { position: fixed; inset: 0; z-index: 11; pointer-events: none; display: none; }
      @media (min-width: 1024px) { .fx-marks { display: block; } }
      .fx-marks i { position: absolute; width: 12px; height: 12px; border: 0 solid rgba(224,242,254,0.55); }
      .fx-marks i:nth-child(1) { left: 10px; top: 10px; border-left-width: 1px; border-top-width: 1px; }
      .fx-marks i:nth-child(2) { right: 10px; top: 10px; border-right-width: 1px; border-top-width: 1px; }
      .fx-marks i:nth-child(3) { left: 10px; bottom: 10px; border-left-width: 1px; border-bottom-width: 1px; }
      .fx-marks i:nth-child(4) { right: 10px; bottom: 10px; border-right-width: 1px; border-bottom-width: 1px; }
      .fx-spine {
        position: absolute; left: calc(var(--m) / 2 - 6px); top: 50%;
        writing-mode: vertical-rl; transform: translateY(-50%) rotate(180deg);
        font: 0.56rem var(--mono); letter-spacing: 0.4em; text-transform: uppercase; color: rgba(186,230,253,0.5);
        white-space: nowrap;
      }
      .fx-index {
        position: absolute; right: calc(var(--m) / 2 - 12px); bottom: 22px;
        font: 0.56rem var(--mono); letter-spacing: 0.3em; color: rgba(186,230,253,0.5);
      }
      .fx-index b { color: var(--ink); font-weight: 500; }
      @media (max-width: 1279px) { .fx-spine, .fx-index { display: none; } }

      .fx-swatches { display: inline-flex; gap: 3px; vertical-align: middle; }
      .fx-swatches i { width: 9px; height: 9px; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.35); }
      .fx-tools {
        display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px;
        font: 0.58rem var(--mono); letter-spacing: 0.22em; text-transform: uppercase; color: rgba(186,230,253,0.6);
      }
      .fx-tools span::before { content: "■ "; color: #7dd3fc; font-size: 0.5rem; }

      /* ---------- responsive ---------- */
      @media (max-width: 1023px) {
        .sp-tile, .sp-tile:hover { transform: none; }
        .fx-panel { --glass-blur: 12px; }
      }
      @media (max-width: 640px) {
        .fx-btn { padding: 13px 20px; font-size: 0.72rem; }
      }

      /* fallback (no scroll-driven animations): classic JS-driven vars */
      .fx-out-4 { opacity: calc(1 - var(--p01, 0) * 4); }
      .fx-in-2  { opacity: var(--p12, 0); }

      /* ================================================================
         SCROLL-DRIVEN (compositor): fades and the progress line
         useStage writes --t1/--t2/--t3 (px) on resize only.
         ================================================================ */
      @supports (animation-timeline: scroll()) {
        @keyframes fxOut { from { opacity: 1; } to { opacity: 0; } }
        @keyframes fxIn  { from { opacity: 0; } to { opacity: 1; } }
        .fx-out-4 {
          animation: fxOut linear both; animation-timeline: scroll(root);
          animation-range: var(--t1, 0px) calc(var(--t1, 0px) + (var(--t2, 100vh) - var(--t1, 0px)) * 0.25);
        }
        .fx-in-2 {
          animation: fxIn linear both; animation-timeline: scroll(root);
          animation-range: var(--t2, 100vh) var(--t3, 200vh);
        }
        @keyframes fxBar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .scroll-progress {
          width: 100%; transform-origin: 0 50%;
          animation: fxBar linear both; animation-timeline: scroll(root);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .fx-aurora i { animation: none; }
        .slam i { transform: none; animation: none !important; }
        .sp-tile { transition: none; }
      }
    `}</style>
  );
}