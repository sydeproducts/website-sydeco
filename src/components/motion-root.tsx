"use client";

import { Engine } from "@/engine/next";
import { setupMotion } from "@/motion/setup";

export function MotionRoot() {
  return <Engine setup={setupMotion} />;
}
