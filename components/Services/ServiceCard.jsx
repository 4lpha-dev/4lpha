"use client";

import Image from "next/image";
import GhostCursor from "../AnimationLibraries/GhostCursor";

export default function ServiceCard({ service, index, isArabic }) {
  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className={`service-card-content relative flex h-full flex-col p-6 sm:p-8 lg:p-10 ${
        isArabic ? "text-right" : "text-left"
      }`}
    >
      {/* Background Effects */}
      <div className="service-card-effects" aria-hidden="true">
        <div className="service-card-grid" />

        <div className="service-card-cursor">
          <GhostCursor
            color="#00D5E8"
            size={80}
            trailLength={50}
            inertia={0.5}
            turbulence={0.5}
            drift={0.3}
            bloomStrength={0.6}
            grainIntensity={0.05}
            detail={1}
            brightness={1}
            bloomRadius={1}
            edgeIntensity={0}
            fadeDelayMs={1000}
            fadeDurationMs={1500}
            clickPuff
            intro
          />
        </div>

        <span className="service-card-watermark">{service.number}</span>
      </div>

      {/* Main Content */}
      <div className="service-card-inner">
        {/* Top Bar */}
        <div className="service-card-top">
          <div className="service-card-category">
            <span className="service-card-status" />
            <span>{service.category}</span>
          </div>

          <span className="service-card-counter">
            0{index + 1} <span>/ 03</span>
          </span>
        </div>

        {/* Heading */}
        <div className="service-card-heading">
          <span className="service-card-eyebrow">
            {isArabic ? "خدمات 4LPHA" : "4LPHA SERVICES"}
          </span>

          <h2>{service.title}</h2>

          <p>{service.description}</p>
        </div>

        {/* Divider */}
        <div className="service-card-divider" />

        {/* Tags */}
        <div className="service-card-section">
          <h3>{isArabic ? "نطاق الخدمة" : "WHAT WE OFFER"}</h3>

          <div className="service-card-tags">
            {service.tags.map((tag) => (
              <span key={tag} className="service-card-tag">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="service-card-section service-card-features-section">
          <h3>{isArabic ? "لماذا تختارنا؟" : "WHY CHOOSE US"}</h3>

          <ul className="service-card-features">
            {service.features.map((feature) => (
              <li key={feature}>
                <span className="service-card-check">✓</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <div className="service-card-footer">
          <a href="#contact" className="service-card-cta">
            <span>{service.cta}</span>
            <span className="service-card-cta-icon" aria-hidden="true">
              ↗
            </span>
          </a>

          <span className="service-card-footer-label">
            4LPHA <span>•</span> {service.number}
          </span>
        </div>
      </div>
    </div>
  );
}
