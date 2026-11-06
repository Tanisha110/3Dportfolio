"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useCallback } from "react";
import pkalast from "../../public/background/pkalast.png";
import NavBar from "./components/navigation/Navbar";
import Footer from "./components/navigation/Footer";
import Navigation from "./components/navigation";
import ClientOnly from "./components/ClientOnly";
import { projectsData } from "./data";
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
} from "./components/Hud";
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
} from "./components/fix";

const Starsbg = dynamic(() => import("./components/Starsbg"), { ssr: false });
const RenderModel = dynamic(() => import("./components/RenderModel"), { ssr: false });
const Uranus = dynamic(
  () => import("./components/models/Uranus").then((m) => m.Uranus),
  { ssr: false }
);
const Astronaut = dynamic(() => import("./components/models/Little_mrastronaut"), {
  ssr: false,
});

/* ------------------------------------------------------------------ */
/*  Profile data – edit these in one place                             */
/* ------------------------------------------------------------------ */
const PROFILE = {
  name: "Tanisha Sonkar",
  role: "Software Developer · Designer",
  email: "tanisha110@gmail.com",
  github: "https://github.com/Tanisha110",
  linkedin: "https://www.linkedin.com/in/tanisha-sonkar-19a489289",
  resume:
    "https://drive.google.com/file/d/1JCBSCXMC4K7a-biOwMsQUrz7xtfxi-cJ/view?usp=drive_link",
  intro:
    "Electrical Engineering student at IIT Jodhpur. I build ML systems, full-stack dashboards and blockchain integrations, and design the visuals for campus fests.",
  bio: "B.Tech Electrical Engineering student at IIT Jodhpur. I build real-time ML systems, full-stack dashboards and blockchain integrations, and I lead digital design for the campus fests. This summer I interned at BNY on blockchain funds-control engineering.",
};

// Change these if your routes are named differently
const ROUTES = {
  about: "/about",
  projects: "/projects",
};

const SKILLS = {
  languages: ["C/C++", "Python", "JavaScript", "Java"],
  frameworks: ["React", "Flask", "Node.js", "Express.js"],
  blockchain: ["Solidity", "Web3j", "Hyperledger Besu", "Docker"],
  databases: ["MongoDB", "SQL"],
  concepts: ["DSA", "OOP", "REST API design"],
};

// Phrases the hero types out after "I build ..."
const TYPED_PHRASES = [
  "real-time ML systems",
  "full-stack dashboards",
  "blockchain integrations",
  "interfaces people enjoy",
];

const ACTS = ["HOME", "TERMINAL", "NAVIGATE"];

// The little "target lock" card beside the planet
const TARGETS = {
  uranus: {
    name: "URANUS",
    rows: [
      ["CLASS", "ICE GIANT"],
      ["TILT", "97.8°"],
      ["ORBIT", "84 YR"],
      ["DAY", "17H 14M"],
    ],
  },
  astronaut: {
    name: "ASTRONAUT",
    rows: [
      ["MODE", "EVA"],
      ["SUIT", "NOMINAL"],
      ["COMMS", "OPEN"],
      ["GRAVITY", "0 G"],
    ],
  },
};

const QUICK_COMMANDS = ["help", "about", "experience", "projects", "skills", "contact"];

const COMMANDS = [
  "about",
  "achievements",
  "cd",
  "clear",
  "contact",
  "education",
  "experience",
  "github",
  "help",
  "linkedin",
  "ls",
  "neofetch",
  "open",
  "projects",
  "resume",
  "scene",
  "skills",
  "whoami",
];

const BOOT_LINES = [
  "[ OK ] initialising portfolio kernel",
  "[ OK ] mounting /home/tanisha",
  "[ OK ] linking orbital interface",
  "[ OK ] session ready",
];

const ART = String.raw`   .-""""-.
 .'  ~  ~  '.
/ ~  .--.  ~ \
|=--(    )--=|
\ ~  '--'  ~ /
 '.  ~  ~  .'
   '-....-'`;

/* ------------------------------------------------------------------ */
/*  Small helpers                                                      */
/* ------------------------------------------------------------------ */
function A({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-sky-300 underline decoration-sky-300/40 underline-offset-4 transition hover:text-white hover:decoration-white"
    >
      {children}
    </a>
  );
}

