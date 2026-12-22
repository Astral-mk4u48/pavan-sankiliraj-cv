"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { MotionConfig } from "framer-motion";
import type { ProjectItem } from "@/data/portfolio";
import { BootSequence } from "@/components/cv/BootSequence";
import { TopBar } from "@/components/cv/TopBar";
import { HeroXRay } from "@/components/cv/HeroXRay";
import { BuilderStory } from "@/components/cv/BuilderStory";
import { BuildsShowcase } from "@/components/cv/BuildsShowcase";
import { DrivePortal } from "@/components/cv/DrivePortal";
import { Footer } from "@/components/cv/Footer";
import { AstralShell } from "@/components/cv/AstralShell";
import { CadOverlay } from "@/components/cv/CadOverlay";
import { ProjectSpecModal } from "@/components/cv/ProjectSpecModal";

const THEME_EVENT = "astral-theme-change";

function subscribeTheme(onStoreChange: () => void) {
  window.addEventListener(THEME_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getClientThemeSnapshot(): "light" | "dark" {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerThemeSnapshot(): "light" | "dark" {
  return "light";
}

export function EditorialCvClient() {
  const router = useRouter();
  const theme = useSyncExternalStore(
    subscribeTheme,
    getClientThemeSnapshot,
    getServerThemeSnapshot,
  );
  const [cadMode, setCadMode] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [activeSpecProject, setActiveSpecProject] =
    useState<ProjectItem | null>(null);

  const applyTheme = useCallback((next: "light" | "dark") => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("astral-theme", next);
    } catch {
      // Storage may be unavailable.
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  const handleToggleTheme = useCallback(() => {
    applyTheme(theme === "light" ? "dark" : "light");
  }, [applyTheme, theme]);

  const handleToggleCad = useCallback(() => {
    setCadMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.dataset.cad = "on";
      } else {
        delete document.documentElement.dataset.cad;
      }
      return next;
    });
  }, []);

  const handleLaunchDrive = useCallback(() => {
    router.push("/drive");
  }, [router]);

  useEffect(() => {
    return () => {
      delete document.documentElement.dataset.cad;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (
        event.key === "/" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !typing
      ) {
        event.preventDefault();
        setTerminalOpen(true);
        return;
      }

      if (event.key === "Escape" && !activeSpecProject && terminalOpen) {
        setTerminalOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeSpecProject, terminalOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <BootSequence />
      <div className="min-h-[100svh] bg-canvas text-ink">
        <TopBar
          theme={theme}
          cadMode={cadMode}
          terminalOpen={terminalOpen}
          onToggleTheme={handleToggleTheme}
          onToggleCad={handleToggleCad}
          onToggleTerminal={() => setTerminalOpen((open) => !open)}
        />
        <main id="main-content">
          <HeroXRay />
          <BuilderStory />
          <BuildsShowcase onOpenSpecs={setActiveSpecProject} />
          <DrivePortal />
        </main>
        <Footer />
      </div>

      <CadOverlay active={cadMode} />
      <ProjectSpecModal
        project={activeSpecProject}
        onClose={() => setActiveSpecProject(null)}
      />
      <AstralShell
        open={terminalOpen}
        theme={theme}
        cadMode={cadMode}
        onToggleOpen={() => setTerminalOpen((open) => !open)}
        onClose={() => setTerminalOpen(false)}
        onSetTheme={applyTheme}
        onToggleCad={handleToggleCad}
        onOpenProject={setActiveSpecProject}
        onLaunchDrive={handleLaunchDrive}
      />
    </MotionConfig>
  );
}
