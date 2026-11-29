"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { usePathname } from "next/navigation";
import PageIntro from "./PageIntro";

const PageIntroContext = createContext(null);

const PAGE_TITLES = {
  services: "SERVICES",
  portfolio: "PORTFOLIO",
  about: "ABOUT",
  contact: "CONTACT",
  "join-us": "JOIN US",
};

export function PageIntroProvider({ children }) {
  const pathname = usePathname();

  const [activeIntro, setActiveIntro] = useState(null);

  const activeIntroRef = useRef(null);
  const callbackRef = useRef(null);
  const visitedPagesRef = useRef(new Set());

  const hasSeenPageIntro = useCallback((page) => {
    return visitedPagesRef.current.has(page.toLowerCase());
  }, []);

  const showPageIntro = useCallback((page, onComplete) => {
    const pageKey = page.toLowerCase();
    const title = PAGE_TITLES[pageKey];

    if (!title) return false;
    if (activeIntroRef.current) return false;
    if (visitedPagesRef.current.has(pageKey)) return false;

    visitedPagesRef.current.add(pageKey);

    activeIntroRef.current = pageKey;
    callbackRef.current = onComplete || null;

    setActiveIntro({
      page: pageKey,
      title,
    });

    return true;
  }, []);

  const handleIntroComplete = useCallback(() => {
    setActiveIntro(null);
  }, []);

  // Automatically show Join Us intro when entering its route.
  useEffect(() => {
    if (pathname === "/join-us") {
      showPageIntro("join-us");
    }
  }, [pathname, showPageIntro]);

  // Lock scrolling during the intro.
  // Run the callback only after the intro has disappeared and scrolling is restored.
  useEffect(() => {
    if (activeIntro) {
      const html = document.documentElement;
      const body = document.body;

      const previousHtmlOverflow = html.style.overflow;
      const previousBodyOverflow = body.style.overflow;

      html.style.overflow = "hidden";
      body.style.overflow = "hidden";

      return () => {
        html.style.overflow = previousHtmlOverflow;
        body.style.overflow = previousBodyOverflow;
      };
    }

    const callback = callbackRef.current;
    callbackRef.current = null;
    activeIntroRef.current = null;

    if (!callback) return;

    const frameId = requestAnimationFrame(() => {
      callback();
    });

    return () => cancelAnimationFrame(frameId);
  }, [activeIntro]);

  return (
    <PageIntroContext.Provider
      value={{
        showPageIntro,
        hasSeenPageIntro,
        isIntroActive: Boolean(activeIntro),
      }}
    >
      {children}

      {activeIntro && (
        <PageIntro
          key={activeIntro.page}
          title={activeIntro.title}
          onComplete={handleIntroComplete}
        />
      )}
    </PageIntroContext.Provider>
  );
}

export function usePageIntro() {
  const context = useContext(PageIntroContext);

  if (!context) {
    throw new Error("usePageIntro must be used inside PageIntroProvider");
  }

  return context;
}
