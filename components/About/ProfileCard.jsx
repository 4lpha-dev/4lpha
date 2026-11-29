"use client";

import { memo, useEffect, useRef } from "react";
import { FaWhatsapp, FaLinkedinIn } from "react-icons/fa";
import { SiGmail } from "react-icons/si";

import "./ProfileCard.css";
import Image from "next/image";

// --------------------------------------------------
// Profile Card Themes
// --------------------------------------------------

const THEMES = {
  dark: {
    "--pc-frame": "rgba(10, 19, 35, 0.88)",
    "--pc-frame-edge": "rgba(0, 229, 255, 0.12)",
    "--pc-frame-highlight": "rgba(255, 255, 255, 0.06)",
    "--pc-frame-shadow":
      "0 22px 44px -20px rgba(0, 0, 0, 0.8), 0 6px 16px -8px rgba(0, 0, 0, 0.5)",
    "--pc-tile": "linear-gradient(180deg, #101c35 0%, #080f1e 100%)",
    "--pc-tile-edge": "rgba(0, 229, 255, 0.15)",
    "--pc-tile-highlight": "rgba(255, 255, 255, 0.08)",
    "--pc-tile-shadow": "0 4px 10px -4px rgba(0, 0, 0, 0.7)",
    "--pc-ink": "#ffffff",
    "--pc-muted": "rgba(220, 235, 245, 0.65)",
    "--pc-hover": "brightness(1.12)",
    "--pc-press": "brightness(0.8)",
    "--pc-shade": "rgba(0, 5, 12, 0.45)",
  },
};

// --------------------------------------------------
// Holographic Effects
// --------------------------------------------------

const FOIL = {
  "--pc-blend": "color-dodge",
  "--pc-holo-filter": "hue-rotate(0deg)",
  "--pc-sheen": "rgba(0, 229, 255, 0.18)",
};

// Subtle grain texture for the holographic layer.
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0 0 0 0 1'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>",
)}")`;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// --------------------------------------------------
// Profile Card Component
// --------------------------------------------------

