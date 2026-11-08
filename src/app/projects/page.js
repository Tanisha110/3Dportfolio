"use client";

/* ====================================================================
   PROJECTS  —  src/app/projects/page.js
   Same world as Home and About:
     Act 1  INTRO    "PROJECTS" headline, planet, a ring of glass screens
                     (one per project, click one to jump to its tile)
     Act 2  WORK     your project tiles (components/projects)
     Act 3  CONTACT  where to go next
   Your data stays in ../data (projectsData) and ProjectList / ProjectLayout.
   ==================================================================== */

import dynamic from "next/dynamic";
import Link from "next/link";
import pkalast from "../../../public/background/pkalast.png";
import NavBar from "../components/navigation/Navbar";
import Footer from "../components/navigation/Footer";
import ClientOnly from "../components/ClientOnly";
import ProjectList from "../components/projects";
import { projectsData } from "../data";
import {
  ActNav,
  Backdrop,
  BootOverlay,
  HudStyles,
  PromptLine,
  ReadyContext,
  Typewriter,
  smoothScrollTo,
  useStage,
} from "../components/Hud";
import { Aurora, FxStyles, GridLines, Marks, Progress, Slam, Swatches } from "../components/fix";
import { World, WorldStyles, SectionHead, useWorld } from "../components/world";

const Starsbg = dynamic(() => import("../components/Starsbg"), { ssr: false });
const RenderModel = dynamic(() => import("../components/RenderModel"), { ssr: false });
const Uranus = dynamic(() => import("../components/models/Uranus").then((m) => m.Uranus), {
  ssr: false,
});

/* ------------------------------------------------------------------ */
/*  Content – edit these in one place                                  */
/* ------------------------------------------------------------------ */
const PROFILE = {
  email: "tanisha110@gmail.com",
  github: "https://github.com/Tanisha110",
  linkedin: "https://www.linkedin.com/in/tanisha-sonkar-19a489289",
  resume:
    "https://drive.google.com/file/d/1JCBSCXMC4K7a-biOwMsQUrz7xtfxi-cJ/view?usp=drive_link",
};

const TYPED_PHRASES = [
  "real-time ML systems",
  "full-stack dashboards",
  "blockchain integrations",
  "interfaces people enjoy",
];

const ACTS = ["INTRO", "WORK", "CONTACT"];

const PROJECTS = Array.isArray(projectsData) ? projectsData : [];
const titleOf = (p, i) => p.name || p.title || `Project ${i + 1}`;

/* The ring: one glass screen per project (max 6), 60 degrees apart. */
const ANGS = [-30, 30, -90, 90, -150, 150];
const YS = [-12, 14, 24, -24, 0, 0];
const WORLD_ITEMS = PROJECTS.slice(0, 6).map((p, i) => ({
  key: `p${i}`,
  pi: i,
  ang: ANGS[i],
  y: YS[i],
  rm: Math.abs(ANGS[i]) === 90 ? 1.08 : 1,
  tone: i % 2 ? "indigo" : undefined,
  label: `${String(i + 1).padStart(2, "0")} / Project`,
  body: (
    <>
      <div className="ch-title">{titleOf(p, i)}</div>
      <div className="ch-name">Read below</div>
    </>
  ),
}));

