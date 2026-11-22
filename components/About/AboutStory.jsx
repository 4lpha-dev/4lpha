"use client";

import { motion } from "motion/react";

// --------------------------------------------------
// Our Story Section
// --------------------------------------------------

export default function AboutStory({ content }) {
  return (
    <div className="about-story">
      {/* Section Heading */}
      <motion.div
        className="about-section-heading"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <span className="about-eyebrow">{content.eyebrow}</span>

        <h1 className="about-heading">{content.title}</h1>
      </motion.div>

      {/* Story Content Card */}
      <motion.div
        className="about-story-card"
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{
          duration: 0.7,
          delay: 0.1,
          ease: "easeOut",
        }}
      >
        <span className="about-story-decoration" />

        <p>{content.description}</p>

        {/* Decorative corner accent */}
        <span className="about-story-corner" />
      </motion.div>
    </div>
  );
}
