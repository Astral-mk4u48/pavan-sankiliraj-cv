"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Header } from "@/components/cv/Header";
import { Hero } from "@/components/cv/Hero";
import { ProjectLedger } from "@/components/cv/ProjectLedger";
import { Credentials } from "@/components/cv/Credentials";
import { DrivePortal } from "@/components/cv/DrivePortal";
import { Footer } from "@/components/cv/Footer";

const loadWorldCanvas = () => import("@/components/world/WorldCanvas");

const WorldCanvas = dynamic(loadWorldCanvas, {
  ssr: false,
  loading: () => (
    <div className="flex h-[100svh] w-full items-center justify-center bg-world">
      <p className="font-mono text-sm text-ink-secondary">
        Loading 3D studio...
      </p>
    </div>
  ),
});

export default function HomePage() {
  const [mode, setMode] = useState<"cv" | "world">("cv");
  const cvWrapperRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const savedScrollYRef = useRef(0);
  const prefetchedRef = useRef(false);

  const handlePrefetch = useCallback(() => {
    if (prefetchedRef.current) return;
    prefetchedRef.current = true;
    void loadWorldCanvas();
  }, []);

  const handleEnterWorld = useCallback((trigger: HTMLButtonElement | null) => {
    lastTriggerRef.current = trigger;
    savedScrollYRef.current = window.scrollY;
    setMode("world");
  }, []);

  const handleExitWorld = useCallback(() => {
    setMode("cv");
  }, []);

  useEffect(() => {
    const cvNode = cvWrapperRef.current;
    if (mode === "world") {
      if (cvNode) cvNode.setAttribute("inert", "");
      document.body.style.overflow = "hidden";
    } else {
      if (cvNode) cvNode.removeAttribute("inert");
      document.body.style.overflow = "";
      window.scrollTo({ top: savedScrollYRef.current, behavior: "instant" });
      if (lastTriggerRef.current) {
        lastTriggerRef.current.focus({ preventScroll: true });
        lastTriggerRef.current = null;
      }
    }
  }, [mode]);

  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={cvWrapperRef} className="min-h-[100svh] bg-page text-ink">
        <Header onDrive={handleEnterWorld} onPrefetch={handlePrefetch} />
        <main id="main-content">
          <Hero />
          <ProjectLedger />
          <Credentials />
          <DrivePortal onDrive={handleEnterWorld} onPrefetch={handlePrefetch} />
        </main>
        <Footer />
      </div>

      <AnimatePresence>
        {mode === "world" ? (
          <motion.div
            key="world-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 h-[100svh] w-full bg-world"
          >
            <WorldCanvas onExit={handleExitWorld} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
