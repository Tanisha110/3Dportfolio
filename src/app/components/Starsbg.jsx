"use client";
import React, { useEffect, useState } from "react";

/*
  Same look, cheaper: all stars are created once (no state updates every
  500ms), and they move with transform/opacity only, which the browser can
  animate without layout or paint. The keyframes live here, so this no longer
  depends on a global `move` animation.
*/
const makeStars = (n) =>
  Array.from({ length: n }, (_, i) => ({
    id: i,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    dx: `${(Math.random() - 0.5) * 60}px`,
    dy: `${(Math.random() - 0.5) * 60}px`,
    dur: `${Math.random() * 5 + 15}s`,
    delay: `${-Math.random() * 15}s`,
  }));

const Starsbg = () => {
  const [stars, setStars] = useState([]);
  useEffect(() => setStars(makeStars(25)), []);

  return (
    <div className="fixed top-0 left-0 w-full h-full -z-10 overflow-hidden">
      <style>{`
        @keyframes fxStarDrift {
          from { transform: translate3d(0, 0, 0); opacity: 0.35; }
          to   { transform: translate3d(var(--dx), var(--dy), 0); opacity: 1; }
        }
      `}</style>
      {stars.map((s) => (
        <div
          key={s.id}
          className="absolute rounded-full bg-white w-[2px] h-[2px]"
          style={{
            top: s.top,
            left: s.left,
            "--dx": s.dx,
            "--dy": s.dy,
            animation: `fxStarDrift ${s.dur} ${s.delay} ease-in-out infinite alternate`,
          }}
        />
      ))}
    </div>
  );
};

export default Starsbg;