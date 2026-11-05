"use client";

/* ====================================================================
   fix.js — brutalist x spatial-glass layer + compositor-driven scroll
   Lives at:  src/app/components/fix.js   (next to Hud.js)

   Render <FxStyles /> right AFTER <HudStyles /> on every page.

   TUNING (top of FxStyles):
     --glass-blur   16px   set to 0px if scrolling ever stutters
     --ink          #e0f2fe the "paper" colour used for brutalist blocks
   ==================================================================== */

/* Glass tile with a solid brutalist label tab */
export function Panel({ title, tone = "cyan", className = "", pad = true, children }) {
  return (
    <div className={`fx-panel fx-${tone} ${className}`}>
      {title && <div className="fx-tab">{title}</div>}
      <div className={`fx-inner ${pad ? "fx-body" : ""}`}>{children}</div>
    </div>
  );
}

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

/* Fixed vertical hairlines: the "raw grid" behind everything */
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
    trigger="ready" -> plays when the boot sequence ends (hero)
    trigger="in"    -> plays when its .reveal ancestor scrolls into view
  Add className="outline" for stroked, see-through letters.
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

/* Huge outlined section number that drifts sideways as you scroll */
export function Index({ n }) {
  return (
    <span className="fx-num special-gothic drift" aria-hidden="true">
      {n}
    </span>
  );
}

/* Rotated "tape" marquee. The track moves with the scroll position. */
export function Marquee({ items, variant = "solid", reverse = false }) {
  const row = items.map((t, i) => (
    <span key={i} className="mq-item">
      {t}
      <b>✦</b>
    </span>
  ));
  return (
    <div className={`mq mq-${variant}`} aria-hidden="true">
      <div className={`mq-track ${reverse ? "mq-rev" : ""}`}>
        {row}
        {row}
        {row}
      </div>
    </div>
  );
}

