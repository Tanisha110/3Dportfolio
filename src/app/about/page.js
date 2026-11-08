"use client";

/* ====================================================================
   ABOUT  —  src/app/about/page.js
   Needs: components/World.js, components/fix.js, components/Hud.js,
          components/about/index.js (your About content as glass tiles)

     Act 1  INTRO    the astronaut inside a ring of glass screens
     Act 2  STORY    the world backs off; your About tiles take over
     Act 3  JOURNEY  a tall, scroll-pinned stage. Scrolling turns the ring
                     to each chapter in turn. Click a chapter (or its
                     glass screen) to travel straight to it.
   ==================================================================== */

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import pkalast from "../../../public/background/pkalast.png";
import NavBar from "../components/navigation/Navbar";
import Footer from "../components/navigation/Footer";
import ClientOnly from "../components/ClientOnly";
import AboutDetails from "../components/about";
import {
  ActNav,
  Backdrop,
  BootOverlay,
  HudStyles,
  PromptLine,
  ReadyContext,
  Typewriter,
  useStage,
} from "../components/Hud";
import { Aurora, FxStyles, GridLines, Marks, Panel, Progress, Slam, Swatches } from "../components/fix";
import { World, WorldStyles, SectionHead, useWorld, useJourney } from "../components/world";

const Starsbg = dynamic(() => import("../components/Starsbg"), { ssr: false });
const RenderModel = dynamic(() => import("../components/RenderModel"), { ssr: false });
const Astronaut = dynamic(() => import("../components/models/Little_mrastronaut"), {
  ssr: false,
});

/* ------------------------------------------------------------------ */
/*  Content – edit these in one place                                  */
/* ------------------------------------------------------------------ */
const PROFILE = {
  resume:
    "https://drive.google.com/file/d/1JCBSCXMC4K7a-biOwMsQUrz7xtfxi-cJ/view?usp=drive_link",
  intro:
    "Electrical Engineering student at IIT Jodhpur. I build ML systems, full-stack dashboards and blockchain integrations, and design the visuals for campus fests.",
};

const TYPED_PHRASES = [
  "an Electrical Engineering student",
  "a software developer",
  "a blockchain intern",
  "a design lead",
];

// [label on the screen, name]
const TIMELINE = [
  ["2023", "IIT Jodhpur begins"],
  ["2025", "ML + full-stack builds"],
  ["2025–26", "Design lead, two fests"],
  ["2026", "BNY blockchain intern"],
];

const ACTS = ["INTRO", "STORY", "JOURNEY"];

/* ------------------------------------------------------------------ */
/*  The ring: 6 screens, 60 degrees apart.                             */
/*  Four are the timeline stops, two are shortcuts.                    */
/*  Stops sit at 0, -60, -120 ... so later ones arrive from the right. */
/* ------------------------------------------------------------------ */
const STEP = 60;
const Y_OFFSETS = [0, -14, 12, -8];

const YEAR_ITEMS = TIMELINE.map(([year, label], i) => ({
  key: `y${i}`,
  ang: -STEP * i,
  y: Y_OFFSETS[i],
  tone: i % 2 ? "indigo" : undefined,
  label: `Chapter 0${i + 1}`,
  body: (
    <>
      <div className="ch-year">{year}</div>
      <div className="ch-name">{label}</div>
    </>
  ),
}));

const SHORTCUT = (key, ang, label, title, sub, go, extra = {}) => ({
  key,
  ang,
  label,
  go,
  body: (
    <>
      <div className="ch-title">{title}</div>
      <div className="ch-name">{sub}</div>
    </>
  ),
  ...extra,
});

const ITEMS = [
  ...YEAR_ITEMS,
  SHORTCUT("resume", STEP, "Resume", "The full picture", "Open in a new tab", "resume", { y: -10 }),
  SHORTCUT("projects", STEP * 2, "Projects", "See what I built", "Go to /projects", "projects", {
    tone: "indigo",
    y: 12,
  }),
];

/* How the ring turns (degrees). When the journey begins, the first stop faces
   the camera at 34 deg; each STEP of extra spin brings the next one there. */