function Row({ k, children }) {
  return (
    <div className="flex gap-3">
      <span className="w-24 shrink-0 text-indigo-300/80">{k}</span>
      <span className="text-slate-200">{children}</span>
    </div>
  );
}

// Tab completion for commands and the arguments of cd / scene
function complete(input) {
  const m = input.match(/^(\S+)\s+(\S*)$/);
  if (m) {
    const opts =
      m[1] === "cd" || m[1] === "open"
        ? Object.keys(ROUTES)
        : m[1] === "scene"
        ? ["uranus", "astronaut"]
        : [];
    const hits = opts.filter((o) => o.startsWith(m[2].toLowerCase()));
    return hits.length === 1 ? `${m[1]} ${hits[0]}` : input;
  }
  if (input.includes(" ")) return input;
  const hits = COMMANDS.filter((c) => c.startsWith(input.toLowerCase()));
  if (hits.length === 1) return hits[0];
  if (hits.length > 1) {
    let p = hits[0];
    for (const h of hits) while (!h.startsWith(p)) p = p.slice(0, -1);
    return p;
  }
  return input;
}

/* ------------------------------------------------------------------ */
/*  Command output                                                     */
/*  Returns JSX, null, or { node, open?, nav?, scene? } for actions    */
/* ------------------------------------------------------------------ */
function runCommand(raw, ctx) {
  const cmd = raw.trim().toLowerCase();
  const [base, ...rest] = cmd.split(/\s+/);
  const arg = rest[0];

  switch (cmd) {
    case "":
      return null;

    case "help":
      return (
        <div className="space-y-1">
          <div className="text-slate-400">Available commands (press tab to complete):</div>
          {[
            ["about", "who I am"],
            ["experience", "my internship"],
            ["projects", "things I have built"],
            ["skills", "tech stack"],
            ["education", "where I study"],
            ["achievements", "leadership and awards"],
            ["contact", "get in touch"],
            ["neofetch", "system summary"],
            ["ls", "list directories"],
            ["cd <dir>", "go to a page (about, projects)"],
            ["scene <name>", "swap the 3D scene (uranus, astronaut)"],
            ["github / linkedin / resume", "open links"],
            ["clear", "clear the terminal"],
          ].map(([c, d]) => (
            <Row key={c} k={c}>
              {d}
            </Row>
          ))}
        </div>
      );

    case "whoami":
      return (
        <div className="text-slate-200">
          {PROFILE.name} · {PROFILE.role}
        </div>
      );

    case "neofetch":
      return (
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <pre className="text-[0.7rem] leading-[1.15] text-sky-300/90 sm:text-xs">{ART}</pre>
          <div className="space-y-0.5">
            <div>
              <span className="text-emerald-300">tanisha</span>
              <span className="text-slate-500">@</span>
              <span className="text-sky-300">orbit</span>
            </div>
            <div className="text-slate-600">────────────</div>
            <Row k="os">orbit-sh 1.0</Row>
            <Row k="school">IIT Jodhpur · B.Tech EE</Row>
            <Row k="intern">BNY · Blockchain</Row>
            <Row k="stack">React · Flask · Solidity</Row>
            <Row k="langs">{SKILLS.languages.join(" · ")}</Row>
            <Row k="uptime">{ctx.uptime()}</Row>
          </div>
        </div>
      );

    case "about":
      return (
        <div className="space-y-2">
          <Row k="name">{PROFILE.name}</Row>
          <Row k="role">{PROFILE.role}</Row>
          <div className="pt-1 leading-relaxed text-slate-300">{PROFILE.bio}</div>
          <div className="text-slate-400">
            Tip: run <span className="text-sky-300">cd about</span> for the full page.
          </div>
        </div>
      );

    case "skills":
      return (
        <div className="space-y-1">
          <Row k="languages">{SKILLS.languages.join(" · ")}</Row>
          <Row k="frameworks">{SKILLS.frameworks.join(" · ")}</Row>
          <Row k="blockchain">{SKILLS.blockchain.join(" · ")}</Row>
          <Row k="databases">{SKILLS.databases.join(" · ")}</Row>
          <Row k="concepts">{SKILLS.concepts.join(" · ")}</Row>
        </div>
      );

    case "experience":
      return (
        <div className="space-y-2">
          <Row k="company">BNY · Blockchain / Funds Control Engineering</Row>
          <Row k="role">Software Engineering Intern</Row>
          <Row k="when">May 2026 – Jul 2026 · 10 weeks</Row>
          <ul className="list-disc space-y-1 pl-5 pt-1 text-slate-300">
            <li>Set up a multi-node Hyperledger Besu network with QBFT consensus.</li>
            <li>Built a Java + Web3j layer linking a funds-control engine to the chain, with a switch to disable on-chain writes without downtime.</li>
            <li>Wrote Solidity contracts and hashing to record transactions on-chain, plus the deploy pipeline.</li>
            <li>Designed a reconciliation process that flags ledger vs on-chain balance mismatches.</li>
          </ul>
        </div>
      );

    case "education":
      return (
        <div className="space-y-2">
          <Row k="university">IIT Jodhpur · B.Tech, Electrical Engineering</Row>
          <Row k="period">Aug 2023 – Present · CGPA 7.20</Row>
          <Row k="school">Ann Mary School, Dehradun · Apr 2023 · 94%</Row>
        </div>
      );

    case "achievements":
      return (
        <ul className="list-disc space-y-1 pl-5 text-slate-300">
          <li>Head, Digital D&amp;C, Prometeo&apos;26 (IIT Jodhpur&apos;s tech fest): led a team of 18.</li>
          <li>Head, Digital D&amp;C, IGNUS&apos;26 (cultural fest): led a team of 10.</li>
          <li>Social Media Manager, Frame-X filmmaking club: 25% growth in reach.</li>
          <li>National semi-finalist, Flipkart GRiD 7.0: top 48 of 160k participants.</li>
        </ul>
      );

    case "projects":
      if (!Array.isArray(projectsData) || projectsData.length === 0) {
        return <div className="text-slate-400">No projects found.</div>;
      }
      return (
        <div className="space-y-3">
          {projectsData.map((p, i) => {
            const title = p.title || p.name || `project-${i + 1}`;
            const desc = p.description || p.desc || p.summary || "";
            const link = p.link || p.url || p.github || p.demo;
            return (
              <div key={i} className="border-l border-sky-300/30 pl-3">
                <div className="font-semibold text-sky-200">
                  {String(i + 1).padStart(2, "0")} · {title}
                </div>
                {desc && <div className="text-slate-300">{desc}</div>}
                {link && typeof link === "string" && <A href={link}>{link}</A>}
              </div>
            );
          })}
          <div className="text-slate-400">
            Tip: run <span className="text-sky-300">cd projects</span> for the full gallery.
          </div>
        </div>
      );

    case "ls":
      return (
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          <span className="text-sky-300">about/</span>
          <span className="text-sky-300">projects/</span>
          <span className="text-slate-200">experience.txt</span>
          <span className="text-slate-200">skills.txt</span>
          <span className="text-slate-200">contact.txt</span>
          <span className="text-slate-200">resume.pdf</span>
        </div>
      );

    case "contact":
      return (
        <div className="space-y-1">
          <Row k="email">
            <A href={`mailto:${PROFILE.email}`}>{PROFILE.email}</A>
          </Row>
          <Row k="github">
            <A href={PROFILE.github}>{PROFILE.github.replace("https://", "")}</A>
          </Row>
          <Row k="linkedin">
            <A href={PROFILE.linkedin}>linkedin.com/in/tanisha-sonkar</A>
          </Row>
          <Row k="resume">
            <A href={PROFILE.resume}>view resume</A>
          </Row>
        </div>
      );

    case "github":
      return { open: PROFILE.github, node: <div>Opening GitHub…</div> };
    case "linkedin":
      return { open: PROFILE.linkedin, node: <div>Opening LinkedIn…</div> };
    case "resume":
      return { open: PROFILE.resume, node: <div>Opening resume…</div> };

    case "sudo hire-me":
    case "hire me":
    case "hire":
      return (
        <div className="text-emerald-300">
          Permission granted. Let&apos;s talk:{" "}
          <A href={`mailto:${PROFILE.email}`}>{PROFILE.email}</A>
        </div>
      );

    default:
      break;
  }

  if (base === "cd" || base === "open") {
    if (!arg || arg === "~" || arg === "..") {
      return <div className="text-slate-400">Already at home.</div>;
    }
    const key = arg.replace(/\/$/, "");
    if (ROUTES[key]) {
      return {
        nav: ROUTES[key],
        node: <div className="text-emerald-300">Entering /{key} …</div>,
      };
    }
    return <div className="text-rose-300">no such directory: {arg}</div>;
  }

  if (base === "scene") {
    if (arg === "uranus" || arg === "astronaut") {
      return {
        scene: arg,
        node: <div className="text-emerald-300">Scene switched to {arg}.</div>,
      };
    }
    return (
      <div className="text-slate-400">
        usage: <span className="text-sky-300">scene uranus</span> |{" "}
        <span className="text-sky-300">scene astronaut</span>
      </div>
    );
  }

  return (
    <div className="text-rose-300">
      command not found: {raw.trim()}{" "}
      <span className="text-slate-400">(type &apos;help&apos;)</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Terminal – boots only once it scrolls into view (`start`)          */
/*  The frame, border and glow now come from <Panel> around it.        */
/* ------------------------------------------------------------------ */
function Terminal({ externalCommand, onScene, start }) {
  const router = useRouter();
  const [bootLines, setBootLines] = useState([]);
  const [booted, setBooted] = useState(false);
  const [entries, setEntries] = useState([]);
  const [value, setValue] = useState("");
  const [cmdHistory, setCmdHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const idRef = useRef(0);
  const mountedAt = useRef(Date.now());
  const [hint, setHint] = useState(false); // "your turn" prompt after the demo
  const [engaged, setEngaged] = useState(false); // visitor ran a command themselves
  const touched = useRef(false);
  const demoActive = useRef(false);

  useEffect(() => {
    if (!start) return;
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setBootLines(BOOT_LINES.slice(0, i));
      if (i >= BOOT_LINES.length) {
        clearInterval(timer);
        setTimeout(() => setBooted(true), 250);
      }
    }, 320);
    return () => clearInterval(timer);
  }, [start]);

  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [bootLines, booted, entries]);

  const execute = useCallback(
    (raw, byUser = false) => {
      if (byUser) setEngaged(true);
      const trimmed = raw.trim();
      if (trimmed.toLowerCase() === "clear") {
        setEntries([]);
        return;
      }
      const ctx = {
        uptime: () => {
          const s = Math.floor((Date.now() - mountedAt.current) / 1000);
          return `${Math.floor(s / 60)}m ${s % 60}s`;
        },
      };
      const result = runCommand(raw, ctx);
      let node = result;

      if (result && result.node) {
        node = result.node;
        if (result.open) window.open(result.open, "_blank", "noopener,noreferrer");
        if (result.scene) onScene(result.scene);
        if (result.nav) setTimeout(() => router.push(result.nav), 450);
      }

      idRef.current += 1;
      setEntries((prev) => [...prev, { id: idRef.current, cmd: raw, out: node }]);
      if (trimmed) setCmdHistory((prev) => [...prev, raw]);
      setHistIdx(-1);
    },
    [onScene, router]
  );

  useEffect(() => {
    if (externalCommand && booted) {
      touched.current = true;
      execute(externalCommand.cmd, true);
    }
  }, [externalCommand, booted, execute]);

  const stopDemo = () => {
    touched.current = true;
    if (demoActive.current) {
      demoActive.current = false;
      setValue("");
    }
  };

  // Auto demo: types one command for the visitor, then hands the keyboard over
  useEffect(() => {
    if (!booted) return;
    const demoCmd = "neofetch";
    const timers = [];
    let k = 0;
    demoActive.current = true;
    const type = () => {
      if (touched.current) return;
      k += 1;
      setValue(demoCmd.slice(0, k));
      if (k < demoCmd.length) {
        timers.push(setTimeout(type, 110));
      } else {
        timers.push(
          setTimeout(() => {
            if (touched.current) return;
            demoActive.current = false;
            execute(demoCmd);
            setValue("");
            setHint(true);
          }, 500)
        );
      }
    };
    timers.push(setTimeout(type, 800));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booted]);

  const onKeyDown = (e) => {
    touched.current = true;
    if (e.key === "Enter") {
      execute(value, true);
      setValue("");
    } else if (e.key === "Tab") {
      e.preventDefault();
      setValue(complete(value));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!cmdHistory.length) return;
      const next = histIdx === -1 ? cmdHistory.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(next);
      setValue(cmdHistory[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx === -1) return;
      const next = histIdx + 1;
      if (next >= cmdHistory.length) {
        setHistIdx(-1);
        setValue("");
      } else {
        setHistIdx(next);
        setValue(cmdHistory[next]);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setEntries([]);
    }
  };

  const Prompt = () => (
    <span className="select-none whitespace-nowrap">
      <span className="text-emerald-300">tanisha</span>
      <span className="text-slate-500">@</span>
      <span className="text-sky-300">orbit</span>
      <span className="text-slate-500">:~$ </span>
    </span>
  );

  return (
    <div
      className="term-window flex min-h-0 w-full flex-1 flex-col overflow-hidden"
      onClick={() => {
        stopDemo();
        if (inputRef.current) inputRef.current.focus({ preventScroll: true });
      }}
    >
      <div className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-white/10 bg-white/[0.04] px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-rose-400/90" />
          <span className="h-3 w-3 rounded-full bg-amber-300/90" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/90" />
        </div>
        <div className="font-mono text-[0.7rem] tracking-widest text-slate-400">
          tanisha@orbit — portfolio
        </div>
        <div className="flex items-center justify-end gap-1.5 font-mono text-[0.6rem] tracking-[0.25em] text-emerald-300/90">
          <span className="hud-led" /> LIVE
        </div>
      </div>

      <div
        ref={bodyRef}
        className="term-body h-[340px] min-h-0 flex-1 overflow-y-auto px-5 py-4 font-mono text-[0.85rem] leading-7 sm:text-[0.95rem] lg:h-auto"
      >
        {bootLines.map((l, i) => (
          <div key={i} className="text-slate-400">
            <span className="text-emerald-400">{l.slice(0, 6)}</span>
            {l.slice(6)}
          </div>
        ))}

        {booted && (
          <>
            <div className="mt-4 text-2xl font-bold tracking-wide text-white sm:text-3xl">
              {PROFILE.name}
            </div>
            <div className="text-slate-300">{PROFILE.role}</div>
            <div className="mb-4 mt-1 text-slate-400">
              Type <span className="text-sky-300">help</span> or tap a command below.
            </div>

            {entries.map((e) => (
              <div key={e.id} className="mb-3">
                <div>
                  <Prompt />
                  <span className="text-slate-100">{e.cmd}</span>
                </div>
                {e.out && <div className="mt-1">{e.out}</div>}
              </div>
            ))}

            {hint && !engaged && (
              <div className="mb-3 border-l-2 border-sky-300/60 pl-3 text-sky-200">
                <span className="cursor-blink">▸</span> Your turn. Click here and type{" "}
                <span className="text-white">skills</span> or{" "}
                <span className="text-white">projects</span>, or tap a shortcut below.
              </div>
            )}

            <div className="flex items-center">
              <Prompt />
              <input
                ref={inputRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={onKeyDown}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                aria-label="terminal input"
                placeholder={hint && !engaged ? "your turn: type a command..." : ""}
                className="min-w-0 flex-1 bg-transparent text-slate-100 caret-sky-300 outline-none placeholder:text-slate-500"
              />
            </div>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-white/10 bg-white/[0.04] px-5 py-3">
        {QUICK_COMMANDS.map((c) => (
          <button
            key={c}
            type="button"
            disabled={!booted}
            onClick={(ev) => {
              ev.stopPropagation();
              stopDemo();
              execute(c, true);
            }}
            className={`rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 font-mono text-xs text-sky-100/90 transition hover:border-sky-200/60 hover:bg-white/[0.12] disabled:opacity-40 ${
              hint && !engaged ? "term-pulse" : ""
            }`}
          >
            {c}
          </button>
        ))}
        <span className="ml-auto font-mono text-[0.62rem] tracking-[0.2em] text-slate-500">
          {hint && !engaged ? "▸ YOUR TURN" : `${entries.length} CMDS · TAB TO COMPLETE`}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function Home() {
  const [scene, setScene] = useState("uranus");
  const [externalCommand, setExternalCommand] = useState(null);
  const [termStart, setTermStart] = useState(false);
  const startedRef = useRef(false);

  const onProgress = useCallback(({ p01 }) => {
    if (!startedRef.current && p01 > 0.15) {
      startedRef.current = true;
      setTermStart(true);
    }
  }, []);

  const { ready, onDone, mainRef, actRefs, jump } = useStage({ onProgress });

  const sendCommand = (cmd) => setExternalCommand({ cmd, t: Date.now() });

  const knowMore = () => {
    jump(1);
    setTimeout(() => sendCommand("about"), 1100);
  };
  const hireMe = () => {
    jump(1);
    setTimeout(() => sendCommand("contact"), 1100);
  };

  const target = TARGETS[scene];

  return (
    <>
      <HudStyles />
      <FxStyles />
      <style>{`
        .term-body { scrollbar-width: thin; scrollbar-color: rgba(125,211,252,0.3) transparent; }
        .term-body::-webkit-scrollbar { width: 6px; }
        .term-body::-webkit-scrollbar-thumb { background: rgba(125,211,252,0.3); border-radius: 999px; }

        .nav-orbit { pointer-events: none; }
        main[data-act="2"] .nav-orbit { pointer-events: auto; }

        @keyframes termPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(125,211,252,0); }
          50%      { box-shadow: 0 0 0 4px rgba(125,211,252,0.25); }
        }
        .term-pulse { animation: termPulse 1.6s ease-in-out infinite; }
      `}</style>

      <ReadyContext.Provider value={ready}>
        <BootOverlay onDone={onDone} />

        {/* overflow-x is "clip" (not "hidden") so the sticky navbar keeps working */}
        <main
          ref={mainRef}
          data-act="0"
          style={{ overflowX: "clip", "--y3": "13vh", "--s3": 0.67 }}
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

          {/* =================== PLANET STAGE (fixed, travels) =================== */}
          <div className="planet-stage">
            <div className="parallax-near relative h-full w-full">
              <div className="orbit-scene">
                <div className="orbit-ring" />
              </div>

              <div className="relative flex h-full w-full items-center justify-center">
                <ClientOnly>
                  <RenderModel key={scene}>
                    {scene === "uranus" ? <Uranus /> : <Astronaut />}
                  </RenderModel>
                </ClientOnly>
              </div>

              {/* Orbit icons only appear in the final act, when there is room for them */}
              <div className="nav-orbit fx-in-2 absolute left-1/2 top-1/2 z-40 hidden -translate-x-1/2 -translate-y-1/2 lg:block">
                <Navigation />
              </div>
            </div>
          </div>

          {/* ============================ ACT 1: HOME ============================ */}
          {/* This section has NO z-index on purpose: the title (z-4) sits BEHIND the planet
              (stage z-5) while the glass card and the side cards (z-10) stay in front. */}
          <section
            ref={actRefs[0]}
            className="pointer-events-none relative flex min-h-[100svh] w-full items-center py-28"
          >
            <div className="mx-auto w-full max-w-[1400px] px-[var(--m)]">
              <div className="lg:w-[54%]">
                <h1 className="relative z-[4] special-gothic uppercase leading-[0.84] tracking-[-0.02em] text-white text-[17vw] sm:text-[12vw] lg:text-[7.5vw]">
                  <span className="sr-only">Portfolio</span>
                  <span className="drift-l block">
                    <Slam text="PORT" trigger="ready" delay={250} />
                  </span>
                  <span className="drift-r block">
                    <Slam text="FOLIO" trigger="ready" delay={450} className="outline" />
                  </span>
                </h1>

                <div className="reveal relative z-10 mt-8 max-w-[34rem]" style={{ "--i": 1 }}>
                  <Panel title="00 / Launch" className="pointer-events-auto">
                    <PromptLine cmd="./portfolio --launch" />
                    <p className="mt-4 font-mono text-lg text-slate-100 sm:text-xl">
                      I build <Typewriter phrases={TYPED_PHRASES} />
                    </p>
                    <p className="mt-3 font-serif text-base leading-relaxed text-slate-300/90 sm:text-lg">
                      {PROFILE.intro}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-4">
                      <button type="button" onClick={knowMore} className="fx-btn fx-btn-purple">
                        Know More
                      </button>
                      <button type="button" onClick={hireMe} className="fx-btn fx-btn-white">
                        Hire Me
                      </button>
                    </div>
                  </Panel>
                </div>
              </div>
            </div>

            {/* Right-hand glass cards */}
            <div className="fx-out-4 pointer-events-none absolute bottom-[10vh] right-[var(--m)] z-10 hidden w-[240px] flex-col gap-3 lg:flex">
              <Panel title="01 / Now" tone="indigo" className="pointer-events-auto">
                <div className="special-gothic text-lg uppercase text-white">BNY</div>
                <div className="mt-1 text-sm text-slate-300">Blockchain engineering intern</div>
                <div className="mt-2 font-mono text-[0.62rem] tracking-[0.16em] text-slate-400">
                  MAY – JUL 2026
                </div>
              </Panel>

              <Panel title="02 / Target" className="pointer-events-auto">
                <div className="special-gothic text-xl text-white">{target.name}</div>
                <div className="mt-2 space-y-0.5 font-mono text-[0.65rem] tracking-[0.18em]">
                  {target.rows.slice(0, 3).map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-slate-400">{k}</span>
                      <span className="text-sky-200">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="fx-seg mt-4 self-start">
                  {["uranus", "astronaut"].map((sc) => (
                    <button key={sc} type="button" data-on={String(scene === sc)} onClick={() => setScene(sc)}>
                      {sc}
                    </button>
                  ))}
                </div>
              </Panel>
            </div>

            {/* Scroll cue */}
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
            <Marquee variant="outline" reverse items={["Embedded", "DSP", "Computer vision", "Machine learning"]} />
            <Marquee items={["Web dev", "App dev", "Interfaces", "3D", "Signals"]} />
          </div>

          {/* ========================== ACT 2: TERMINAL (bento) ========================== */}
          <section
            ref={actRefs[1]}
            className="pointer-events-none relative z-10 flex min-h-[100svh] w-full items-center justify-center px-[var(--m)] py-24"
          >
            <div className="w-full max-w-[1280px]">
              <div className="reveal pointer-events-auto relative" style={{ "--i": 0 }}>
                <Index n="02" />
                <div className="fx-rule">
                  <span>[02] Interface</span>
                  <span>Terminal / Bento</span>
                </div>
                <h2 className="special-gothic mt-6 uppercase leading-[0.9] tracking-[-0.01em] text-white text-[10vw] sm:text-[6.5vw] lg:text-[3.4vw]">
                  <Slam text="Talk to the" />
                  <Slam text="terminal" className="outline" delay={150} />
                </h2>
                <p className="mt-6 max-w-md text-slate-300 sm:text-lg">
                  Everything about me lives behind a command. Type one, or tap a shortcut.
                </p>
              </div>

              <div className="mt-10 grid gap-4 md:grid-cols-2 lg:auto-rows-[168px] lg:grid-cols-5">
                <Tilt className="reveal pointer-events-auto h-full md:col-span-2 lg:col-span-3 lg:row-span-3" max={3}>
                  <Panel pad={false} className="h-full">
                    <Terminal
                      externalCommand={externalCommand}
                      onScene={setScene}
                      start={termStart}
                    />
                  </Panel>
                </Tilt>

                <div className="reveal bento-item pointer-events-auto md:col-span-2 lg:col-span-2" style={{ "--i": 1 }}>
                  <div className="sp-tile">
                    <Panel title="01 / Education" className="h-full">
                      <div className="special-gothic text-lg uppercase text-white">IIT Jodhpur</div>
                      <div className="mt-1 text-sm text-slate-300">B.Tech, Electrical Engineering</div>
                      <div className="mt-2 font-mono text-[0.65rem] tracking-[0.18em] text-slate-400">
                        AUG 2023 – PRESENT · CGPA 7.20
                      </div>
                    </Panel>
                  </div>
                </div>

                <div className="reveal bento-item pointer-events-auto" style={{ "--i": 2 }}>
                  <div className="sp-tile">
                    <Panel title="02 / Intern" tone="indigo" className="h-full">
                      <div className="special-gothic text-lg uppercase text-white">BNY</div>
                      <div className="mt-1 text-sm text-slate-300">Blockchain engineering</div>
                      <div className="mt-2 font-mono text-[0.62rem] tracking-[0.16em] text-slate-400">
                        MAY – JUL 2026
                      </div>
                    </Panel>
                  </div>
                </div>

                <div className="reveal bento-item pointer-events-auto" style={{ "--i": 3 }}>
                  <div className="sp-tile">
                    <Panel title="03 / Status" className="h-full">
                      <div className="flex items-center gap-2 text-sm text-slate-200">
                        <span className="fx-dot" /> Open to work
                      </div>
                      <div className="mt-2 font-mono text-[0.62rem] tracking-[0.16em] text-slate-400">
                        SOFTWARE · ML · BLOCKCHAIN
                      </div>
                    </Panel>
                  </div>
                </div>

                <div className="reveal bento-item pointer-events-auto md:col-span-2 lg:col-span-2" style={{ "--i": 4 }}>
                  <div className="sp-tile">
                    <Panel title="04 / Say hello" tone="indigo" className="h-full">
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="break-all text-sm text-sky-200 transition hover:text-white"
                      >
                        {PROFILE.email}
                      </a>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <a className="fx-chip" href={PROFILE.github} target="_blank" rel="noreferrer">
                          GitHub
                        </a>
                        <a className="fx-chip" href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                          LinkedIn
                        </a>
                        <a className="fx-chip" href={PROFILE.resume} target="_blank" rel="noreferrer">
                          Resume
                        </a>
                      </div>
                    </Panel>
                  </div>
                </div>
              </div>

              <p
                className="reveal pointer-events-auto mt-6 font-mono text-xs text-slate-500"
                style={{ "--i": 5 }}
              >
                ↑ ↓ history · tab to complete · ctrl + L to clear
              </p>
            </div>
          </section>

          {/* ========================== ACT 3: NAVIGATE ========================== */}
          <section
            ref={actRefs[2]}
            className="pointer-events-none relative z-10 flex min-h-[100svh] w-full flex-col items-center px-[var(--m)] pb-24 pt-28"
          >
            <div className="reveal pointer-events-auto relative w-full max-w-[1280px]" style={{ "--i": 0 }}>
              <Index n="03" />
              <div className="fx-rule">
                <span>[03] Navigate</span>
                <span>Choose an orbit</span>
              </div>
              <h2 className="special-gothic mt-6 uppercase leading-[0.9] tracking-[-0.01em] text-white text-[10vw] sm:text-[6.5vw] lg:text-[3.4vw]">
                <Slam text="Pick a" />
                <Slam text="direction" className="outline" delay={150} />
              </h2>
              <p className="mt-6 max-w-sm text-slate-300 sm:text-lg">
                Each orbiting icon is a way around the site. Hover to see where it goes.
              </p>
            </div>

            {/* phones and tablets: the orbit icons are desktop-only, so show plain links */}
            <div
              className="reveal pointer-events-auto mt-10 grid w-full max-w-[1280px] grid-cols-2 gap-3 sm:grid-cols-3 lg:hidden"
              style={{ "--i": 1 }}
            >
              {[
                ["About", "/about", false],
                ["Projects", "/projects", false],
                ["Resume", PROFILE.resume, true],
                ["GitHub", PROFILE.github, true],
                ["LinkedIn", PROFILE.linkedin, true],
                ["Contact", `mailto:${PROFILE.email}`, false],
              ].map(([label, href, ext]) => (
                <a
                  key={label}
                  href={href}
                  className="fx-link"
                  {...(ext ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  {label}
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>

            <div className="reveal pointer-events-auto mt-12 lg:mt-auto" style={{ "--i": 2 }}>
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