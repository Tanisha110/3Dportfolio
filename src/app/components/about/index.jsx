"use client";
import React, { useState } from "react";
import { Panel } from "../fix";

/*
  Your original About content, restyled as glass bento tiles.
  Text, images and the position-of-responsibilities list are yours; the
  only content edits are marked with "// UPDATED".
*/

const experience = [
  { role: "Head — Digital Design", org: "IGNUS 2026", period: "Dec 2025 – Feb 2026", skills: ["Graphic Design", "Figma", "Adobe Illustrator"] },
  { role: "Head — Digital Design", org: "Prometeo 2026, IIT Jodhpur", period: "Nov 2025 – Feb 2026", skills: ["Graphic Design", "Adobe Illustrator", "Figma"] },
  { role: "Social Media Manager", org: "Frame-X, IIT Jodhpur", period: "Aug 2024 – Jul 2025", skills: ["Social Media", "Content Strategy", "Graphic Design", "Figma", "Video Editing", "Da Vinci resolve", "Adobe premiere pro"] },
  { role: "Core Member", org: "Society of Alumni Affairs, IIT Jodhpur", period: "Aug 2024 – Apr 2025", skills: ["Community Management"] },
  { role: "Assistant Head Media", org: "IGNUS 2025", period: "Dec 2024 – Feb 2025", skills: ["Social Media", "Video Editing", "Da Vinci resolve", "Adobe premiere pro"] },
  // UPDATED: added from your resume
  { role: "National Semi-Finalist", org: "Flipkart GRiD 7.0", period: "Top 48 of 160k participants", skills: [] },
];

// UPDATED: added from your resume
const bny = [
  "Set up a multi-node Hyperledger Besu network with QBFT consensus.",
  "Built a Java + Web3j layer connecting a funds-control engine to the chain, with a switch to disable on-chain writes without downtime.",
  "Wrote Solidity contracts and hashing to record transactions on-chain, plus the deployment pipeline.",
  "Designed a reconciliation process that flags ledger vs on-chain balance mismatches.",
];

/* One bento cell: scroll reveal + the tilted spatial wrapper + a glass tile */
function Tile({ span, title, tone, delay = 0, children, pad = true }) {
  return (
    <div className={`reveal bento-item pointer-events-auto ${span}`} style={{ "--i": delay }}>
      <div className="sp-tile">
        <Panel title={title} tone={tone} pad={pad} className="h-full">
          {children}
        </Panel>
      </div>
    </div>
  );
}

