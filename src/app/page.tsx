import { SITE_CONFIG } from "@/data/portfolio";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
      <h1 className="text-[clamp(2.5rem,6vw,4.25rem)] font-bold leading-[1.05]">
        {SITE_CONFIG.name}
      </h1>
      <p className="mt-4 max-w-[60ch] text-lg text-ink-secondary">{SITE_CONFIG.bio}</p>
    </main>
  );
}
