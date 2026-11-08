import React from "react";
import Image from "next/image";
import { Panel } from "../fix";

/*
  One project as a glass tile. Same props as before:
    name, description, demoLink, imageUrl
  plus `index` (set by ProjectList) for the numbered label and the scroll anchor.
*/
const ProjectLayout = ({ name, title, description, demoLink, imageUrl, index = 0 }) => {
  const heading = name || title || `Project ${index + 1}`;
  const n = String(index + 1).padStart(2, "0");

  return (
    <div
      id={`proj-${index}`}
      className="reveal bento-item pointer-events-auto scroll-mt-28"
      style={{ "--i": (index % 3) + 1 }}
    >
      <div className="sp-tile">
        <Panel title={`${n} / Project`} tone={index % 2 ? "indigo" : "cyan"} className="h-full">
          {imageUrl && (
            <div className="relative mb-4 h-44 w-full overflow-hidden">
              <Image
                src={imageUrl}
                alt={heading}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/15" />
            </div>
          )}

          <h3 className="special-gothic text-lg uppercase leading-tight text-white">{heading}</h3>

          {description && (
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{description}</p>
          )}

          {demoLink && (
            <a
              href={demoLink}
              target="_blank"
              rel="noopener noreferrer"
              className="fx-btn fx-btn-soft mt-5 self-start !px-4 !py-2.5 !text-[0.68rem]"
            >
              Visit page / GitHub →
            </a>
          )}
        </Panel>
      </div>
    </div>
  );
};

export default ProjectLayout;