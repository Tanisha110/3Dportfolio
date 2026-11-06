"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import pkalast from "../../../public/background/pkalast.png";
import NavBar from "../components/navigation/Navbar";
import Footer from "../components/navigation/Footer";
import ClientOnly from "../components/ClientOnly";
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
import AboutDetails from "../components/about";
import {
  Aurora,
  FxStyles,
  GlassShapes,
  GridLines,
  Index,
  Marquee,
  Panel,
  Progress,
  Slam,
} from "../components/fix";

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

// Phrases typed out after "I am ..."
const TYPED_PHRASES = [
  "an Electrical Engineering student",
  "a software developer",
  "a blockchain intern",
  "a design lead",
];

// [period, title, detail]
const TIMELINE = [
  ["Aug 2023", "Joined IIT Jodhpur", "B.Tech, Electrical Engineering"],
  ["2025", "Built and optimised", "Ultrasound guidance · Overstock AI"],
  ["Nov 2025", "Led digital design", "Prometeo'26 · IGNUS'26"],
  ["May 2026", "BNY intern", "Blockchain / funds control"],
];

const ACTS = ["INTRO", "STORY", "JOURNEY"];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function About() {
  const { ready, onDone, mainRef, actRefs, jump } = useStage();

  return (
    <>
      <HudStyles />
      <FxStyles />
      <style>{`
        .tl-dot { transition: background 0.25s, box-shadow 0.25s; }
        .tl-item:hover .tl-dot { background: #7dd3fc; box-shadow: 0 0 16px #7dd3fc; }
      `}</style>

      <ReadyContext.Provider value={ready}>
        <BootOverlay onDone={onDone} />

        {/* overflow-x is "clip" (not "hidden") so the sticky navbar keeps working */}
        <main
          ref={mainRef}
          data-act="0"
          style={{ overflowX: "clip", "--y3": "4vh", "--s3": 0.82 }}
          className={`relative flex min-h-[100svh] flex-col items-center justify-between ${
            ready ? "page-ready" : ""
          }`}
        >
          <Progress />
          <ActNav labels={ACTS} onJump={jump} />

          <Aurora />
          <GridLines />
          <GlassShapes />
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

          {/* =================== ASTRONAUT STAGE (fixed, travels) =================== */}
          <div className="planet-stage">
            <div className="parallax-near relative h-full w-full">
              <div className="orbit-scene">
                <div className="orbit-ring" />
              </div>
              <div className="relative flex h-full w-full items-center justify-center">
                <ClientOnly>
                  <RenderModel>
                    <Astronaut />
                  </RenderModel>
                </ClientOnly>
              </div>
            </div>
          </div>

          {/* ============================ ACT 1: INTRO ============================ */}
          {/* No z-index on this section: title (z-4) sits behind the stage (z-5), glass card (z-10) in front. */}
          <section
            ref={actRefs[0]}
            className="pointer-events-none relative flex min-h-[100svh] w-full items-center py-28"
          >
            <div className="mx-auto w-full max-w-[1400px] px-[var(--m)]">
              <div className="lg:w-[54%]">
                <h1 className="relative z-[4] special-gothic uppercase leading-[0.84] tracking-[-0.02em] text-white text-[15vw] sm:text-[11vw] lg:text-[7vw]">
                  <span className="sr-only">Tanisha Sonkar</span>
                  <span className="drift-l block">
                    <Slam text="TANISHA" trigger="ready" delay={250} />
                  </span>
                  <span className="drift-r block">
                    <Slam text="SONKAR" trigger="ready" delay={450} className="outline" />
                  </span>
                </h1>

                <div className="reveal relative z-10 mt-8 max-w-[34rem]" style={{ "--i": 1 }}>
                  <Panel title="00 / Whoami" className="pointer-events-auto">
                    <PromptLine cmd="whoami" />
                    <p className="mt-4 font-mono text-lg text-slate-100 sm:text-xl">
                      I am <Typewriter phrases={TYPED_PHRASES} />
                    </p>
                    <p className="mt-3 font-serif text-base leading-relaxed text-slate-300/90 sm:text-lg">
                      {PROFILE.intro}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-4">
                      <button type="button" onClick={() => jump(1)} className="fx-btn fx-btn-purple">
                        My Story
                      </button>
                      <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="fx-btn fx-btn-white">
                        Resume
                      </a>
                    </div>
                  </Panel>
                </div>
              </div>
            </div>

            <div className="fx-out-4 pointer-events-none absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 lg:block">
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

          {/* ======================= TAPE (scroll-driven) ======================= */}
          <div className="pointer-events-none relative z-20 w-full py-12">
            <Marquee variant="outline" reverse items={["Signals", "Embedded", "Intelligence", "Systems"]} />
            <Marquee items={["Electrical", "Software", "Interfaces", "Curiosity"]} />
          </div>

          {/* ============================ ACT 2: STORY (bento) ============================ */}
          <section
            ref={actRefs[1]}
            className="pointer-events-none relative z-10 flex min-h-[100svh] w-full items-center justify-center px-[var(--m)] py-24"
          >
            <div className="w-full max-w-[1200px]">
              <div className="reveal pointer-events-auto relative" style={{ "--i": 0 }}>
                <Index n="02" />
                <div className="fx-rule">
                  <span>[02] Dossier</span>
                  <span>About · Skills · Experience</span>
                </div>
                <h2 className="special-gothic mt-6 uppercase leading-[0.9] tracking-[-0.01em] text-white text-[10vw] sm:text-[6.5vw] lg:text-[3.4vw]">
                  <Slam text="Who's behind" />
                  <Slam text="the code" className="outline" delay={150} />
                </h2>
                <p className="mt-6 max-w-md text-slate-300 sm:text-lg">
                  The short version, straight from the source.
                </p>
              </div>

              <div className="mt-10">
                <AboutDetails />
              </div>
            </div>
          </section>

          {/* ============================ ACT 3: JOURNEY ============================ */}
          <section
            ref={actRefs[2]}
            className="pointer-events-none relative z-10 flex min-h-[100svh] w-full flex-col items-center px-[var(--m)] pb-24 pt-28"
          >
            <div className="reveal pointer-events-auto relative w-full max-w-[1280px]" style={{ "--i": 0 }}>
              <Index n="03" />
              <div className="fx-rule">
                <span>[03] Journey</span>
                <span>2023 — 2026</span>
              </div>
              <h2 className="special-gothic mt-6 uppercase leading-[0.9] tracking-[-0.01em] text-white text-[10vw] sm:text-[6.5vw] lg:text-[3.4vw]">
                <Slam text="The road" />
                <Slam text="so far" className="outline" delay={150} />
              </h2>
              <p className="mt-6 max-w-sm text-slate-300 sm:text-lg">
                Four chapters so far, each one a new system to learn.
              </p>
            </div>

            <div className="reveal pointer-events-auto mt-10 w-full max-w-[1100px] lg:mt-auto" style={{ "--i": 1 }}>
              <Panel>
                <div className="relative">
                  <div className="absolute left-[12%] right-[12%] top-[5px] hidden h-px bg-gradient-to-r from-transparent via-sky-300/50 to-transparent lg:block" />
                  <ol className="relative grid gap-6 py-2 sm:grid-cols-2 lg:grid-cols-4 lg:gap-2">
                    {TIMELINE.map(([when, title, detail]) => (
                      <li key={when} className="tl-item flex cursor-default flex-col items-start lg:items-center lg:text-center">
                        <span className="tl-dot block h-[11px] w-[11px] rotate-45 border border-sky-300/70 bg-[#030a1a]" />
                        <span className="mt-3 font-mono text-xs tracking-[0.22em] text-sky-300">{when}</span>
                        <span className="mt-1 text-sm text-slate-100">{title}</span>
                        <span className="mt-0.5 text-xs text-slate-400">{detail}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </Panel>
            </div>

            <div
              className="reveal pointer-events-auto mt-10 flex flex-wrap items-center justify-center gap-5"
              style={{ "--i": 2 }}
            >
              <Link href="/" className="fx-btn fx-btn-ghost">
                ← Home
              </Link>
              <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="fx-btn fx-btn-white">
                Resume
              </a>
              <Link href="/projects" className="fx-btn fx-btn-purple">
                Projects →
              </Link>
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