const LINKS = [
  { title: "Home", href: "/" },
  { title: "About", href: "/about" },
  { title: "Resume", href: PROFILE.resume, external: true },
  { title: "GitHub", href: PROFILE.github, external: true },
  { title: "LinkedIn", href: PROFILE.linkedin, external: true },
  { title: "Contact", href: `mailto:${PROFILE.email}` },
];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function Projects() {
  const { ref: worldRef, onProgress: worldProgress } = useWorld();
  const { ready, onDone, mainRef, actRefs, jump } = useStage({ onProgress: worldProgress });

  const goToProject = (pi) => {
    const el = document.getElementById(`proj-${pi}`);
    if (!el) return jump(1);
    smoothScrollTo(el.getBoundingClientRect().top + window.scrollY - 110);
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
          <Marks label="Projects — Tanisha Sonkar — 2026" />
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
            items={WORLD_ITEMS}
            onPick={(i, it) => goToProject(it.pi)}
            vars={{ "--rb": 0.4, "--d-sy": "56%", "--d-sh": "62vh", "--d-cy": "46%" }}
            type={
              <>
                <div className="world-kicker">Selected work · Tanisha Sonkar</div>
                <h1 className="giant special-gothic">
                  <span className="sr-only">Projects</span>
                  <Slam text="PROJECTS" trigger="ready" delay={250} />
                </h1>
              </>
            }
            subject={
              <div className="relative flex h-full w-full items-center justify-center">
                <ClientOnly>
                  <RenderModel>
                    <Uranus />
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
              <div className="max-w-md">
                <div className="reveal pointer-events-auto" style={{ "--i": 0 }}>
                  <PromptLine cmd="ls projects/" className="!tracking-[0.05em]" />
                </div>
                <p className="reveal mt-4 font-mono text-lg text-slate-200 sm:text-xl" style={{ "--i": 1 }}>
                  I build <Typewriter phrases={TYPED_PHRASES} />
                </p>
                <p
                  className="reveal mt-4 font-serif text-sm leading-relaxed text-slate-300/85 sm:text-base"
                  style={{ "--i": 2 }}
                >
                  {PROJECTS.length > 0
                    ? `${PROJECTS.length} project${PROJECTS.length === 1 ? "" : "s"}, from idea to something that runs. Click a glass screen, or scroll.`
                    : "Projects are on the way."}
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
                  See the work
                </button>
                <button type="button" onClick={() => jump(2)} className="fx-btn fx-btn-soft">
                  Contact
                </button>
              </div>

              <div className="hidden lg:block" />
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

          {/* ============================ ACT 2: WORK ============================ */}
          <section
            ref={actRefs[1]}
            className="pointer-events-none relative z-10 flex w-full items-start justify-center px-[var(--m)] py-24"
          >
            <div className="mx-auto w-full max-w-[1280px]">
              <SectionHead
                n="02"
                label="Work"
                aside={`${PROJECTS.length} projects`}
                lines={["Selected", "work"]}
              >
                Real builds, with the numbers where I have them.
              </SectionHead>

              <div className="mt-10">
                <ProjectList projects={PROJECTS} />
              </div>
            </div>
          </section>

          {/* =========================== ACT 3: CONTACT =========================== */}
          <section
            ref={actRefs[2]}
            className="pointer-events-none relative z-10 flex min-h-[100svh] w-full flex-col items-center px-[var(--m)] pb-16 pt-28"
          >
            <div className="mx-auto w-full max-w-[1280px]">
              <SectionHead
                n="03"
                label="Contact"
                aside="Say hello"
                lines={["Let's build", "something"]}
              >
                I am open to internships and projects. Email is the fastest way.
              </SectionHead>

              <div className="reveal pointer-events-auto mt-8" style={{ "--i": 1 }}>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="break-all font-mono text-lg text-sky-200 transition hover:text-white sm:text-2xl"
                >
                  {PROFILE.email}
                </a>
              </div>

              <div
                className="reveal pointer-events-auto mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:max-w-2xl"
                style={{ "--i": 2 }}
              >
                {LINKS.map((l) =>
                  l.external ? (
                    <a key={l.title} href={l.href} target="_blank" rel="noreferrer" className="fx-link">
                      {l.title}
                    </a>
                  ) : (
                    <Link key={l.title} href={l.href} className="fx-link">
                      {l.title}
                    </Link>
                  )
                )}
              </div>
            </div>

            <div className="reveal pointer-events-auto mt-16 lg:mt-auto" style={{ "--i": 3 }}>
              <button type="button" onClick={() => jump(0)} className="fx-btn fx-btn-ghost">
                ↑ Back to top
              </button>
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