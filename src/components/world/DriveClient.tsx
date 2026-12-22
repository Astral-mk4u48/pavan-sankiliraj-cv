"use client";

import { useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { MotionConfig } from "framer-motion";

const WorldCanvas = dynamic(() => import("@/components/world/WorldCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[100svh] w-full items-center justify-center bg-[#0C0D10] text-[#F2F1EC]">
      <div className="flex items-center gap-3 font-mono text-xs">
        <span
          aria-hidden="true"
          className="inline-block h-2 w-2 rounded-full bg-[#E11D48]"
        />
        <span>Mounting 3D studio at /drive...</span>
      </div>
    </div>
  ),
});

export function DriveClient() {
  const router = useRouter();

  const handleExit = useCallback(() => {
    router.push("/");
  }, [router]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <main className="h-[100svh] w-full overflow-hidden bg-[#0C0D10]">
        <WorldCanvas onExit={handleExit} />
      </main>
    </MotionConfig>
  );
}
