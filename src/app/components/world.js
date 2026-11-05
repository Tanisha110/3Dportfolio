"use client";

/* ====================================================================
   World.js — the 3D glass chamber shared by every page.
   Put this file at:  src/app/components/World.js   (next to Hud.js, fix.js)

   WHAT IT DRAWS (all fixed behind your content, driven by scroll)
     1. giant gradient headline (behind everything)
     2. glowing platform rings on the floor
     3. a RING of floating glass panels around the centre
     4. your 3D model standing in the middle (passed in as `subject`)

   SCROLL CHOREOGRAPHY (--a / --b come from useStage via useWorld)
     act 1 -> 2   the ring drifts back and fades, the headline lifts away
     act 2 -> 3   the ring swings round and comes back
     --j          optional extra spin while a "journey" section is pinned

   Render <WorldStyles /> after <FxStyles /> on every page.
   ==================================================================== */

import { useCallback, useEffect, useRef, useState } from "react";
import { Slam } from "./fix";
import { smoothScrollTo } from "./Hud";

const ease = (t) => t * t * (3 - 2 * t);

/* ------------------------------------------------------------------ */
/*  useWorld: feed it to useStage({ onProgress })                      */
/*  Writes two numbers (0..1) on the world element. Nothing else.      */
/* ------------------------------------------------------------------ */
export function useWorld() {
  const ref = useRef(null);
  const onProgress = useCallback(({ p01, p12 }) => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--a", ease(p01).toFixed(4));
    el.style.setProperty("--b", ease(p12).toFixed(4));
  }, []);
  return { ref, onProgress };
}