export function FxStyles() {
  return (
    <style>{`
      :root {
        --mono: ui-monospace, SFMono-Regular, Menlo, monospace;
        --glass-blur: 16px;
        --glass-tint: rgba(8, 18, 42, 0.5);
        --ink: #e0f2fe;
      }

      /* ---------- backdrop pieces ---------- */
      .fx-aurora { position: fixed; inset: 0; z-index: -10; pointer-events: none; overflow: hidden; }
      .fx-aurora i { position: absolute; border-radius: 50%; will-change: transform; }
      .fx-aurora i:nth-child(1) {
        width: 60vw; height: 60vw; left: -15vw; top: 10vh;
        background: radial-gradient(circle, rgba(129,140,248,0.2), transparent 65%);
        animation: auroraA 40s ease-in-out infinite alternate;
      }
      .fx-aurora i:nth-child(2) {
        width: 55vw; height: 55vw; right: -10vw; bottom: -20vh;
        background: radial-gradient(circle, rgba(109,99,163,0.22), transparent 65%);
        animation: auroraB 50s ease-in-out infinite alternate;
      }
      @keyframes auroraA { to { transform: translate3d(6vw, -4vh, 0); } }
      @keyframes auroraB { to { transform: translate3d(-7vw, 5vh, 0); } }

      .fx-grid {
        position: fixed; inset: 0; z-index: 1; pointer-events: none;
        display: flex; justify-content: space-between; padding: 0 3vw;
      }
      .fx-grid i { width: 1px; height: 100%; background: rgba(224,242,254,0.07); }
      @media (max-width: 767px) { .fx-grid i:nth-child(2), .fx-grid i:nth-child(4) { display: none; } }

      /* ---------- glass tile ---------- */
      .fx-panel {
        --tint: var(--glass-tint);
        position: relative; display: flex; flex-direction: column;
        border-radius: 14px; overflow: hidden;
        background:
          linear-gradient(135deg, rgba(255,255,255,0.11), rgba(255,255,255,0.025) 42%, rgba(255,255,255,0.045)),
          var(--tint);
        -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(150%);
        backdrop-filter: blur(var(--glass-blur)) saturate(150%);
        box-shadow:
          inset 0 1px 0 rgba(255,255,255,0.26),
          inset 0 -22px 44px -34px rgba(125,211,252,0.16),
          0 34px 70px -30px rgba(0,6,18,0.85);
      }
      .fx-panel.fx-indigo { --tint: rgba(22, 20, 58, 0.52); }
      .fx-panel::after {
        content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px;
        pointer-events: none; z-index: 6;
        background: linear-gradient(145deg, rgba(255,255,255,0.6), rgba(255,255,255,0.08) 36%,
          rgba(125,211,252,0) 62%, rgba(129,140,248,0.4));
        -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
        -webkit-mask-composite: xor; mask-composite: exclude;
      }
      .fx-panel::before {
        content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 5;
        background: radial-gradient(120% 70% at 0% 0%, rgba(255,255,255,0.13), transparent 55%);
      }
      .fx-inner { position: relative; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
      .fx-body { padding: 16px 20px 20px; }
      /* brutalist label: solid, square, mono, glued to the corner */
      .fx-tab {
        position: relative; z-index: 7; align-self: flex-start; margin: 0; padding: 6px 12px 6px 11px;
        background: var(--ink); color: #00101c; border-radius: 0 0 10px 0;
        font: 700 0.62rem var(--mono); letter-spacing: 0.2em; text-transform: uppercase;
      }
      .fx-indigo .fx-tab { background: #a5b4fc; }

      /* ---------- spatial: tiles tilt in, straighten and lift on hover ---------- */
      .bento-item { perspective: 1400px; }
      .sp-tile {
        height: 100%;
        transform: rotateY(-7deg) translateZ(-12px); transform-origin: 0 50%;
        transition: transform 0.6s cubic-bezier(.22,1,.36,1);
      }
      .sp-tile:hover { transform: rotateY(0deg) translateZ(18px); }
      .tilt-wrap, .tilt-card { height: 100%; }
      .tilt-card, .tilt-card::after { border-radius: 14px; }
      .term-window::after { display: none; }

      /* ---------- glass navbar ---------- */
      .fx-nav {
        border-radius: 14px;
        background:
          linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03)),
          rgba(6, 14, 34, 0.5);
        -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(150%);
        backdrop-filter: blur(var(--glass-blur)) saturate(150%);
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.22), inset 0 0 0 1px rgba(255,255,255,0.09),
          0 20px 50px -24px rgba(0,6,18,0.85);
      }

      /* ---------- brutalist section rule ---------- */
      .fx-rule {
        display: flex; justify-content: space-between; gap: 16px;
        padding-top: 10px; border-top: 2px solid var(--ink);
        font: 0.66rem var(--mono); letter-spacing: 0.3em; text-transform: uppercase; color: #bae6fd;
      }
      .fx-num {
        position: absolute; right: 0; top: -3vw; z-index: -1; pointer-events: none;
        font-size: clamp(7rem, 20vw, 22rem); line-height: 0.8;
        color: transparent; -webkit-text-stroke: 1.5px rgba(125,211,252,0.32);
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
      .slam.outline { color: transparent; -webkit-text-stroke: 2px var(--ink); }

      /* ---------- tape marquee ---------- */
      .mq { width: 120vw; margin-left: -10vw; overflow: hidden; }
      .mq-solid {
        background: var(--ink); color: #00101c; transform: rotate(-2deg);
        border-block: 2px solid #00101c;
      }
      .mq-outline {
        position: absolute; inset: 0; margin: auto; height: fit-content;
        background: rgba(8,18,42,0.55); color: var(--ink); transform: rotate(1.6deg);
        border-block: 2px solid rgba(224,242,254,0.6);
        -webkit-backdrop-filter: blur(var(--glass-blur)); backdrop-filter: blur(var(--glass-blur));
      }
      .mq-track { display: flex; width: max-content; will-change: transform; }
      .mq-item {
        display: inline-flex; align-items: center; gap: 2.2rem; padding: 0.55rem 1.1rem 0.55rem 0;
        font: 700 clamp(1.4rem, 3.6vw, 3.4rem)/1 var(--mono); letter-spacing: -0.02em; text-transform: uppercase;
        white-space: nowrap;
      }
      .mq-item b { font-weight: 400; color: #6d63a3; }
      .mq-outline .mq-item b { color: var(--accent); }
      @keyframes mqFree { to { transform: translate3d(-33.333%, 0, 0); } }
      @keyframes mqFreeRev { from { transform: translate3d(-33.333%, 0, 0); } to { transform: none; } }
      .mq-track { animation: mqFree 40s linear infinite; }
      .mq-track.mq-rev { animation-name: mqFreeRev; }

      /* ---------- chips + segmented control ---------- */
      .fx-chip {
        display: inline-flex; align-items: center; padding: 5px 11px; border-radius: 0;
        background: rgba(255,255,255,0.06); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.22);
        font: 0.66rem var(--mono); letter-spacing: 0.14em; text-transform: uppercase; color: #dbeafe;
        transition: background 0.25s, color 0.25s;
      }
      a.fx-chip:hover { background: var(--ink); color: #00101c; }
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

      /* ---------- brutalist buttons: hard edge, hard offset shadow ---------- */
      .fx-btn {
        position: relative; display: inline-flex; align-items: center; justify-content: center;
        padding: 15px 28px; border-radius: 0; border: 2px solid var(--ink);
        font: 700 0.78rem var(--mono); letter-spacing: 0.16em; text-transform: uppercase;
        transition: transform 0.18s, box-shadow 0.18s, background 0.2s, color 0.2s;
      }
      .fx-btn:hover { transform: translate(4px, 4px); box-shadow: 2px 2px 0 var(--sh) !important; }
      .fx-btn-purple { --sh: #7dd3fc; color: #fff; background: #6d63a3; box-shadow: 6px 6px 0 var(--sh); }
      .fx-btn-white  { --sh: #6d63a3; color: #00101c; background: var(--ink); box-shadow: 6px 6px 0 var(--sh); }
      .fx-btn-ghost  {
        --sh: rgba(125,211,252,0.45); color: var(--ink); background: rgba(255,255,255,0.05);
        -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); box-shadow: 6px 6px 0 var(--sh);
      }

      .orbit-ring { border-color: rgba(125,211,252,0.3); }

      /* fallback (no scroll-driven animations): classic JS-driven vars */
      .fx-out-4 { opacity: calc(1 - var(--p01, 0) * 4); }
      .fx-in-2  { opacity: var(--p12, 0); }

      /* ================================================================
         SCROLL-DRIVEN (compositor): stage, fades, tape, drifting type
         ================================================================ */
      @supports (animation-timeline: scroll()) {
        @keyframes stageA {
          from { translate: 0 0;       scale: 1;   opacity: 1; }
          to   { translate: -22.5vw 0; scale: 1.5; opacity: 0.28; }
        }
        @keyframes stageOp { from { opacity: 0.28; } to { opacity: 1; } }
        @keyframes stageB {
          from { translate: 0 0; scale: 1; }
          to   { translate: 0 calc(var(--y3, 13vh) / 1.5);
                 scale: calc((1.5 - var(--s3, 0.67)) / 1.5); }
        }
        .planet-stage {
          animation: stageA linear both, stageOp linear forwards;
          animation-timeline: scroll(root), scroll(root);
          animation-range:
            var(--t1, 0px) var(--t2, 100vh),
            var(--t2, 100vh) var(--t3, 200vh);
          transform: none;
          will-change: transform, translate, scale, opacity;
        }
        .planet-stage .parallax-near {
          animation: stageB linear both;
          animation-timeline: scroll(root);
          animation-range: var(--t2, 100vh) var(--t3, 200vh);
        }
        @media (max-width: 1023px) {
          .planet-stage, .planet-stage .parallax-near { animation: none; translate: none; scale: none; }
        }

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

      /* tape + drifting type: each element uses its OWN view timeline */
      @supports (animation-timeline: view()) {
        @keyframes mqMove    { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-33.333%, 0, 0); } }
        @keyframes mqMoveRev { from { transform: translate3d(-33.333%, 0, 0); } to { transform: translate3d(0, 0, 0); } }
        .mq-track {
          animation: mqMove linear both; animation-timeline: view(); animation-range: entry 0% exit 100%;
        }
        .mq-track.mq-rev { animation-name: mqMoveRev; }

        @keyframes driftX  { from { translate: -5vw 0; } to { translate: 5vw 0; } }
        @keyframes driftL  { from { translate: 0 0; } to { translate: -9vw 0; } }
        @keyframes driftR  { from { translate: 0 0; } to { translate: 9vw 0; } }
        .drift   { animation: driftX linear both; animation-timeline: view(); animation-range: entry 0% exit 100%; }
        .drift-l { animation: driftL linear both; animation-timeline: view(); animation-range: exit 0% exit 100%; }
        .drift-r { animation: driftR linear both; animation-timeline: view(); animation-range: exit 0% exit 100%; }
      }

      @media (prefers-reduced-motion: reduce) {
        .fx-aurora i, .mq-track { animation: none; }
        .slam i { transform: none; animation: none !important; }
        .sp-tile { transition: none; }
      }
    `}</style>
  );
}