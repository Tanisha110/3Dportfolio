"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { Environment } from "@react-three/drei";

/*
  WHY `resize` IS SET:
  By default R3F re-measures its container with getBoundingClientRect() every
  time the page scrolls (debounced ~50ms). That rect INCLUDES CSS transforms.
  Your planet stage is scaled/translated while you scroll, so as soon as you
  stop, R3F sees a "new size", resizes the WebGL buffer and rebuilds the camera
  projection. That is the jump you see right after the scroll stops.

    scroll: false      -> never re-measure on scroll
    offsetSize: true   -> measure the LAYOUT size (offsetWidth/Height), which
                          CSS transforms do not change
*/
export default function RenderModel({ children }) {
  return (
    <Suspense fallback={null}>
      <Canvas
        camera={{ position: [0, 0, 5] }}
        dpr={[1, 1.5]}
        gl={{ powerPreference: "high-performance", antialias: true }}
        resize={{ scroll: false, offsetSize: true }}
      >
        {children}
        <Environment preset="dawn" />
      </Canvas>
    </Suspense>
  );
}