"use client";

import { motion } from "motion/react";

// --------------------------------------------------
// About Timeline
// --------------------------------------------------

export default function AboutTimeline({ items = [] }) {
  return (
    <div className="about-timeline">
      <div className="about-timeline-track">
        {/* Vertical timeline line */}
        <span className="about-timeline-line" />

        {items.map((item, index) => (
          <motion.div
            className="about-timeline-item"
            key={item.id}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{
              duration: 0.5,
              delay: index * 0.12,
            }}
          >
            {/* Timeline Indicator */}
            <span className="about-timeline-dot" />

            {/* Timeline Text */}
            <div className="about-timeline-content">
              <span className="about-timeline-label">{item.label}</span>

              <p>{item.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
