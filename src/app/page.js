"use client";

/* ====================================================================
   HOME  —  src/app/page.js
   Needs: components/World.js, components/fix.js, components/Hud.js

   One fixed 3D world (World.js) with your content scrolling over it:
     Act 1  HOME       planet inside a ring of glass screens
     Act 2  INTERFACE  the world backs off; terminal + project index + contact
     Act 3  NAVIGATE   the world swings back; orbit icons (links on phones)
   ==================================================================== */

import dynamic from "next/dynamic";
import Link from "next/link";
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
  GridLines,
  Marks,
  Panel,
  Progress,
  Slam,
  Swatches,
} from "./components/fix";
import { World, WorldStyles, SectionHead, useWorld } from "./components/world";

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

const TYPED_PHRASES = [
  "real-time ML systems",
  "full-stack dashboards",
  "blockchain integrations",
  "interfaces people enjoy",
];

const ACTS = ["HOME", "INTERFACE", "NAVIGATE"];

// Link tiles shown ONLY on small screens, where the orbit icons are hidden
const MOBILE_LINKS = [
  { title: "About", href: ROUTES.about },
  { title: "Projects", href: ROUTES.projects },
  { title: "Resume", href: PROFILE.resume, external: true },
  { title: "GitHub", href: PROFILE.github, external: true },
  { title: "LinkedIn", href: PROFILE.linkedin, external: true },
  { title: "Contact", href: `mailto:${PROFILE.email}` },
];

