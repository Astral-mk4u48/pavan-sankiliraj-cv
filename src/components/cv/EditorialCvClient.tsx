"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { MotionConfig } from "framer-motion";
import type { BuildDossierItem } from "@/lib/github";
import { BootSequence } from "@/components/cv/BootSequence";
import { TopBar } from "@/components/cv/TopBar";
import { HeroXRay } from "@/components/cv/HeroXRay";
import { BioSection } from "@/components/cv/BioSection";
import { BuildsWorkbench } from "@/components/cv/BuildsWorkbench";
import { SkillsMatrix } from "@/components/cv/SkillsMatrix";
import { HonorsLedger } from "@/components/cv/HonorsLedger";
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

interface EditorialCvClientProps {
  builds: BuildDossierItem[];
  syncMode: "live-isr" | "seed-fallback";
  syncedAt: string;
}

export function EditorialCvClient({
  builds,
  syncMode,
  syncedAt,
}: EditorialCvClientProps) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getClientThemeSnapshot,
    getServerThemeSnapshot,
  );
  const [cadMode, setCadMode] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [activeSpecProject, setActiveSpecProject] =
    useState<BuildDossierItem | null>(null);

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

  // Full document navigation guarantees 3D foliage/leaves initialize cleanly on /drive.
  const handleLaunchDrive = useCallback(() => {
    window.location.assign("/drive");
  }, []);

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
          onLaunchDrive={handleLaunchDrive}
        />
        <main id="main-content">
          <HeroXRay />
          <BioSection />
          <BuildsWorkbench
            builds={builds}
            syncMode={syncMode}
            syncedAt={syncedAt}
            onOpenSpecs={setActiveSpecProject}
            onLaunchDrive={handleLaunchDrive}
          />
          <SkillsMatrix />
          <HonorsLedger />
          <DrivePortal onLaunchDrive={handleLaunchDrive} />
        </main>
        <Footer />
      </div>

      <CadOverlay active={cadMode} />
      <ProjectSpecModal
        project={activeSpecProject}
        onClose={() => setActiveSpecProject(null)}
        onLaunchDrive={handleLaunchDrive}
      />
      <AstralShell
        open={terminalOpen}
        builds={builds}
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