const WORLD_VARS = {
  "--spin0": "20deg",
  "--sa": "-35deg",
  "--sb": "49deg", // 34 - (20 - 35)
  "--sj": `${STEP * (TIMELINE.length - 1)}deg`,
  "--rb": 0.95,
  // the astronaut sits high inside its canvas, so its box is placed lower than the planet's
  "--d-sy": "61%",
  "--d-sh": "72vh",
  "--d-cy": "50%",
  "--m-sy": "37%",
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function About() {
  const router = useRouter();
  const { ref: worldRef, onProgress } = useWorld();
  const { ready, onDone, mainRef, actRefs, jump } = useStage({ onProgress });
  const { active, goTo } = useJourney(worldRef, actRefs[2], TIMELINE.length);

  // before the journey starts, show the first stop in the readout
  const cur = active < 0 ? 0 : active;
  const [year, label] = TIMELINE[cur];

  const onPick = (i, it) => {
    if (i < TIMELINE.length) return goTo(i);
    if (it.go === "resume") return window.open(PROFILE.resume, "_blank", "noopener,noreferrer");
    if (it.go === "projects") return router.push("/projects");
  };

  return (
    <>
      <HudStyles />
      <FxStyles />
      <WorldStyles />
      <style>{`
        .hero-wash {
          position: absolute; inset: auto 0 0 0; height: 46vh; pointer-events: none;
          background: linear-gradient(180deg, transparent, rgba(0, 8, 20, 0.55) 70%);
        }

        /* journey list rows */
        .jr-row {
          display: flex; align-items: center; gap: 14px; width: 100%;
          padding: 10px 10px; border-radius: 10px; text-align: left; color: #94a3b8;
          font: 0.8rem ui-monospace, SFMono-Regular, Menlo, monospace;
          box-shadow: inset 2px 0 0 transparent;
          transition: background .25s, color .25s, box-shadow .25s;
        }
        .jr-row > span:first-child { color: rgba(125,211,252,0.6); }
        .jr-row > span:nth-child(2) { flex: 1; min-width: 0; }
        .jr-row > span:last-child { color: #7dd3fc; opacity: 0; transition: opacity .25s; }
        .jr-row:hover { background: rgba(125,211,252,0.08); color: #e2e8f0; }
        .jr-row[data-on="true"] { background: rgba(125,211,252,0.12); color: #fff; box-shadow: inset 2px 0 0 #7dd3fc; }
        .jr-row[data-on="true"] > span:first-child { color: #e0f2fe; }
        .jr-row[data-on="true"] > span:last-child { opacity: 1; }

        .jr-year { color: #7dd3fc; text-shadow: 0 0 40px rgba(125,211,252,0.35); }
        .jr-dot {
          padding: 8px 0; border-radius: 10px; font: 0.7rem ui-monospace, SFMono-Regular, Menlo, monospace;
          letter-spacing: 0.08em; color: #94a3b8; background: rgba(255,255,255,0.04);
          transition: background .25s, color .25s;
        }
        .jr-dot[data-on="true"] { background: rgba(125,211,252,0.18); color: #fff; }
      `}</style>

      <ReadyContext.Provider value={ready}>
        <BootOverlay onDone={onDone} />

        {/* overflow-x is "clip" (not "hidden") so the sticky navbar keeps working */}
        <main
          ref={mainRef}
          data-act="0"
          style={{ overflowX: "clip" }}
          className={`relative flex min-h-[100svh] flex-col items-center justify-between ${
            ready ? "page-ready" : ""
          }`}
        >
          <Progress />
          <ActNav labels={ACTS} onJump={jump} />

          <Aurora />
          <GridLines />
          <Marks label="About — Tanisha Sonkar — 2026" />
          <Backdrop image={pkalast}>
            <ClientOnly>
              <Starsbg />
            </ClientOnly>
          </Backdrop>

          {/* Floating glass navbar */}
          <div className="sticky top-3 z-50 w-[calc(100%-var(--m)*2)] max-w-[1400px]">
            <div className="fx-nav">
              <NavBar />
            </div>
          </div>

          {/* =========================== THE WORLD =========================== */}
          <World
            worldRef={worldRef}
            items={ITEMS}
            active={active}
            onPick={onPick}
            vars={WORLD_VARS}
            type={
              <>
                <div className="world-kicker">About · Sonkar</div>
                <h1 className="giant special-gothic">
                  <span className="sr-only">Tanisha Sonkar</span>
                  <Slam text="TANISHA" trigger="ready" delay={250} />
                </h1>
              </>
            }
            subject={
              <div className="relative flex h-full w-full items-center justify-center">
                <ClientOnly>
                  <RenderModel>
                    <Astronaut />
                  </RenderModel>
                </ClientOnly>
              </div>
            }
          />

          {/* ============================ ACT 1: INTRO ============================ */}
          <section
            ref={actRefs[0]}
            className="pointer-events-none relative z-10 flex min-h-[100svh] w-full items-end px-[var(--m)] pb-[12vh] lg:pb-[11vh]"
          >
            <div className="hero-wash" />

            <div className="relative grid w-full items-end gap-8 lg:grid-cols-[minmax(24rem,1fr)_auto_1fr]">
              <div className="max-w-sm">
                <div className="reveal pointer-events-auto" style={{ "--i": 0 }}>
                  <PromptLine cmd="whoami" className="!tracking-[0.05em]" />
                </div>
                <p className="reveal mt-4 font-mono text-lg text-slate-200 sm:text-xl" style={{ "--i": 1 }}>
                  I am <Typewriter phrases={TYPED_PHRASES} />
                </p>
                <p
                  className="reveal mt-4 font-serif text-sm leading-relaxed text-slate-300/85 sm:text-base"
                  style={{ "--i": 2 }}
                >
                  {PROFILE.intro}
                </p>
                <div className="fx-tools reveal mt-5" style={{ "--i": 3 }}>
                  <span>Figma</span>
                  <span>Illustrator</span>
                  <span>DaVinci</span>
                  <Swatches />
                </div>
              </div>

              <div
                className="reveal pointer-events-auto flex flex-wrap items-center justify-start gap-4 lg:justify-center"
                style={{ "--i": 3 }}
              >
                <button type="button" onClick={() => jump(1)} className="fx-btn fx-btn-primary">
                  My Story
                </button>
                <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="fx-btn fx-btn-soft">
                  Resume
                </a>
              </div>

            </div>

            <div className="fx-out-4 pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 lg:block">
              <button
                type="button"
                onClick={() => jump(1)}
                aria-label="Scroll down"
                className="scroll-cue pointer-events-auto flex flex-col items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.4em] text-sky-200/80"
              >
                <span className="mouse-icon" />
                scroll
              </button>
            </div>
          </section>

          {/* ======================= ACT 2: STORY (12-col bento) ======================= */}
          <section
            ref={actRefs[1]}
            className="pointer-events-none relative z-10 flex min-h-[100svh] w-full items-center justify-center px-[var(--m)] py-24"
          >
            <div className="mx-auto w-full max-w-[1280px]">
              <SectionHead
                n="02"
                label="Dossier"
                aside="About / Skills / Experience"
                lines={["Who's behind", "the code"]}
              >
                The short version, straight from the source.
              </SectionHead>

              <div className="mt-10">
                <AboutDetails />
              </div>
            </div>
          </section>

          {/* ================= ACT 3: JOURNEY (tall, scroll-pinned) =================
              The section is 420vh tall; its content is pinned to the screen.
              Scrolling through it turns the ring one stop per year. */}
          <section ref={actRefs[2]} className="pointer-events-none relative z-10 h-[340vh] w-full">
            <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between px-[var(--m)] pb-8 pt-28">
              <div className="mx-auto w-full max-w-[1280px]">
                <SectionHead
                  n="03"
                  label="Journey"
                  aside="Scroll to travel"
                  lines={["The road", "so far"]}
                >
                  Four chapters so far. Scroll, or pick one.
                </SectionHead>
              </div>

              <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="reveal pointer-events-auto flex flex-wrap gap-3" style={{ "--i": 1 }}>
                  <Link href="/" className="fx-btn fx-btn-ghost">
                    ← Home
                  </Link>
                  <Link href="/projects" className="fx-btn fx-btn-primary">
                    Projects →
                  </Link>
                </div>

                <div className="reveal pointer-events-auto w-full lg:w-[380px]" style={{ "--i": 2 }}>
                  <Panel title="Timeline">
                    <div className="flex items-end justify-between gap-4">
                      <div className="jr-year special-gothic text-5xl leading-none sm:text-6xl">{year}</div>
                      <div className="text-right">
                        <div className="font-mono text-[0.62rem] tracking-[0.3em] text-sky-300">
                          CHAPTER {String(cur + 1).padStart(2, "0")} / {String(TIMELINE.length).padStart(2, "0")}
                        </div>
                        <div className="special-gothic mt-1 text-lg uppercase text-white sm:text-2xl">{label}</div>
                      </div>
                    </div>

                    {/* tablets and up: one row per year */}
                    <ol className="mt-4 hidden divide-y divide-white/10 sm:block">
                      {TIMELINE.map(([y, l], i) => (
                        <li key={`${y}-${i}`}>
                          <button type="button" className="jr-row" data-on={i === cur} onClick={() => goTo(i)}>
                            <span>{y}</span>
                            <span>{l}</span>
                            <span>●</span>
                          </button>
                        </li>
                      ))}
                    </ol>

                    {/* phones: four small chapter buttons */}
                    <div className="mt-4 grid grid-cols-4 gap-1.5 sm:hidden">
                      {TIMELINE.map(([y], i) => (
                        <button key={`${y}-${i}`} type="button" className="jr-dot" data-on={i === cur} onClick={() => goTo(i)}>
                          {y}
                        </button>
                      ))}
                    </div>
                  </Panel>
                </div>
              </div>
            </div>
          </section>

          <div className="footer-anim relative z-10 w-full">
            <Footer />
          </div>
        </main>
      </ReadyContext.Provider>
    </>
  );
}