const AboutDetails = () => {
  const [activeExp, setActiveExp] = useState(null);

  return (
    <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-12">
      {/* About me */}
      <Tile span="md:col-span-8 md:row-span-2" title="01 / About me" delay={1}>
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <img
            src="/background/mmee.png"
            alt="Tanisha"
            className="h-32 w-32 shrink-0 rounded-full object-cover ring-1 ring-white/25"
          />
          {/* UPDATED: "second year" -> final year, and blockchain added */}
          <p className="text-left font-light leading-relaxed text-slate-300">
            Hey, I&apos;m an explorer — not of galaxies (yet), but of code, circuits, and creativity.
            Currently navigating my final year in Electrical Engineering at IIT Jodhpur, I&apos;ve
            charted paths through web development, launched into app development, and am now
            orbiting the exciting worlds of machine learning and blockchain. Like any good space
            mission, I believe in curiosity, collaboration, and building things that make a
            difference. If you&apos;re up for creating something stellar, I&apos;d love to connect.
          </p>
        </div>
      </Tile>

      {/* Education */}
      <Tile span="md:col-span-4" title="02 / Education" tone="indigo" delay={2}>
        <p className="text-left font-light leading-relaxed text-slate-300">
          - Indian Institute of Technology Jodhpur <br />
          - Electrical Engineering Major <br />
          <span className="font-mono text-xs tracking-[0.12em] text-slate-400">
            EXPECTED GRADUATION 2027 · CGPA 7.20
          </span>
        </p>
      </Tile>

      {/* Code with purpose */}
      <Tile span="md:col-span-4" title="03 / Motto" delay={3}>
        <h2 className="special-gothic text-2xl uppercase leading-tight text-white">
          Code with purpose.
        </h2>
      </Tile>

      {/* GitHub languages */}
      <Tile span="md:col-span-4" title="04 / Languages" tone="indigo" delay={4} pad={false}>
        <img
          className="h-auto w-full p-3"
          src="https://github-readme-stats.vercel.app/api/top-langs/?username=Tanisha110&theme=transparent&hide_border=true&title_color=7573a5&hide=prs,issues&text_color=eeeeee&icon_color=7573a5&text_bold=false"
          alt="Tanisha110 top languages"
          loading="lazy"
        />
      </Tile>

      {/* GitHub stats */}
      <Tile span="md:col-span-8" title="05 / GitHub" delay={5} pad={false}>
        <img
          className="h-auto w-full p-3"
          src="https://github-readme-stats.vercel.app/api?username=Tanisha110&theme=transparent&hide_border=true&title_color=7573a5&hide=prs,issues&text_color=eeeeee&icon_color=7573a5&text_bold=false"
          alt="Tanisha110 GitHub stats"
          loading="lazy"
        />
      </Tile>

      {/* Technical skills */}
      <Tile span="md:col-span-8" title="06 / Technical skills" tone="indigo" delay={6}>
        {/* UPDATED: icons for docker, mongodb, flask, express, solidity, pytorch, opencv, figma, illustrator added */}
        <img
          className="h-auto w-full"
          src="https://skillicons.dev/icons?i=js,html,css,anaconda,bootstrap,c,cpp,java,matlab,nextjs,nodejs,express,py,flask,react,sklearn,pytorch,opencv,tailwind,threejs,mongodb,docker,solidity,vscode,git,github,pandas,numpy,figma,ai"
          alt="Tanisha110 skills"
          loading="lazy"
        />
      </Tile>

      {/* Non-technical skills */}
      <Tile span="md:col-span-4" title="07 / Non-technical" delay={7}>
        <p className="text-left text-lg font-light leading-relaxed text-slate-300">
          - Social Media Management <br />
          - DaVinci Resolve <br />
          - Graphic Design
        </p>
      </Tile>

      {/* UPDATED: internship, from your resume */}
      <Tile span="md:col-span-12" title="08 / Experience" tone="indigo" delay={8}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div className="special-gothic text-xl uppercase text-white">
            BNY · Software Engineering Intern
          </div>
          <div className="font-mono text-[0.65rem] tracking-[0.16em] text-slate-400">
            MAY – JUL 2026 · 10 WEEKS
          </div>
        </div>
        <div className="mt-1 text-sm text-sky-200/80">Blockchain / Funds Control Engineering</div>
        <ul className="mt-4 grid gap-x-8 gap-y-2 text-sm leading-relaxed text-slate-300 md:grid-cols-2">
          {bny.map((t) => (
            <li key={t} className="flex gap-3">
              <span className="mt-[0.55em] h-1 w-1 shrink-0 bg-sky-300" />
              {t}
            </li>
          ))}
        </ul>
      </Tile>

      {/* Position of responsibilities */}
      <Tile span="md:col-span-12" title="09 / Positions of responsibility" delay={9}>
        <div className="w-full divide-y divide-white/10">
          {experience.map((item, i) => {
            const open = activeExp === i;
            const expandable = item.skills.length > 0;
            return (
              <div
                key={i}
                className={`group flex flex-col gap-2 py-4 sm:flex-row sm:items-center ${
                  expandable ? "cursor-pointer" : ""
                }`}
                onClick={() => expandable && setActiveExp(open ? null : i)}
              >
                <div
                  className="mt-1 h-2 w-2 shrink-0 rounded-full transition-all duration-200 sm:mt-0"
                  style={{
                    background: open ? "#7dd3fc" : "#7573a5",
                    boxShadow: open ? "0 0 8px #7dd3fc" : "0 0 4px #7573a5",
                  }}
                />
                <div className="flex-1 sm:ml-4">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-base font-semibold text-white/90 transition-colors group-hover:text-white">
                      {item.role}
                    </span>
                    <span className="font-mono text-xs text-white/40">{item.period}</span>
                  </div>
                  <span className="text-sm text-[#a5a3d6]">{item.org}</span>

                  {open && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.skills.map((s) => (
                        <span key={s} className="fx-chip">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Tile>
    </div>
  );
};

export default AboutDetails;