const TARGETS = {
  uranus: {
    name: "URANUS",
    rows: [
      ["CLASS", "ICE GIANT"],
      ["TILT", "97.8°"],
      ["ORBIT", "84 YR"],
    ],
  },
  astronaut: {
    name: "ASTRONAUT",
    rows: [
      ["MODE", "EVA"],
      ["SUIT", "NOMINAL"],
      ["COMMS", "OPEN"],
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
      if (PROJECTS.length === 0) {
        return <div className="text-slate-400">No projects found.</div>;
      }
      return (
        <div className="space-y-3">
          {PROJECTS.map((p, i) => {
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
/*  The ring of glass screens around the planet                        */
/*  ang: angle round the ring (0 = straight behind the planet).        */
/*  Visible at the top of the page: the ones nearest the middle.       */
/*  The rest swing into view as you scroll.                            */
/* ------------------------------------------------------------------ */
// Your ./data projects win. Until that list has entries, the two projects from your resume are used.
const RESUME_PROJECTS = [
  {
    title: "Real-Time Ultrasound Guidance System",
    description:
      "Refactored a legacy PyTorch UI into a multi-threaded pipeline: ~5 to ~28 FPS on mid-range i5 CPUs and ~40% lower per-frame latency.",
  },
  {
    title: "AI Overstock Liquidation Dashboard",
    description:
      "React + Flask + MongoDB dashboard for 42K+ SKUs across 10+ stores; LightGBM / CatBoost forecasts (RMSLE 0.40 on 1.8M+ sales records) and KMeans-based discount targeting.",
  },
];
const PROJECTS =
  Array.isArray(projectsData) && projectsData.length > 0 ? projectsData : RESUME_PROJECTS;
const projectTitle = (i) =>
  (PROJECTS[i] && (PROJECTS[i].title || PROJECTS[i].name)) ||
  `Project ${String(i + 1).padStart(2, "0")}`;

const tile = (key, ang, label, title, sub, extra = {}) => ({
  key,
  ang,
  label,
  body: (
    <>
      <div className="ch-title">{title}</div>
      {sub && <div className="ch-name">{sub}</div>}
    </>
  ),
  ...extra,
});

const WORLD_ITEMS = [
  tile("intern", -30, "01 / Intern", "BNY", "Blockchain · May–Jul 2026", { cmd: "experience", y: -12 }),
  tile("p1", 30, "02 / Project", projectTitle(0), "Open in terminal", { cmd: "projects", y: 14, tone: "indigo" }),
  tile("study", -90, "03 / Study", "IIT Jodhpur", "B.Tech EE · CGPA 7.20", { cmd: "education", y: 24, rm: 1.08 }),
  tile("p2", 90, "04 / Project", projectTitle(1), "Open in terminal", { cmd: "projects", y: -24, rm: 1.08, tone: "indigo" }),
  tile("stack", -150, "05 / Stack", "React · Flask · Solidity", "Python · Java · C++", { cmd: "skills" }),
  tile("contact", 150, "06 / Contact", PROFILE.email, "Say hello", { cmd: "contact", tone: "indigo" }),
];

/* ------------------------------------------------------------------ */
/*  Terminal – boots only once it scrolls into view (`start`)          */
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
  const [hint, setHint] = useState(false);
  const [engaged, setEngaged] = useState(false);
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
            <div className="mb-4 mt-4 text-slate-400">
              Type <span className="text-sky-300">help</span>, tap a shortcut, or click any tile.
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
/*                                                                     */
/*  The whole page is one fixed 3D world (World.js) with your content  */
/*  scrolling over it. Scrolling moves the camera:                     */
/*    Act 1  HOME       planet in the middle of a ring of glass screens */
/*    Act 2  INTERFACE  the world backs off so the bento can take over  */
/*    Act 3  NAVIGATE   the world swings back, orbit icons around it    */
/* ------------------------------------------------------------------ */
export default function Home() {
  const [scene, setScene] = useState("uranus");
  const [externalCommand, setExternalCommand] = useState(null);
  const [termStart, setTermStart] = useState(false);
  const startedRef = useRef(false);
  const { ref: worldRef, onProgress: worldProgress } = useWorld();

  const onProgress = useCallback(
    (p) => {
      worldProgress(p);
      if (!startedRef.current && p.p01 > 0.15) {
        startedRef.current = true;
        setTermStart(true);
      }
    },
    [worldProgress]
  );

  const { ready, onDone, mainRef, actRefs, jump } = useStage({ onProgress });

  const sendCommand = useCallback((cmd) => setExternalCommand({ cmd, t: Date.now() }), []);
  // scroll to the terminal, then run a command in it
  const goTerminal = useCallback(
    (cmd) => {
      jump(1);
      setTimeout(() => sendCommand(cmd), 1100);
    },
    [jump, sendCommand]
  );

  const target = TARGETS[scene];
  const projects = PROJECTS;

  return (
    <>
      <HudStyles />
      <FxStyles />
      <WorldStyles />
      <style>{`
        .term-body { scrollbar-width: thin; scrollbar-color: rgba(125,211,252,0.3) transparent; }
        .term-body::-webkit-scrollbar { width: 6px; }
        .term-body::-webkit-scrollbar-thumb { background: rgba(125,211,252,0.3); border-radius: 999px; }

        @keyframes termPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(125,211,252,0); }
          50%      { box-shadow: 0 0 0 4px rgba(125,211,252,0.25); }
        }
        .term-pulse { animation: termPulse 1.6s ease-in-out infinite; }

        /* orbit icons only take clicks in the last act */
        .nav-orbit { pointer-events: none; }
        main[data-act="2"] .nav-orbit { pointer-events: auto; }

        /* project index rows: a soft glass highlight with a cyan edge */
        .proj-row {
          display: flex; align-items: center; gap: 14px; width: 100%;
          padding: 11px 10px; border-radius: 10px; text-align: left; color: #cbd5e1;
          font: 0.8rem ui-monospace, SFMono-Regular, Menlo, monospace;
          box-shadow: inset 2px 0 0 transparent;
          transition: background .25s, color .25s, box-shadow .25s;
        }
        .proj-row > span:first-child { color: #7dd3fc; }
        .proj-row > span:nth-child(2) { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .proj-row:hover { background: rgba(125,211,252,0.09); color: #fff; box-shadow: inset 2px 0 0 #7dd3fc; }

        /* soft dark wash so hero text stays readable over the glass screens */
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
          <Marks />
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

          {/* =========================== THE WORLD ===========================
              fixed behind everything. Headline, platform, ring of screens and
              the planet all live in here and react to scroll + mouse. */}
          <World
            worldRef={worldRef}
            items={WORLD_ITEMS}
            onPick={(i, it) => it.cmd && goTerminal(it.cmd)}
            vars={{ "--rb": 0.4, "--d-sy": "56%", "--d-sh": "62vh", "--d-cy": "46%" }}
            type={
              <>
                <div className="world-kicker">Tanisha Sonkar · Software developer</div>
                <h1 className="giant special-gothic">
                  <span className="sr-only">Portfolio of Tanisha Sonkar</span>
                  <Slam text="PORTFOLIO" trigger="ready" delay={250} />
                </h1>
              </>
            }
            subject={
              <div className="relative flex h-full w-full items-center justify-center">
                <ClientOnly>
                  <RenderModel key={scene}>
                    {scene === "uranus" ? <Uranus /> : <Astronaut />}
                  </RenderModel>
                </ClientOnly>

                {/* Floating orbit icons: appear in the final act, when there is room for them */}
                <div className="nav-orbit fx-in-2 absolute left-1/2 top-1/2 z-40 hidden -translate-x-1/2 -translate-y-1/2 lg:block">
                  <Navigation />
                </div>
              </div>
            }
          />

          {/* ============================ ACT 1: HOME ============================ */}
          <section
            ref={actRefs[0]}
            className="pointer-events-none relative z-10 flex min-h-[100svh] w-full items-end px-[var(--m)] pb-[12vh] lg:pb-[11vh]"
          >
            <div className="hero-wash" />

            <div className="relative grid w-full items-end gap-8 lg:grid-cols-[minmax(24rem,1fr)_auto_1fr]">
              {/* left: who + what */}
              <div className="max-w-md">
                <div className="reveal pointer-events-auto" style={{ "--i": 0 }}>
                  <PromptLine cmd="./portfolio --launch" className="!tracking-[0.05em]" />
                </div>
                <p className="reveal mt-4 font-mono text-lg text-slate-200 sm:text-xl" style={{ "--i": 1 }}>
                  I build <Typewriter phrases={TYPED_PHRASES} />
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

              {/* centre: the two actions */}
              <div
                className="reveal pointer-events-auto flex flex-wrap items-center justify-start gap-4 lg:justify-center"
                style={{ "--i": 3 }}
              >
                <button type="button" onClick={() => goTerminal("about")} className="fx-btn fx-btn-primary">
                  Know More
                </button>
                <button type="button" onClick={() => goTerminal("contact")} className="fx-btn fx-btn-soft">
                  Hire Me
                </button>
              </div>

              {/* right: what you are looking at, and the scene switch */}
              <div className="fx-out-4 pointer-events-none hidden justify-end lg:flex">
                <div className="w-[230px]">
                  <Panel title="01 / TARGET" className="pointer-events-auto">
                    <div className="special-gothic text-xl text-white">{target.name}</div>
                    <div className="mt-2 space-y-0.5 font-mono text-[0.65rem] tracking-[0.18em]">
                      {target.rows.map(([k, v]) => (
                        <div key={k} className="flex justify-between">
                          <span className="text-slate-400">{k}</span>
                          <span className="text-sky-200">{v}</span>
                        </div>
                      ))}
                    </div>
                    <div className="fx-seg mt-4 self-start">
                      {["uranus", "astronaut"].map((s) => (
                        <button key={s} type="button" data-on={String(scene === s)} onClick={() => setScene(s)}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </Panel>
                </div>
              </div>
            </div>

            {/* Scroll cue */}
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

          {/* ================== ACT 2: INTERFACE (12-col bento) ================== */}
          <section
            ref={actRefs[1]}
            className="pointer-events-none relative z-10 flex min-h-[100svh] w-full items-center justify-center px-[var(--m)] py-24"
          >
            <div className="mx-auto w-full max-w-[1280px]">
              <SectionHead
                n="02"
                label="Interface"
                aside="Terminal / Index / Status"
                lines={["Talk to the", "terminal"]}
              >
                Everything lives behind a command. Type one, tap a shortcut, or click any tile.
              </SectionHead>

              <div className="mt-10 grid gap-4 lg:auto-rows-[168px] lg:grid-cols-12">
                {/* TERMINAL: the hero of the bento */}
                <Tilt className="reveal pointer-events-auto h-full lg:col-span-7 lg:row-span-3" max={3}>
                  <Panel pad={false} className="h-full">
                    <Terminal
                      externalCommand={externalCommand}
                      onScene={setScene}
                      start={termStart}
                    />
                  </Panel>
                </Tilt>

                {/* PROJECT INDEX */}
                <div className="reveal bento-item pointer-events-auto lg:col-span-5 lg:row-span-2" style={{ "--i": 1 }}>
                  <div className="sp-tile rise">
                    <Panel title="02 / Projects" className="h-full">
                      {projects.length === 0 ? (
                        <div className="font-mono text-sm text-slate-400">No projects yet.</div>
                      ) : (
                        <ol className="divide-y divide-white/10">
                          {projects.slice(0, 4).map((p, i) => (
                            <li key={i}>
                              <button
                                type="button"
                                className="proj-row"
                                onClick={() => sendCommand("projects")}
                              >
                                <span>{String(i + 1).padStart(2, "0")}</span>
                                <span>{p.title || p.name || `project-${i + 1}`}</span>
                                <span>↗</span>
                              </button>
                            </li>
                          ))}
                        </ol>
                      )}
                      <Link className="fx-chip mt-4 self-start" href={ROUTES.projects}>
                        Full gallery →
                      </Link>
                    </Panel>
                  </div>
                </div>

                {/* CONTACT */}
                <div className="reveal bento-item pointer-events-auto lg:col-span-5" style={{ "--i": 2 }}>
                  <div className="sp-tile rise">
                    <Panel title="03 / Say hello" tone="indigo" className="h-full">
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
                style={{ "--i": 6 }}
              >
                ↑ ↓ history · tab to complete · ctrl + L to clear
              </p>
            </div>
          </section>

          {/* ========================== ACT 3: NAVIGATE ========================== */}
          <section
            ref={actRefs[2]}
            className="pointer-events-none relative z-10 flex min-h-[100svh] w-full flex-col items-center px-[var(--m)] pb-16 pt-28"
          >
            <div className="mx-auto w-full max-w-[1280px]">
              <SectionHead
                n="03"
                label="Navigate"
                aside="Choose an orbit"
                lines={["Pick a", "direction"]}
              >
                Each orbiting icon is a way around the site. Hover to see where it goes.
              </SectionHead>

              {/* Phones and tablets: the orbit icons are desktop-sized, so give small screens plain links */}
              <div
                className="reveal pointer-events-auto mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:hidden"
                style={{ "--i": 1 }}
              >
                {MOBILE_LINKS.map((l) =>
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

            <div className="reveal pointer-events-auto mt-auto pt-14" style={{ "--i": 2 }}>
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