/* ------------------------------------------------------------------ */
/*  useJourney: a tall pinned section spins the ring one stop per      */
/*  panel. Returns the active stop and goTo(i) to scroll to a stop.    */
/* ------------------------------------------------------------------ */
export function useJourney(worldRef, sectionRef, count) {
  const [active, setActive] = useState(-1);
  const geo = useRef({ top: 0, span: 1 });

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    let raf = 0;
    let last = -2;

    const measure = () => {
      const r = sec.getBoundingClientRect();
      geo.current = {
        top: r.top + window.scrollY,
        span: Math.max(1, r.height - window.innerHeight),
      };
    };
    const update = () => {
      raf = 0;
      const { top, span } = geo.current;
      const p = Math.min(1, Math.max(0, (window.scrollY - top) / span));
      const el = worldRef.current;
      if (el) el.style.setProperty("--j", p.toFixed(4));
      const idx =
        window.scrollY >= top - window.innerHeight * 0.25 ? Math.round(p * (count - 1)) : -1;
      if (idx !== last) {
        last = idx;
        setActive(idx);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const remeasure = () => {
      measure();
      update();
    };

    remeasure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("load", remeasure);
    const ro = new ResizeObserver(remeasure);
    const host = sec.closest("main");
    if (host) ro.observe(host);
    ro.observe(sec);
    const late = setTimeout(remeasure, 1200);
    return () => {
      clearTimeout(late);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("load", remeasure);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [worldRef, sectionRef, count]);

  const goTo = useCallback(
    (i) => {
      const { top, span } = geo.current;
      smoothScrollTo(top + (i / Math.max(1, count - 1)) * span);
    },
    [count]
  );

  return { active, goTo };
}

/* ------------------------------------------------------------------ */
/*  One header for every act: thin hairline + label + headline         */
/* ------------------------------------------------------------------ */
export function SectionHead({ n, label, aside, lines, children }) {
  return (
    <div className="reveal pointer-events-auto relative" style={{ "--i": 0 }}>
      <div className="fx-rule">
        <span>
          [{n}] {label}
        </span>
        <span>{aside}</span>
      </div>
      <h2 className="special-gothic mt-6 uppercase leading-[0.9] tracking-[-0.01em] text-white text-[11vw] sm:text-[8vw] lg:text-[5.2vw]">
        {lines.map((l, i) => (
          <Slam key={l} text={l} className={i ? "accent" : ""} delay={i * 150} />
        ))}
      </h2>
      {children && <p className="mt-5 max-w-md text-slate-300 sm:text-lg">{children}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  <World />                                                          */
/*    type     JSX for the giant headline                              */
/*    items    [{ key, label, body, ang, rm, y, tone, orbit }]         */
/*               ang  angle round the ring in degrees (0 = straight    */
/*                    behind the model, + goes left, - goes right)     */
/*               rm   radius multiplier (1 = ring, 1.3 = further back) */
/*               y    vertical offset in px                            */
/*    onPick   (index, item) => void                                   */
/*    active   index of the highlighted panel (journey), or -1         */
/*    subject  JSX placed in the centre (3D model + orbit icons)       */
/*    vars     per-page tuning, see CSS defaults below                 */
/* ------------------------------------------------------------------ */
export function World({ worldRef, type, items, onPick, active = -1, subject, vars }) {
  return (
    <div ref={worldRef} className="world" style={vars}>
      {type && <div className="world-type">{type}</div>}

      <div className="floor" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>

      <div className="world-3d">
        <div className="ch-wrap parallax-near">
          <div className="ch-cyl">
            {items.map((it, i) => (
              <div
                key={it.key}
                className="ch-slot"
                style={{
                  "--ang": `${it.ang}deg`,
                  "--rm": it.rm || 1,
                  "--y": `${it.y || 0}px`,
                  "--d": `${-((i * 1.3) % 7).toFixed(1)}s`,
                }}
              >
                <div className="ch-bob">
                  <div
                    className={`ch-card ${it.tone === "indigo" ? "ch-indigo" : ""}`}
                    data-active={active === i}
                    role="button"
                    tabIndex={0}
                    aria-label={it.label}
                    onClick={() => onPick && onPick(i, it)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        if (onPick) onPick(i, it);
                      }
                    }}
                  >
                    <div className="ch-label">{it.label}</div>
                    <div className="ch-body">{it.body}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="world-subject">{subject}</div>
    </div>
  );
}

export function WorldStyles() {
  return (
    <style>{`
      /* ---------- the fixed world ---------- */
      .world {
        position: fixed; inset: 0; z-index: 3; pointer-events: none;
        --R: clamp(300px, 41vw, 640px);        /* ring radius */
        --cw: clamp(150px, 17vw, 268px);       /* panel width */
        --chh: clamp(104px, 11.6vw, 180px);    /* panel height */
        --cy: 45%;                              /* ring centre height */
        --floor: 63vh;                          /* platform centre height */
        --spin0: 0deg;   /* ring rotation at the top of the page          */
        --sa: -35deg;    /* extra spin act 1 -> 2                         */
        --sb: -120deg;   /* extra spin act 2 -> 3                         */
        --sj: 0deg;      /* extra spin across a pinned journey section    */
        --za: -380px;    /* camera push act 1 -> 2 (negative = ring backs off) */
        --zb: 380px;     /* camera push act 2 -> 3                        */
        --rb: 0.78;      /* how much of the ring comes back in act 3 (0-1) */
      }
      @media (max-width: 1023px) {
        .world { --R: 270px; --cw: 142px; --chh: 100px; --cy: 40%; --floor: 56vh; }
      }

      /* ---------- giant headline (sits behind the ring) ---------- */
      .world-type {
        position: absolute; left: 0; right: 0; top: 11vh; padding: 0 3vw; text-align: center;
        transform: translateY(calc(var(--a, 0) * -16vh)) scale(calc(1 + var(--a, 0) * 0.12));
        opacity: calc(1 - var(--a, 0) * 1.7);
        will-change: transform, opacity;
      }
      .world-kicker {
        margin-bottom: 1.2vh; font: 500 clamp(0.72rem, 1.5vw, 1.25rem) var(--mono);
        letter-spacing: 0.55em; text-transform: uppercase; color: rgba(224,231,255,0.85);
      }
      .giant {
        font-size: clamp(3.2rem, 15.5vw, 17rem); line-height: 0.86; letter-spacing: -0.025em;
        text-transform: uppercase;
        -webkit-mask-image: linear-gradient(180deg, #000 50%, transparent 98%);
        mask-image: linear-gradient(180deg, #000 50%, transparent 98%);
      }
      .giant .slam i, .grad {
        background: linear-gradient(180deg, #f1edff 0%, #a78bfa 46%, rgba(99,102,241,0.28) 100%);
        -webkit-background-clip: text; background-clip: text; color: transparent;
      }

      /* ---------- platform rings on the floor ---------- */
      .floor {
        position: absolute; left: 50%; top: var(--floor); width: min(88vw, 1100px); aspect-ratio: 1;
        transform: translate(-50%, -50%) perspective(1500px) rotateX(70deg)
                   scale(calc(1 - var(--a, 0) * 0.2 + var(--b, 0) * 0.2));
        opacity: calc(1 - var(--a, 0) * 0.85 + var(--b, 0) * var(--rb));
      }
      .floor i { position: absolute; border-radius: 50%; }
      .floor i:nth-child(1) {
        inset: 0; border: 1px solid rgba(129,140,248,0.35);
        background: radial-gradient(circle, rgba(99,102,241,0.22), transparent 68%);
      }
      .floor i:nth-child(2) {
        inset: 13%; border: 2px solid rgba(196,181,253,0.95);
        box-shadow: 0 0 36px 2px rgba(129,140,248,0.8), inset 0 0 40px rgba(129,140,248,0.6);
      }
      .floor i:nth-child(3) {
        inset: 27%; border: 1px solid rgba(125,211,252,0.45);
        background: radial-gradient(circle, rgba(125,211,252,0.18), transparent 70%);
      }
      .floor i:nth-child(4) {
        inset: 5%; border: 1px dashed rgba(165,180,252,0.45); animation: floorSpin 70s linear infinite;
      }
      @keyframes floorSpin { to { transform: rotate(360deg); } }

      /* ---------- the ring of glass panels ---------- */
      .world-3d { position: absolute; inset: 0; perspective: 1300px; perspective-origin: 50% 44%; }
      .ch-wrap { position: absolute; inset: 0; transform-style: preserve-3d; }
      .ch-cyl {
        position: absolute; left: 50%; top: var(--cy); width: 0; height: 0; transform-style: preserve-3d;
        transform:
          translateZ(calc(var(--a, 0) * var(--za) + var(--b, 0) * var(--zb)))
          rotateX(calc(-7deg + var(--py, 0) * -2.5deg))
          rotateY(calc(var(--spin0) + var(--a, 0) * var(--sa) + var(--b, 0) * var(--sb)
                       + var(--j, 0) * var(--sj) + var(--px, 0) * 3deg));
      }
      .ch-slot {
        position: absolute; left: 0; top: 0; width: 0; height: 0; transform-style: preserve-3d;
        transform: rotateY(var(--ang)) translateZ(calc(var(--R) * var(--rm, 1) * -1)) translateY(var(--y, 0px));
      }
      /* backface hidden = panels on the near side of the ring simply vanish */
      .ch-bob {
        position: absolute; width: var(--cw); height: var(--chh);
        left: calc(var(--cw) / -2); top: calc(var(--chh) / -2);
        -webkit-backface-visibility: hidden; backface-visibility: hidden;
        opacity: calc(1 - var(--a, 0) * 0.78 + var(--b, 0) * var(--rb));
        animation: chBob 7s ease-in-out infinite alternate; animation-delay: var(--d, 0s);
      }
      @keyframes chBob { from { transform: translateY(-7px); } to { transform: translateY(7px); } }
      main[data-act="1"] .ch-card { pointer-events: none; }

      /* glass without backdrop-filter (that breaks inside 3D): layered gradients instead */
      .ch-card {
        position: absolute; inset: 0; overflow: hidden; cursor: pointer; pointer-events: auto;
        border-radius: 22px; padding: clamp(10px, 1.1vw, 16px); text-align: left;
        background:
          linear-gradient(135deg, rgba(167,139,250,0.3), rgba(99,102,241,0.12) 46%, rgba(56,189,248,0.16)),
          rgba(14, 12, 48, 0.55);
        box-shadow:
          inset 0 1px 0 rgba(255,255,255,0.35),
          inset 0 0 0 1px rgba(196,181,253,0.28),
          inset 0 -30px 60px -40px rgba(125,211,252,0.35),
          0 30px 80px -30px rgba(10,6,40,0.9),
          0 0 40px -12px rgba(129,140,248,0.45);
        transition: transform 0.45s cubic-bezier(.22,1,.36,1), box-shadow 0.45s;
      }
      .ch-card.ch-indigo {
        background:
          linear-gradient(135deg, rgba(129,140,248,0.34), rgba(76,29,149,0.16) 46%, rgba(167,139,250,0.16)),
          rgba(18, 10, 50, 0.6);
      }
      /* fake curvature: dark edge on the left, cool light on the right, gloss on top */
      .ch-card::before {
        content: ""; position: absolute; inset: 0; pointer-events: none;
        background: linear-gradient(90deg, rgba(4,4,28,0.45), transparent 22%, transparent 78%, rgba(125,211,252,0.14));
      }
      .ch-card::after {
        content: ""; position: absolute; inset: 0; pointer-events: none;
        background: radial-gradient(120% 60% at 12% 0%, rgba(255,255,255,0.2), transparent 55%);
      }
      .ch-card:hover {
        transform: scale(1.06);
        box-shadow:
          inset 0 1px 0 rgba(255,255,255,0.45), inset 0 0 0 1px rgba(125,211,252,0.7),
          inset 0 -30px 60px -40px rgba(125,211,252,0.5),
          0 30px 80px -30px rgba(10,6,40,0.9), 0 0 60px -8px rgba(125,211,252,0.6);
      }
      .ch-card[data-active="true"] {
        transform: scale(1.28);
        box-shadow:
          inset 0 1px 0 rgba(255,255,255,0.5), inset 0 0 0 1px rgba(125,211,252,0.9),
          inset 0 -30px 60px -40px rgba(125,211,252,0.55),
          0 30px 80px -30px rgba(10,6,40,0.9), 0 0 70px -6px rgba(125,211,252,0.75);
      }
      .ch-label {
        position: relative; z-index: 2; display: flex; align-items: center; gap: 7px;
        font: 600 clamp(0.5rem, 0.62vw, 0.62rem) var(--mono); letter-spacing: 0.22em;
        text-transform: uppercase; color: #a5b4fc;
      }
      .ch-label::before {
        content: ""; width: 5px; height: 5px; border-radius: 50%; background: #7dd3fc; box-shadow: 0 0 8px #7dd3fc;
      }
      .ch-body {
        position: relative; z-index: 2; margin-top: 0.55em;
        font-size: clamp(0.62rem, 0.8vw, 0.8rem); line-height: 1.5; color: #dbe4ff;
      }
      .ch-body .fx-chip { padding: 3px 8px; font-size: 0.56rem; }
      .ch-row { display: flex; gap: 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-family: var(--mono); }
      .ch-row b { font-weight: 500; color: #7dd3fc; }
      .ch-year { font: 700 clamp(1.1rem, 2vw, 1.9rem) var(--mono); color: #fff; letter-spacing: -0.02em; }
      .ch-name { margin-top: 2px; color: #c7d2fe; }

      /* ---------- the model in the middle ---------- */
      .world-subject {
        position: absolute; left: 50%; top: 46%; width: min(44vw, 620px); height: 86vh; translate: -50% -50%;
        transform: scale(calc(1 - var(--a, 0) * 0.4 + var(--b, 0) * 0.4));
        opacity: calc((1 - var(--a, 0) * 0.7 + var(--b, 0) * 0.7) * (1 - var(--j, 0) * 5));
        pointer-events: none; will-change: transform, opacity;
      }
      @media (max-width: 1023px) { .world-subject { width: 92vw; height: 62vh; top: 40%; } }

      /* ---------- scroll-in depth for blocks of DOM (bento etc.) ---------- */
      @supports (animation-timeline: view()) {
        @keyframes riseIn {
          from { transform: perspective(1400px) rotateX(12deg) translateY(50px) scale(0.97); opacity: 0; }
          to   { transform: none; opacity: 1; }
        }
        .rise { animation: riseIn linear both; animation-timeline: view(); animation-range: entry 0% entry 65%; }
      }

      @media (prefers-reduced-motion: reduce) {
        .ch-bob, .floor i { animation: none; }
        .world-type, .world-subject, .ch-cyl { transform: none; }
      }
    `}</style>
  );
}