"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import pkalast from "../../../public/background/pkalast.png";
import NavBar from "../components/navigation/Navbar";
import Footer from "../components/navigation/Footer";
import ClientOnly from "../components/ClientOnly";
import AboutDetail from "../components/about";
import {
  ActNav,
  Backdrop,
  BootOverlay,
  HudStyles,
  PromptLine,
  ReadyContext,
  Tilt,
  Typewriter,
  useStage,
} from "../components/Hud";
import {
  Aurora,
  FxStyles,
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
    "An enthusiastic Electrical Engineering sophomore with a passion for software development, actively expanding my skills in web and app development.",
};

// Phrases typed out after "I am ..."
const TYPED_PHRASES = [
  "an Electrical Engineering sophomore",
  "a web developer",
  "an app builder",
  "a lifelong learner",
];

const TIMELINE = [
  ["2022", "Signal Protocols"],
  ["2023", "Embedded Systems"],
  ["2024", "Frontend Systems"],
  ["2025", "AI Interfaces"],
  ["2026", "Mission Control"],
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
          className={`relative flex min-h-screen flex-col items-center justify-between ${
            ready ? "page-ready" : ""
          }`}
        >
          <Progress />
          <ActNav labels={ACTS} onJump={jump} />

          <Aurora />
          <GridLines />
          <Backdrop image={pkalast}>
            <ClientOnly>
              <Starsbg />
            </ClientOnly>
          </Backdrop>

          {/* Floating glass navbar */}
          <div className="nav-anim sticky top-3 z-50 w-[calc(100%-2.5rem)] max-w-[1500px]">
            <div className="fx-nav">
              <NavBar />
            </div>
          </div>

          {/* GIANT TYPE behind the astronaut (z-4 < stage z-5) */}
          <div className="pointer-events-none absolute left-0 right-0 top-[15vh] z-[4] px-[3vw]">
            <h1 className="special-gothic uppercase leading-[0.84] tracking-[-0.02em] text-white text-[19vw] sm:text-[16vw] lg:text-[12.5vw]">
              <span className="sr-only">Tanisha Sonkar</span>
              <span className="drift-l block">
                <Slam text="TANISHA" trigger="ready" delay={250} />
              </span>
              <span className="drift-r block">
                <Slam text="SONKAR." trigger="ready" delay={450} className="outline" />
              </span>
            </h1>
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
          <section
            ref={actRefs[0]}
            className="pointer-events-none relative z-10 flex min-h-screen w-full items-end pb-[11vh]"
          >
            <div className="w-full px-6 sm:px-10 lg:w-[44%] lg:pl-[3vw] lg:pr-6">
              <div className="reveal pointer-events-auto" style={{ "--i": 0 }}>
                <PromptLine cmd="whoami" />
              </div>

              <p className="reveal mt-5 font-mono text-lg text-slate-200 sm:text-xl" style={{ "--i": 1 }}>
                I am <Typewriter phrases={TYPED_PHRASES} />
              </p>

              <p
                className="reveal mt-5 max-w-md font-serif text-base leading-relaxed text-slate-300/80 sm:text-lg"
                style={{ "--i": 2 }}
              >
                {PROFILE.intro}
              </p>

              <div className="reveal pointer-events-auto mt-9 flex flex-wrap items-center gap-5" style={{ "--i": 3 }}>
                <button type="button" onClick={() => jump(1)} className="fx-btn fx-btn-purple">
                  My Story
                </button>
                <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="fx-btn fx-btn-white">
                  Resume
                </a>
              </div>
            </div>

            <div className="fx-out-4 pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 lg:block">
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
            className="pointer-events-none relative z-10 flex min-h-screen w-full items-center justify-center px-6 py-24 sm:px-10"
          >
            <div className="w-full max-w-[1200px]">
              <div className="reveal pointer-events-auto relative" style={{ "--i": 0 }}>
                <Index n="02" />
                <div className="fx-rule">
                  <span>[02] Dossier</span>
                  <span>about.md</span>
                </div>
                <h2 className="special-gothic mt-6 uppercase leading-[0.9] tracking-[-0.01em] text-white text-[11vw] sm:text-[8vw] lg:text-[5.6vw]">
                  <Slam text="Who's behind" />
                  <Slam text="the code" className="outline" delay={150} />
                </h2>
                <p className="mt-6 max-w-md text-slate-300 sm:text-lg">
                  The short version, straight from the source.
                </p>
              </div>

              <div className="mt-10 grid items-start gap-4 lg:grid-cols-5">
                <Tilt className="reveal pointer-events-auto lg:col-span-3" max={3}>
                  <Panel pad={false}>
                    <div className="term-window w-full overflow-hidden">
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-white/10 bg-white/[0.04] px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className="h-3 w-3 rounded-full bg-rose-400/90" />
                          <span className="h-3 w-3 rounded-full bg-amber-300/90" />
                          <span className="h-3 w-3 rounded-full bg-emerald-400/90" />
                        </div>
                        <div className="font-mono text-[0.7rem] tracking-widest text-slate-400">
                          tanisha@orbit — about.md
                        </div>
                        <div className="flex items-center justify-end gap-1.5 font-mono text-[0.6rem] tracking-[0.25em] text-emerald-300/90">
                          <span className="hud-led" /> LIVE
                        </div>
                      </div>

                      <div className="px-5 py-6 sm:px-8">
                        <div className="mb-5 font-mono text-sm sm:text-[0.95rem]">
                          <span className="text-emerald-300">tanisha</span>
                          <span className="text-slate-500">@</span>
                          <span className="text-sky-300">orbit</span>
                          <span className="text-slate-500">:~$ </span>
                          <span className="text-slate-100">cat about.md</span>
                        </div>
                        <AboutDetail />
                      </div>
                    </div>
                  </Panel>
                </Tilt>

                <div className="flex flex-col gap-4 lg:col-span-2">
                  <div className="reveal bento-item pointer-events-auto" style={{ "--i": 1 }}>
                    <div className="sp-tile">
                      <Panel title="01 / Focus" tone="indigo">
                        <div className="flex flex-wrap gap-1.5">
                          {["Web dev", "App dev", "Machine learning", "DSP", "Embedded"].map((t) => (
                            <span key={t} className="fx-chip">
                              {t}
                            </span>
                          ))}
                        </div>
                      </Panel>
                    </div>
                  </div>

                  <div className="reveal bento-item pointer-events-auto" style={{ "--i": 2 }}>
                    <div className="sp-tile">
                      <Panel title="02 / Resume">
                        <p className="text-sm text-slate-300">The full picture, one page.</p>
                        <a
                          className="fx-chip mt-3 self-start"
                          href={PROFILE.resume}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open resume ↗
                        </a>
                      </Panel>
                    </div>
                  </div>

                  <div className="reveal bento-item pointer-events-auto" style={{ "--i": 3 }}>
                    <div className="sp-tile">
                      <Panel title="03 / Next" tone="indigo">
                        <p className="text-sm text-slate-300">See what I have built.</p>
                        <Link className="fx-chip mt-3 self-start" href="/projects">
                          Projects →
                        </Link>
                      </Panel>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ============================ ACT 3: JOURNEY ============================ */}
          <section
            ref={actRefs[2]}
            className="pointer-events-none relative z-10 flex min-h-screen w-full flex-col items-center px-6 pb-24 pt-28 sm:px-10"
          >
            <div className="reveal pointer-events-auto relative w-full max-w-[1280px]" style={{ "--i": 0 }}>
              <Index n="03" />
              <div className="fx-rule">
                <span>[03] Journey</span>
                <span>2022 — 2026</span>
              </div>
              <h2 className="special-gothic mt-6 uppercase leading-[0.9] tracking-[-0.01em] text-white text-[11vw] sm:text-[8vw] lg:text-[5vw]">
                <Slam text="The road" />
                <Slam text="so far" className="outline" delay={150} />
              </h2>
              <p className="mt-6 max-w-sm text-slate-300 sm:text-lg">
                Five orbits so far, each one a new system to learn.
              </p>
            </div>

            <div className="reveal pointer-events-auto mt-auto w-full max-w-4xl" style={{ "--i": 1 }}>
              <Panel>
                <div className="relative">
                  <div className="absolute left-[10%] right-[10%] top-[5px] h-px bg-gradient-to-r from-transparent via-sky-300/50 to-transparent" />
                  <ol className="relative grid grid-cols-5 gap-2 py-2">
                    {TIMELINE.map(([year, label]) => (
                      <li key={year} className="tl-item flex cursor-default flex-col items-center text-center">
                        <span className="tl-dot block h-[11px] w-[11px] rotate-45 border border-sky-300/70 bg-[#030a1a]" />
                        <span className="mt-3 font-mono text-xs tracking-[0.25em] text-sky-300">{year}</span>
                        <span className="mt-1 text-xs text-slate-300 sm:text-sm">{label}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </Panel>
            </div>

            <div
              className="reveal pointer-events-auto mt-10 flex flex-wrap items-center justify-center gap-4"
              style={{ "--i": 2 }}
            >
              <Link href="/" className="fx-btn fx-btn-ghost">
                ← Home
              </Link>
              <Link href="/projects" className="fx-btn fx-btn-purple">
                See Projects →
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