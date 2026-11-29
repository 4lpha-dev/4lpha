"use client";

import { useEffect, useState } from "react";
import LoadingVisual from "./LoadingVisual";
import "./LoadingScreen.css";

export default function LoadingScreen() {
  const [mounted, setMounted] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let hasShown = false;
    let showTimer;

    // Display the loader only if loading takes longer than 300ms.
    showTimer = setTimeout(() => {
      if (cancelled) return;

      hasShown = true;
      setMounted(true);
    }, 300);

    const finishLoading = async () => {
      await document.fonts.ready;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (cancelled) return;

          clearTimeout(showTimer);

          // If the loader was displayed, hide it smoothly.
          if (hasShown) {
            setExiting(true);
          }
        });
      });
    };

    if (document.readyState === "complete") {
      finishLoading();
    } else {
      window.addEventListener("load", finishLoading, { once: true });
    }

    return () => {
      cancelled = true;
      clearTimeout(showTimer);
      window.removeEventListener("load", finishLoading);
    };
  }, []);

  const handleTransitionEnd = (event) => {
    if (
      event.target !== event.currentTarget ||
      event.propertyName !== "opacity" ||
      !exiting
    ) {
      return;
    }

    setMounted(false);
  };

  if (!mounted) return null;

  return (
    <div
      className={`loader-screen ${exiting ? "loader-screen--exit" : ""}`}
      onTransitionEnd={handleTransitionEnd}
      aria-label="Loading 4LPHA"
      role="status"
    >
      <LoadingVisual />
    </div>
  );
}
