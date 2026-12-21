"use client";

interface WorldCanvasProps {
  onExit: () => void;
}

export default function WorldCanvas({ onExit }: WorldCanvasProps) {
  return (
    <div className="relative flex h-[100svh] w-full items-center justify-center bg-world">
      <button
        type="button"
        onClick={onExit}
        className="fixed left-4 top-4 z-50 inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-md bg-ink px-4 text-sm font-medium text-white transition-colors hover:bg-accent"
      >
        Exit to CV
      </button>
      <p className="font-mono text-sm text-ink-secondary">
        Loading 3D studio...
      </p>
    </div>
  );
}
