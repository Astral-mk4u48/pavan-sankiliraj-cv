import { SITE_CONFIG } from "@/data/portfolio";

export function Footer() {
  return (
    <footer className="border-t border-rule py-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-5 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>© 2026 {SITE_CONFIG.name}</p>
        <p>Built with Next.js, Three.js, and Rapier.</p>
      </div>
    </footer>
  );
}