const ProfileCard = ({
  avatarUrl = "",
  name = "Founder Name",
  title = "Frontend Developer",
  handle = "4lpha.member",
  status = "4LPHA Team",
  statusColor = "#00E5FF",
  whatsappUrl = "",
  linkedinUrl = "",
  email = "",
  showUserInfo = true,

  radius = 16,
  holo = 0.8,
  glare = 0.5,
  enableTilt = true,
  tiltStrength = 10,
  parallax = 6,
  intro = true,

  className = "",
}) => {
  const rootRef = useRef(null);
  const engineRef = useRef(null);

  // Keep the latest settings available without restarting
  // the animation engine on every render.
  const settingsRef = useRef({
    enableTilt,
    tiltStrength,
    parallax,
    intro,
  });

  // Keep the latest settings without restarting the animation engine.
  settingsRef.current = {
    enableTilt,
    tiltStrength,
    parallax,
    intro,
  };

  // --------------------------------------------------
  // Pointer & Tilt Animation Engine
  // --------------------------------------------------

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const size = {
      width: root.offsetWidth,
      height: root.offsetHeight,
    };

    const x = { p: 0, v: 0, target: 0 };
    const y = { p: 0, v: 0, target: 0 };
    const light = { p: 0, target: 0 };

    let raf = 0;
    let last = 0;
    let slowUntil = 0;

    // Update CSS variables used by the visual effects.
    const write = () => {
      const settings = settingsRef.current;

      const strength =
        settings.enableTilt && !reducedMotion ? settings.tiltStrength : 0;

      const tilt = Math.min(1, Math.hypot(x.p, y.p));
      const style = root.style;

      style.setProperty(
        "--pc-light-x",
        `${((x.p + 1) * 0.5 * size.width).toFixed(1)}px`,
      );

      style.setProperty(
        "--pc-light-y",
        `${((y.p + 1) * 0.5 * size.height).toFixed(1)}px`,
      );

      style.setProperty("--pc-pointer-x", `${((x.p + 1) * 50).toFixed(2)}%`);

      style.setProperty("--pc-pointer-y", `${((y.p + 1) * 50).toFixed(2)}%`);

      style.setProperty("--pc-band-x", `${(50 + x.p * 15).toFixed(2)}%`);

      style.setProperty("--pc-band-y", `${(50 + y.p * 15).toFixed(2)}%`);

      style.setProperty("--pc-rotate-x", `${(y.p * strength).toFixed(3)}deg`);

      style.setProperty("--pc-rotate-y", `${(-x.p * strength).toFixed(3)}deg`);

      style.setProperty(
        "--pc-shift-x",
        `${(x.p * (reducedMotion ? 0 : settings.parallax)).toFixed(2)}px`,
      );

      style.setProperty(
        "--pc-shift-y",
        `${(y.p * (reducedMotion ? 0 : settings.parallax)).toFixed(2)}px`,
      );

      style.setProperty("--pc-reach", tilt.toFixed(4));
      style.setProperty("--pc-tilt", (tilt * light.p).toFixed(4));
      style.setProperty("--pc-active", light.p.toFixed(4));
    };

    // Smooth spring-based animation.
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;

      const slow = now < slowUntil;
      const stiffness = slow ? 24 : 120;
      const damping = slow ? 9 : 16;

      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / steps;

      for (let i = 0; i < steps; i++) {
        for (const axis of [x, y]) {
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h;

          axis.p += axis.v * h;
        }
      }

      const tau = light.target > light.p ? 0.18 : slow ? 0.9 : 0.45;

      light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau));

      write();

      const moving =
        Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 ||
        Math.abs(y.v) > 0.0005 ||
        Math.abs(light.target - light.p) > 0.002;

      if (moving) {
        raf = requestAnimationFrame(frame);
      } else {
        x.p = x.target;
        y.p = y.target;
        light.p = light.target;

        write();
        raf = 0;
      }
    };

    // Start the animation only when necessary.
    const wake = () => {
      if (raf) return;

      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    // Set the pointer target.
    const aim = (nx, ny, active = true) => {
      x.target = clamp(nx, -1, 1);
      y.target = clamp(ny, -1, 1);
      light.target = active ? 1 : 0;

      slowUntil = 0;
      wake();
    };

    // Convert pointer coordinates into normalized values.
    const aimAt = (event) => {
      const rect = root.getBoundingClientRect();

      if (!rect.width || !rect.height) return;

      aim(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        ((event.clientY - rect.top) / rect.height) * 2 - 1,
      );
    };

    const release = () => aim(0, 0, false);

    const onEnter = (event) => {
      if (event.pointerType === "mouse") {
        aimAt(event);
      }
    };

    const onMove = (event) => {
      if (event.pointerType === "mouse") {
        aimAt(event);
      }
    };

    const onLeave = (event) => {
      if (event.pointerType === "mouse") {
        release();
      }
    };

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);

    // Keep card dimensions updated when the layout changes.
    const observer = new ResizeObserver(() => {
      size.width = root.offsetWidth;
      size.height = root.offsetHeight;
      write();
    });

    observer.observe(root);

    engineRef.current = { aim, release, write };

    // Initial holographic entrance.
    if (settingsRef.current.intro && !reducedMotion) {
      x.p = 0.62;
      y.p = -0.55;
      light.p = 1;

      slowUntil = performance.now() + 1400;

      write();
      wake();
    } else {
      write();
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();

      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);

      engineRef.current = null;
    };
  }, []);

  // Update tilt settings without recreating the animation engine.
  useEffect(() => {
    engineRef.current?.write();
  }, [enableTilt, tiltStrength, parallax]);

  // --------------------------------------------------
  // Component Styling
  // --------------------------------------------------

  return (
    <div
      ref={rootRef}
      className={`profile-card ${className}`.trim()}
      style={{
        ...THEMES.dark,
        ...FOIL,

        "--pc-radius": `${Math.max(0, radius)}px`,
        "--pc-holo": clamp(holo, 0, 1),
        "--pc-glare": clamp(glare, 0, 1),
        "--pc-parallax": `${Math.max(0, parallax)}px`,
        "--pc-status": statusColor,
        "--pc-grain": GRAIN,
      }}
    >
      <div className="profile-card__body">
        <div className="profile-card__tile">
          {/* Holographic lighting layers */}
          <span className="profile-card__sheen" />

          <span className="profile-card__holo">
            <span className="profile-card__holo-glow" />
            <span className="profile-card__holo-shift" />
          </span>

          {/* Temporary image until the team photos are ready */}
          <Image
            className="profile-card__photo"
            src={avatarUrl || "/Images/team-placeholder.jpg"}
            alt={name || "4LPHA Team Member"}
            width={800}
            height={1000}
            sizes="(max-width: 768px) 100vw, 340px"
            priority={false}
            draggable={false}
          />

          {/* Gradient overlay for readable text */}
          <span className="profile-card__scrim" />

          <div className="profile-card__info">
            {name && <h3 className="profile-card__name">{name}</h3>}

            {title && <p className="profile-card__title">{title}</p>}
          </div>

          <span className="profile-card__tile-rim" />
        </div>

        {/* Founder information and contact action */}
        {showUserInfo && (
          <div className="profile-card__footer">
            <div className="profile-card__meta">
              {handle && (
                <span className="profile-card__handle">@{handle}</span>
              )}

              {status && <span className="profile-card__status">{status}</span>}
            </div>

            <div className="profile-card__socials">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  className="profile-social-link social-link-whatsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`WhatsApp ${name}`}
                  title="WhatsApp"
                >
                  <FaWhatsapp />
                </a>
              )}

              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  className="profile-social-link social-link-linkedin"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`LinkedIn ${name}`}
                  title="LinkedIn"
                >
                  <FaLinkedinIn />
                </a>
              )}

              {email && (
                <a
                  href={`mailto:${email}`}
                  className="profile-social-link social-link-gmail"
                  aria-label={`Gmail ${name}`}
                  title="Gmail"
                >
                  <SiGmail />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Final lighting and frame layers */}
        <span className="profile-card__glare" />
        <span className="profile-card__shade" />
        <span className="profile-card__rim" />
      </div>
    </div>
  );
};

export default memo(ProfileCard);
