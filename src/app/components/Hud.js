"use client";

/* ====================================================================
   Hud.js — shared "space console" layer used by every page.
   Put this file at:  src/app/components/Hud.js
   ==================================================================== */

import Image from "next/image";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/* ------------------------------------------------------------------ */
/*  Eased programmatic scroll (used by buttons / dots, never by wheel) */
/*  Any wheel, touch or key press hands control straight back.         */
/* ------------------------------------------------------------------ */
let scrollRaf = 0;
let releaseScroll = null;
export function smoothScrollTo(y) {
  if (releaseScroll) releaseScroll();
  const from = window.scrollY;
  const dist = y - from;
  if (Math.abs(dist) < 2) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo({ top: y, behavior: "instant" });
    return;
  }
  const dur = clamp(Math.abs(dist) * 0.9, 900, 1800);
  const t0 = performance.now();
  const release = () => {
    cancelAnimationFrame(scrollRaf);
    window.removeEventListener("wheel", release);
    window.removeEventListener("touchstart", release);
    window.removeEventListener("keydown", release);
    releaseScroll = null;
  };
  releaseScroll = release;
  window.addEventListener("wheel", release, { passive: true });
  window.addEventListener("touchstart", release, { passive: true });
  window.addEventListener("keydown", release);
  const step = (now) => {
    const t = clamp((now - t0) / dur);
    window.scrollTo({ top: from + dist * smoother(t), behavior: "instant" });
    if (t < 1) scrollRaf = requestAnimationFrame(step);
    else release();
  };
  scrollRaf = requestAnimationFrame(step);
}

/* ------------------------------------------------------------------ */
/*  Ready flag (true once the boot sequence has finished)              */
/* ------------------------------------------------------------------ */
export const ReadyContext = createContext(false);

