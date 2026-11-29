"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import "./PageIntro.css";

export default function PageIntro({ title, onComplete }) {
  const [exiting, setExiting] = useState(false);

  const letters = Array.from(title);

  useEffect(() => {
    const timer = setTimeout(() => {
      setExiting(true);
    }, 1550);

    return () => clearTimeout(timer);
  }, [title]);

  return (
    <motion.div
      className="page-intro"
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{
        duration: 0.45,
        ease: [0.22, 1, 0.36, 1],
      }}
      onAnimationComplete={() => {
        if (exiting) onComplete?.();
      }}
      aria-label={`${title} page`}
      role="status"
    >
      <div className="page-intro__content">
        <div className="page-intro__letters">
          {letters.map((letter, index) => (
            <motion.span
              key={`${letter}-${index}`}
              className={
                letter === " " ? "page-intro__space" : "page-intro__letter"
              }
              initial={{
                opacity: 0,
                y: 24,
                scale: 0.85,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              transition={{
                delay: 0.15 + index * 0.09,
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {letter === " " ? "\u00A0" : letter}
            </motion.span>
          ))}
        </div>

        <motion.div
          className="page-intro__line"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{
            delay: 0.65,
            duration: 0.65,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      </div>
    </motion.div>
  );
}
