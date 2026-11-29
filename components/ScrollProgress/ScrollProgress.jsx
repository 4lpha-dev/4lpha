"use client";

import { motion, useScroll, useSpring } from "motion/react";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();

  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed left-0 top-0 z-[9998] h-[5px] w-full origin-left bg-gradient-to-r from-[#006B80] via-[#00A6BD] to-[#00D5E8] shadow-[0_0_10px_rgba(0,229,255,0.25)]"
    />
  );
}