/* ------------------------------------------------------------------ */
/*  useStage – the scroll engine                                       */
/*                                                                     */
/*  Browsers with scroll-driven animations (Chrome, Edge, Safari 26+): */
/*   - section offsets are measured ONLY on resize and written to      */
/*     --t1/--t2/--t3 (px). Fx.js animates the stage from them, so the */
/*     planet is driven by the browser, not by this file.              */
/*   - the scroll handler below does no layout reads and no style      */
/*     writes except the small HUD text and data-act.                  */
/*  Other browsers: the old --p01/--p12/--sp variables are used.       */
/* ------------------------------------------------------------------ */
export function useStage({ onProgress } = {}) {
  const [ready, setReady] = useState(false);
  const mainRef = useRef(null);
  const actRefs = useRef([{ current: null }, { current: null }, { current: null }]).current;
  const progressRef = useRef(onProgress);
  progressRef.current = onProgress;

  const onDone = useCallback(() => setReady(true), []);

  const jump = useCallback(
    (i) => {
      const el = actRefs[i] && actRefs[i].current;
      if (!el) return;
      smoothScrollTo(el.getBoundingClientRect().top + window.scrollY);
    },
    [actRefs]
  );

  // Mouse parallax. The variables are written on the two parallax layers only,
  // NOT on <main>, so a mouse move never restyles the whole page.
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const layers = Array.from(main.querySelectorAll(".parallax-far, .parallax-near"));
    let raf = 0;
    let px = 0;
    let py = 0;
    const apply = () => {
      raf = 0;
      layers.forEach((el) => {
        el.style.setProperty("--px", px.toFixed(3));
        el.style.setProperty("--py", py.toFixed(3));
      });
    };
    const move = (e) => {
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => {
      window.removeEventListener("mousemove", move);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Scroll engine
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const scrollEl = main.querySelector('[data-hud="scroll"]');
    const sectorEl = main.querySelector('[data-hud="sector"]');
    const native =
      typeof CSS !== "undefined" && CSS.supports("animation-timeline: scroll()");

    let t1 = 0;
    let t2 = 0;
    let t3 = 0;
    let max = 1;
    let raf = 0;
    let mraf = 0;
    let lastAct = -1;
    let lastScroll = "";

    // Layout reads happen here, and only here (mount + resize).
    const measure = () => {
      const [r1, r2, r3] = actRefs.map((r) => r.current);
      if (!r1 || !r2 || !r3) return;
      const sy = window.scrollY;
      t1 = r1.getBoundingClientRect().top + sy;
      t2 = r2.getBoundingClientRect().top + sy;
      t3 = r3.getBoundingClientRect().top + sy;
      max = document.documentElement.scrollHeight - window.innerHeight;
      main.style.setProperty("--t1", `${t1.toFixed(1)}px`);
      main.style.setProperty("--t2", `${t2.toFixed(1)}px`);
      main.style.setProperty("--t3", `${t3.toFixed(1)}px`);
    };

    const update = () => {
      raf = 0;
      if (t2 - t1 < 1 || t3 - t2 < 1) return;
      const sy = window.scrollY;
      const p01 = clamp((sy - t1) / (t2 - t1));
      const p12 = clamp((sy - t2) / (t3 - t2));
      const sp = max > 0 ? clamp(sy / max) : 0;

      // Fallback only: browsers without scroll-driven animations
      if (!native) {
        main.style.setProperty("--p01", smoother(p01).toFixed(4));
        main.style.setProperty("--p12", smoother(p12).toFixed(4));
        main.style.setProperty("--sp", sp.toFixed(4));
      }

      const act = p12 > 0.5 ? 2 : p01 > 0.5 ? 1 : 0;
      if (act !== lastAct) {
        lastAct = act;
        main.dataset.act = String(act);
        if (sectorEl) sectorEl.textContent = `0${act + 1}`;
      }
      if (scrollEl) {
        const txt = String(Math.round(sp * 100)).padStart(3, "0");
        if (txt !== lastScroll) {
          lastScroll = txt;
          scrollEl.textContent = txt;
        }
      }
      if (progressRef.current) progressRef.current({ p01, p12, sp, act });
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const remeasure = () => {
      if (mraf) return;
      mraf = requestAnimationFrame(() => {
        mraf = 0;
        measure();
        update();
      });
    };

    measure();
    update();

    const ro = new ResizeObserver(remeasure);
    ro.observe(main);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("load", remeasure);
    // fonts / images can nudge the layout after first paint
    const late = setTimeout(remeasure, 1200);

    return () => {
      clearTimeout(late);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("load", remeasure);
      if (raf) cancelAnimationFrame(raf);
      if (mraf) cancelAnimationFrame(mraf);
    };
  }, [actRefs]);

  // Reveal elements as they scroll into view (starts after the boot sequence)
  useEffect(() => {
    if (!ready) return;
    const root = mainRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    root.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ready]);

  return { ready, onDone, mainRef, actRefs, jump };
}

/* ------------------------------------------------------------------ */
/*  Boot sequence (full on first visit, a quick wipe afterwards)       */
/* ------------------------------------------------------------------ */
const BOOT = [
  "initialising portfolio kernel",
  "mounting /home/tanisha",
  "linking orbital interface",
  "calibrating star field",
  "session ready",
];

export function BootOverlay({ onDone }) {
  const [n, setN] = useState(0);
  const [phase, setPhase] = useState("boot"); // boot | wipe | gone

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("orbit-booted") === "1";
    } catch {
      /* storage unavailable */
    }
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));

    if (seen) {
      at(80, () => setPhase("wipe"));
      at(330, onDone);
      at(1100, () => setPhase("gone"));
    } else {
      BOOT.forEach((_, i) => at(260 + i * 240, () => setN(i + 1)));
      const end = 260 + BOOT.length * 240 + 280;
      at(end, () => {
        try {
          sessionStorage.setItem("orbit-booted", "1");
        } catch {
          /* ignore */
        }
        setPhase("wipe");
      });
      at(end + 250, onDone);
      at(end + 1100, () => setPhase("gone"));
    }
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  if (phase === "gone") return null;

  const out = phase !== "boot";
  return (
    <div className="intro-overlay" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className={`intro-bar ${out ? "go" : ""}`}
          style={{ animationDelay: `${i * 0.08}s` }}
        />
      ))}
      <div className={`boot-term ${out ? "off" : ""}`}>
        <div className="boot-title">ORBIT-SH 1.0 // TANISHA SONKAR</div>
        {BOOT.slice(0, n).map((l) => (
          <div key={l}>
            <span className="text-emerald-400">[ OK ]</span> {l}
          </div>
        ))}
        <div className="boot-bar">
          <i style={{ width: `${(n / BOOT.length) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  HUD layer: grid, scan line, brackets, scroll rail, telemetry       */
/* ------------------------------------------------------------------ */
export function HudLayer({ total = 3 }) {
  const clockRef = useRef(null);
  const cursorRef = useRef(null);

  useEffect(() => {
    const tick = () => {
      if (clockRef.current) {
        clockRef.current.textContent = new Date().toLocaleTimeString("en-GB", { hour12: false });
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    let raf = 0;
    let lx = 0;
    let ly = 0;
    const paint = () => {
      raf = 0;
      if (cursorRef.current) {
        cursorRef.current.textContent = `X${String(lx).padStart(4, "0")} Y${String(ly).padStart(
          4,
          "0"
        )}`;
      }
    };
    const move = (e) => {
      lx = e.clientX;
      ly = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => {
      clearInterval(id);
      window.removeEventListener("mousemove", move);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div className="scroll-progress" />
      <div className="hud-layer" aria-hidden="true">
        <div className="hud-grid" />
        <div className="scan-line" />
        <div className="corner-bracket tl" />
        <div className="corner-bracket tr" />
        <div className="corner-bracket bl" />
        <div className="corner-bracket br" />

        <div className="hud-rail">
          <div className="hud-ticks" />
          <div className="hud-marker" />
        </div>

        <div className="hud-bar hud-bar-l">
          <span className="hud-led" /> SYS ONLINE <i>{"//"}</i> SECTOR <b data-hud="sector">01</b>/
          {String(total).padStart(2, "0")} <i>{"//"}</i> SCROLL <b data-hud="scroll">000</b>%
        </div>
        <div className="hud-bar hud-bar-r">
          LOCAL <b ref={clockRef}>--:--:--</b> <i>{"//"}</i> <b ref={cursorRef}>X0000 Y0000</b>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Side navigation – active state is driven by <main data-act>        */
/* ------------------------------------------------------------------ */
export function ActNav({ labels, onJump }) {
  return (
    <nav aria-label="sections" className="act-nav">
      {labels.map((label, i) => (
        <button
          key={label}
          type="button"
          data-i={i}
          onClick={() => onJump(i)}
          aria-label={`Go to ${label}`}
          className="act-btn"
        >
          <span className="act-label">{label}</span>
          <span className="act-dot" />
        </button>
      ))}
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/*  Fixed background (drifts opposite the mouse for depth)             */
/* ------------------------------------------------------------------ */
export function Backdrop({ image, children }) {
  return (
    <>
      <div className="fixed inset-0 z-[-20] overflow-hidden">
        <div className="parallax-far absolute inset-0">
          {children}
          <Image src={image} alt="background-image" fill className="object-cover object-center" />
        </div>
      </div>
      <div
        className="pointer-events-none fixed inset-0 z-[-1]"
        style={{
          background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,8,20,0.7) 100%)",
        }}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Decorative pieces                                                  */
/* ------------------------------------------------------------------ */
export function Particles() {
  const [list, setList] = useState([]);
  useEffect(() => {
    setList(
      Array.from({ length: 18 }, () => ({
        delay: Math.random() * 6,
        x: Math.random() * 100,
        size: Math.random() * 3 + 1,
        dur: 8 + Math.random() * 12,
      }))
    );
  }, []);
  return list.map((p, i) => (
    <span
      key={i}
      className="particle"
      style={{
        left: `${p.x}%`,
        width: p.size,
        height: p.size,
        animationDelay: `${p.delay}s`,
        animationDuration: `${p.dur}s`,
      }}
    />
  ));
}

export function CursorGlow() {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      raf = 0;
      if (ref.current) ref.current.style.transform = `translate3d(${x - 200}px, ${y - 200}px, 0)`;
    };
    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => {
      window.removeEventListener("mousemove", move);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return <div ref={ref} className="cursor-glow" />;
}

// A targeting ring that trails the cursor and locks bigger on interactive things
export function Reticle() {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = ref.current;
    if (!el) return;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    const loop = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = Math.abs(tx - x) > 0.2 || Math.abs(ty - y) > 0.2 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e) => {
      if (!el.classList.contains("on")) {
        x = e.clientX;
        y = e.clientY;
        el.classList.add("on");
      }
      tx = e.clientX;
      ty = e.clientY;
      const hot =
        e.target instanceof Element &&
        !!e.target.closest("a, button, input, textarea, [role='button']");
      el.classList.toggle("hot", hot);
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const leave = () => el.classList.remove("on");
    window.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", leave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div ref={ref} className="reticle" aria-hidden="true">
      <div className="reticle-ring" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Text helpers                                                       */
/* ------------------------------------------------------------------ */
export function PromptLine({ cmd, className = "" }) {
  return (
    <div className={`font-mono text-xs tracking-[0.15em] sm:text-sm ${className}`}>
      <span className="text-emerald-300">tanisha</span>
      <span className="text-slate-500">@</span>
      <span className="text-sky-300">orbit</span>
      <span className="text-slate-500">:~$ </span>
      <span className="text-slate-200">{cmd}</span>
      <span className="cursor-blink text-sky-200">▍</span>
    </div>
  );
}

export function Typewriter({ phrases }) {
  const [text, setText] = useState("");
  useEffect(() => {
    let i = 0;
    let j = 0;
    let deleting = false;
    let t;
    const tick = () => {
      const full = phrases[i];
      j += deleting ? -1 : 1;
      setText(full.slice(0, j));
      let delay = deleting ? 35 : 75;
      if (!deleting && j === full.length) {
        deleting = true;
        delay = 1500;
      } else if (deleting && j === 0) {
        deleting = false;
        i = (i + 1) % phrases.length;
        delay = 350;
      }
      t = setTimeout(tick, delay);
    };
    t = setTimeout(tick, 1600);
    return () => clearTimeout(t);
  }, [phrases]);

  return (
    <span className="text-sky-300">
      {text}
      <span className="cursor-blink text-sky-200">▍</span>
    </span>
  );
}

// Text that "decodes" from random glyphs when it first scrolls into view.
// glitch = adds an occasional chromatic glitch flicker afterwards.
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$<>/";
export function Scramble({ text, glitch = false, className = "", duration = 1000 }) {
  const ready = useContext(ReadyContext);
  const ref = useRef(null);
  const [out, setOut] = useState(text);
  const played = useRef(false);

  useEffect(() => {
    if (!ready || played.current) return;
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      played.current = true;
      return;
    }
    let raf = 0;
    const play = () => {
      const t0 = performance.now();
      let lastTick = 0;
      const frame = (now) => {
        const p = clamp((now - t0) / duration);
        if (now - lastTick > 40 || p >= 1) {
          lastTick = now;
          if (p >= 1) {
            played.current = true;
            setOut(text);
          } else {
            const shown = Math.floor(p * text.length);
            let s = "";
            for (let i = 0; i < text.length; i++) {
              const ch = text[i];
              s +=
                i < shown || !/[A-Za-z0-9]/.test(ch)
                  ? ch
                  : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            }
            setOut(s);
          }
        }
        if (p < 1) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting) {
          io.disconnect();
          play();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ready, text, duration]);

  return (
    <span ref={ref} className={`${glitch ? "glitch" : ""} ${className}`} data-text={text}>
      {out}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  3D tilt wrapper – follows the mouse with a soft glare              */
/* ------------------------------------------------------------------ */
export function Tilt({ children, max = 5, className = "" }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * max * 2}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * max * 2}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div className={`tilt-wrap ${className}`} onMouseMove={onMove} onMouseLeave={onLeave}>
      <div ref={ref} className="tilt-card">
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared styles                                                      */
/* ------------------------------------------------------------------ */
const ACT_ACTIVE = (suffix) =>
  [0, 1, 2].map((i) => `main[data-act="${i}"] .act-btn[data-i="${i}"] ${suffix}`).join(",\n");

export function HudStyles() {
  return (
    <style>{`
      :root {
        --space: #000814;
        --accent: #7dd3fc;
        --accent2: #818cf8;
      }

      /* ---------- ambient ---------- */
      .cursor-glow {
        position: fixed; top: 0; left: 0;
        width: 400px; height: 400px; border-radius: 50%;
        background: radial-gradient(circle, rgba(125,211,252,0.12) 0%, transparent 70%);
        pointer-events: none; z-index: 1;
        transition: transform 0.12s ease-out; will-change: transform;
      }
      .particle {
        position: fixed; border-radius: 50%;
        background: var(--accent); opacity: 0;
        animation: drift linear infinite;
        pointer-events: none; z-index: 0;
        box-shadow: 0 0 6px var(--accent);
      }
      @keyframes drift {
        0%   { transform: translateY(110vh) scale(0); opacity: 0; }
        10%  { opacity: 0.6; }
        90%  { opacity: 0.4; }
        100% { transform: translateY(-10vh) scale(1.4); opacity: 0; }
      }
      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes blink { 50% { opacity: 0; } }
      .cursor-blink { animation: blink 1s steps(1) infinite; }

      /* ---------- HUD layer ---------- */
      .hud-layer { position: fixed; inset: 0; z-index: 20; pointer-events: none; }
      .hud-grid {
        position: absolute; inset: 0; opacity: 0.55;
        background-image:
          linear-gradient(rgba(125,211,252,0.045) 1px, transparent 1px),
          linear-gradient(90deg, rgba(125,211,252,0.045) 1px, transparent 1px);
        background-size: 64px 64px;
        -webkit-mask-image: radial-gradient(ellipse at center, #000 30%, transparent 78%);
        mask-image: radial-gradient(ellipse at center, #000 30%, transparent 78%);
      }
      /* animates transform (compositor) instead of top (layout every frame) */
      .scan-line {
        position: absolute; top: 0; left: 0; right: 0; height: 2px;
        background: linear-gradient(90deg, transparent, var(--accent), transparent);
        animation: scan 6s linear infinite; opacity: 0.3; will-change: transform;
      }
      @keyframes scan {
        from { transform: translateY(-2px); }
        to   { transform: translateY(100vh); }
      }

      .scroll-progress {
        position: fixed; top: 0; left: 0; height: 2px; z-index: 9000;
        width: calc(var(--sp, 0) * 100%);
        background: linear-gradient(90deg, var(--accent2), var(--accent));
        box-shadow: 0 0 10px var(--accent);
        pointer-events: none;
      }

      .corner-bracket {
        position: absolute; width: 60px; height: 60px;
        opacity: 0; transition: opacity 0.6s ease 1.2s;
      }
      .page-ready .corner-bracket { opacity: 0.4; }
      .corner-bracket::before, .corner-bracket::after {
        content: ''; position: absolute; background: var(--accent);
      }
      .corner-bracket::before { top: 0; left: 0; width: 2px; height: 100%; }
      .corner-bracket::after  { top: 0; left: 0; width: 100%; height: 2px; }
      .corner-bracket.tl { top: 16px; left: 16px; }
      .corner-bracket.tr { top: 16px; right: 16px; transform: rotate(90deg); }
      .corner-bracket.bl { bottom: 16px; left: 16px; transform: rotate(270deg); }
      .corner-bracket.br { bottom: 16px; right: 16px; transform: rotate(180deg); }

      /* left scroll rail */
      .hud-rail { position: absolute; left: 22px; top: 24vh; height: 52vh; width: 10px; display: none; }
      @media (min-width: 1024px) { .hud-rail { display: block; } }
      .hud-ticks {
        position: absolute; left: 0; top: 0; bottom: 0; width: 8px;
        background: repeating-linear-gradient(to bottom, rgba(125,211,252,0.35) 0 1px, transparent 1px 13px);
        -webkit-mask-image: linear-gradient(to bottom, transparent, #000 15%, #000 85%, transparent);
        mask-image: linear-gradient(to bottom, transparent, #000 15%, #000 85%, transparent);
      }
      .hud-marker {
        position: absolute; left: 0; width: 18px; height: 2px;
        top: calc(var(--sp, 0) * 100%);
        background: var(--accent); box-shadow: 0 0 10px var(--accent);
      }

      /* bottom telemetry */
      .hud-bar {
        position: absolute; bottom: 24px; display: none; white-space: nowrap;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.62rem; letter-spacing: 0.22em; text-transform: uppercase;
        color: rgba(186,230,253,0.55);
      }
      @media (min-width: 1024px) { .hud-bar { display: block; } }
      .hud-bar-l { left: 96px; }
      .hud-bar-r { right: 96px; }
      .hud-bar b { color: var(--accent); font-weight: 500; }
      .hud-bar i { font-style: normal; color: rgba(148,163,184,0.5); margin: 0 4px; }
      .hud-led {
        display: inline-block; width: 6px; height: 6px; border-radius: 50%;
        background: #34d399; box-shadow: 0 0 8px #34d399;
        animation: ledPulse 1.8s ease-in-out infinite; margin-right: 4px; vertical-align: 1px;
      }
      @keyframes ledPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }

      /* corner ticks for panels (host must already be positioned) */
      .hud-corners::before {
        content: ""; position: absolute; inset: 0; z-index: 6; pointer-events: none; opacity: 0.9;
        background:
          linear-gradient(var(--accent), var(--accent)) top left / 14px 1.5px no-repeat,
          linear-gradient(var(--accent), var(--accent)) top left / 1.5px 14px no-repeat,
          linear-gradient(var(--accent), var(--accent)) top right / 14px 1.5px no-repeat,
          linear-gradient(var(--accent), var(--accent)) top right / 1.5px 14px no-repeat,
          linear-gradient(var(--accent), var(--accent)) bottom left / 14px 1.5px no-repeat,
          linear-gradient(var(--accent), var(--accent)) bottom left / 1.5px 14px no-repeat,
          linear-gradient(var(--accent), var(--accent)) bottom right / 14px 1.5px no-repeat,
          linear-gradient(var(--accent), var(--accent)) bottom right / 1.5px 14px no-repeat;
      }

      .h-rule {
        width: 0; height: 1px;
        background: linear-gradient(90deg, var(--accent), transparent);
        transition: width 1.2s cubic-bezier(.22,1,.36,1) 0.7s;
        pointer-events: none;
      }
      .page-ready .h-rule { width: 100%; }

      /* ---------- reticle cursor ---------- */
      .reticle {
        position: fixed; top: 0; left: 0; z-index: 9990; pointer-events: none;
        opacity: 0; transition: opacity 0.3s; will-change: transform;
      }
      .reticle.on { opacity: 1; }
      .reticle-ring {
        position: absolute; width: 34px; height: 34px; margin: -17px 0 0 -17px;
        border: 1px solid rgba(125,211,252,0.55); border-radius: 50%;
        transition: width .25s, height .25s, margin .25s, border-color .25s;
      }
      .reticle-ring::before, .reticle-ring::after {
        content: ""; position: absolute; background: rgba(125,211,252,0.8);
      }
      .reticle-ring::before { left: 50%; top: -5px; width: 1px; height: 8px; }
      .reticle-ring::after  { top: 50%; left: -5px; height: 1px; width: 8px; }
      .reticle.hot .reticle-ring {
        width: 54px; height: 54px; margin: -27px 0 0 -27px;
        border-style: dashed; border-color: rgba(129,140,248,0.95);
        animation: spin 6s linear infinite;
      }

      /* ---------- boot overlay ---------- */
      .intro-overlay { position: fixed; inset: 0; z-index: 9999; pointer-events: none; }
      .intro-bar {
        position: absolute; left: 0; right: 0; height: 20%;
        background: #000814; transform-origin: top center;
      }
      .intro-bar.go { animation: barWipe 0.6s cubic-bezier(.76,0,.24,1) forwards; }
      .intro-bar:nth-child(1) { top: 0%; }
      .intro-bar:nth-child(2) { top: 20%; }
      .intro-bar:nth-child(3) { top: 40%; }
      .intro-bar:nth-child(4) { top: 60%; }
      .intro-bar:nth-child(5) { top: 80%; }
      @keyframes barWipe { 0% { transform: scaleY(1); } 100% { transform: scaleY(0); } }
      .boot-term {
        position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
        width: min(560px, 88vw); font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.85rem; line-height: 1.9; color: #94a3b8; transition: opacity 0.3s;
      }
      .boot-term.off { opacity: 0; }
      .boot-title { color: #e2e8f0; letter-spacing: 0.3em; font-size: 0.7rem; margin-bottom: 10px; }
      .boot-bar { margin-top: 14px; height: 3px; background: rgba(125,211,252,0.15); overflow: hidden; }
      .boot-bar > i {
        display: block; height: 100%; transition: width 0.22s ease-out;
        background: linear-gradient(90deg, #818cf8, #7dd3fc); box-shadow: 0 0 10px #7dd3fc;
      }

      /* ---------- scroll reveal ---------- */
      .reveal {
        opacity: 0; transform: translateY(34px);
        transition:
          opacity 0.9s cubic-bezier(.22,1,.36,1) calc(var(--i, 0) * 110ms),
          transform 0.9s cubic-bezier(.22,1,.36,1) calc(var(--i, 0) * 110ms);
      }
      .reveal.in { opacity: 1; transform: none; }

      .nav-anim { animation: none; }
      .page-ready .nav-anim { animation: slideDown 0.7s 0s cubic-bezier(.22,1,.36,1) both; }
      .page-ready .footer-anim { animation: slideUp 0.7s 0.3s cubic-bezier(.22,1,.36,1) both; }
      @keyframes slideUp   { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: none; } }
      @keyframes slideDown { from { opacity: 0; transform: translateY(-24px); } to { opacity: 1; transform: none; } }

      /* ---------- mouse parallax ---------- */
      .parallax-far {
        transform: translate3d(calc(var(--px, 0) * -10px), calc(var(--py, 0) * -8px), 0) scale(1.06);
        transition: transform 0.4s ease-out;
      }
      .parallax-near {
        transform: translate3d(calc(var(--px, 0) * 14px), calc(var(--py, 0) * 10px), 0);
        transition: transform 0.3s ease-out;
      }

      /* ---------- the stage ----------
         Browsers with scroll-driven animations: Fx.js animates this element.
         Everything below is the fallback (variables written by useStage).
         --y3 / --s3 are set per page on <main> and control act 3. */
      .planet-stage {
        position: fixed; top: 0; right: 0; width: 55vw; height: 100vh; z-index: 5;
        transform:
          translate3d(calc(var(--p01, 0) * -22.5vw), calc(var(--p12, 0) * var(--y3, 13vh)), 0)
          scale(calc(1 + var(--p01, 0) * 0.5 - var(--p12, 0) * var(--s3, 0.67)));
        opacity: calc(1 - var(--p01, 0) * 0.72 + var(--p12, 0) * 0.72);
        will-change: transform, opacity;
      }
      main[data-act="1"] .planet-stage { pointer-events: none; }
      @media (max-width: 1023px) {
        .planet-stage { width: 100vw; transform: none !important; opacity: 0.35 !important; }
      }

      .orbit-scene {
        position: absolute; inset: 0; pointer-events: none; z-index: 0;
        perspective: 900px; display: flex; align-items: center; justify-content: center;
      }
      .orbit-ring {
        position: absolute; width: 78%; aspect-ratio: 1; border-radius: 50%;
        border: 1px solid rgba(125,211,252,0.28);
        box-shadow: 0 0 30px rgba(125,211,252,0.10), inset 0 0 30px rgba(125,211,252,0.06);
        animation: ringSpin 22s linear infinite;
      }
      .orbit-ring::before {
        content: ''; position: absolute; top: -4px; left: 50%;
        width: 8px; height: 8px; border-radius: 50%; transform: translateX(-50%);
        background: var(--accent); box-shadow: 0 0 14px var(--accent);
      }
      .orbit-ring-2 {
        width: 100%; border-color: rgba(129,140,248,0.22);
        animation-name: ringSpin2; animation-duration: 36s;
      }
      .orbit-ring-2::before { background: var(--accent2); box-shadow: 0 0 14px var(--accent2); }
      @keyframes ringSpin  { from { transform: rotateX(72deg) rotateZ(0deg); } to { transform: rotateX(72deg) rotateZ(360deg); } }
      @keyframes ringSpin2 { from { transform: rotateX(62deg) rotateY(-18deg) rotateZ(360deg); } to { transform: rotateX(62deg) rotateY(-18deg) rotateZ(0deg); } }
      /* static glow (was an animated box-shadow, which repaints every frame) */
      .pulse-aura {
        position: absolute; inset: 15%; border-radius: 50%;
        box-shadow: 0 0 90px 24px rgba(125,211,252,0.06);
        pointer-events: none; z-index: 0;
      }

      /* ---------- side dots (active state from <main data-act>) ---------- */
      .act-nav {
        position: fixed; right: 16px; top: 50%; transform: translateY(-50%); z-index: 60;
        display: none; flex-direction: column; align-items: flex-end; gap: 16px;
      }
      @media (min-width: 768px) { .act-nav { display: flex; } }
      .act-btn { display: flex; align-items: center; gap: 12px; cursor: pointer; }
      .act-label {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.62rem; letter-spacing: 0.3em; color: #94a3b8;
        opacity: 0; transition: opacity .25s, color .25s;
      }
      .act-dot {
        display: block; width: 8px; height: 8px; background: #64748b;
        transform: rotate(45deg); transition: all .25s;
      }
      .act-btn:hover .act-label { opacity: 1; }
      .act-btn:hover .act-dot { background: #bae6fd; }
      ${ACT_ACTIVE(".act-label")} { opacity: 1; color: #bae6fd; }
      ${ACT_ACTIVE(".act-dot")} { width: 12px; height: 12px; background: #7dd3fc; box-shadow: 0 0 12px #7dd3fc; }

      /* ---------- glitch headline ---------- */
      .glitch { position: relative; display: inline-block; }
      .glitch::before, .glitch::after {
        content: attr(data-text); position: absolute; left: 0; top: 0; width: 100%; height: 100%;
        pointer-events: none; opacity: 0;
      }
      .glitch::before { color: #7dd3fc; animation: glitchA 8s steps(1) infinite; }
      .glitch::after  { color: #f0abfc; animation: glitchB 8s steps(1) infinite; }
      @keyframes glitchA {
        0%, 100% { opacity: 0; }
        92% { opacity: .85; transform: translate(-3px, 1px); clip-path: inset(8% 0 58% 0); }
        94% { opacity: .85; transform: translate(3px, -1px); clip-path: inset(62% 0 6% 0); }
        96% { opacity: 0; }
      }
      @keyframes glitchB {
        0%, 100% { opacity: 0; }
        93% { opacity: .7; transform: translate(3px, 0); clip-path: inset(30% 0 40% 0); }
        95% { opacity: .7; transform: translate(-3px, 1px); clip-path: inset(70% 0 4% 0); }
        97% { opacity: 0; }
      }

      /* ---------- scroll cue ---------- */
      .scroll-cue { animation: cueBob 1.8s ease-in-out infinite; }
      @keyframes cueBob { 0%,100% { transform: translateY(0); opacity: .55; } 50% { transform: translateY(7px); opacity: 1; } }
      .mouse-icon {
        width: 22px; height: 36px; border-radius: 12px;
        border: 1.5px solid rgba(186,230,253,0.7); position: relative; display: block;
      }
      .mouse-icon::after {
        content: ""; position: absolute; left: 50%; top: 7px; width: 3px; height: 7px; margin-left: -1.5px;
        border-radius: 2px; background: rgba(186,230,253,0.9);
        animation: wheel 1.6s ease-in-out infinite;
      }
      @keyframes wheel { 0% { opacity: 0; transform: translateY(0); } 40% { opacity: 1; } 100% { opacity: 0; transform: translateY(10px); } }

      /* ---------- terminal window + tilt ---------- */
      .term-window { position: relative; }
      .term-window::after {
        content: ""; position: absolute; inset: 0; pointer-events: none;
        background: repeating-linear-gradient(180deg, rgba(255,255,255,0.018) 0, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 3px);
      }
      .tilt-wrap { perspective: 1200px; }
      .tilt-card {
        position: relative; border-radius: 0.5rem;
        transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
        transition: transform 0.18s ease-out; will-change: transform;
      }
      .tilt-card::after {
        content: ""; position: absolute; inset: 0; border-radius: 0.5rem;
        pointer-events: none; z-index: 5;
        background: radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgba(125,211,252,0.12), transparent 45%);
      }

      @media (prefers-reduced-motion: reduce) {
        .orbit-ring, .orbit-ring-2, .particle, .scan-line, .scroll-cue,
        .mouse-icon::after, .glitch::before, .glitch::after, .hud-led, .reticle.hot .reticle-ring { animation: none; }
        .parallax-far, .parallax-near, .tilt-card { transform: none; transition: none; }
        .reveal { opacity: 1; transform: none; transition: none; }
      }
    `}</style>
  );
}