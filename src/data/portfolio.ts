export type ProjectStatus = "LIVE" | "IN DEV" | "HARDWARE" | "REPO" | "ARCHIVED";
export type ProjectDomain =
  | "Hardware & Robotics"
  | "Full-Stack & AI"
  | "Infrastructure";

export interface ProjectSpec {
  label: string;
  value: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  year: string;
  category: "Systems" | "Web" | "AI & Hardware" | "Full-Stack";
  domain: ProjectDomain;
  status: ProjectStatus;
  summary: string;
  details: string;
  problem: string;
  architecture: string;
  outcome: string;
  architectureNotes: string;
  specs: ProjectSpec[];
  stack: string[];
  liveUrl?: string;
  repoUrl?: string;
  internalRoute?: string;
  featured: boolean;
  /** Optional accent tint for the 3D monolith plaque */
  plaqueAccent?: string;
}

export interface BuilderChapter {
  id: string;
  title: string;
  period: string;
  body: string;
  notes: string[];
}

export interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  summary: string;
  highlights: string[];
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface RecognitionItem {
  title: string;
  organization: string;
  year: string;
  note: string;
}

export interface HonorLedgerItem {
  year: string;
  title: string;
  organization: string;
  impact: string;
  featured?: boolean;
}

export const SITE_CONFIG = {
  name: "Pavan Sankiliraj",
  handle: "@Astral-mk4u48",
  role: "Student developer, hardware-software integrator, and systems builder",
  education: "CHS9 · Class of 2030",
  location: "Coppell, TX",
  email: "me@pavan-sankiliraj.cv",
  githubUrl: "https://github.com/Astral-mk4u48",
  domain: "https://pavan-sankiliraj-cv.vercel.app",
  bio: "Freshman at Coppell High School 9 (Class of 2030) focused on robotics, CS&E, and AI—building bare-metal Linux homelabs, ESP32-S3 hardware, full-stack systems, and independent volunteer community websites.",
  portalHeadline: "Take the wheel.",
  portalSubtext:
    "Drive through astral-node, projects, and the robotics overlook inside an isolated Three.js and Rapier studio.",
  portalButtonLabel: "Launch /drive",
} as const;

export const FEATURED_RECOGNITION = {
  badge: "MAY 2026 · DISTRICT HONOR",
  title: "Coppell ISD Board of Trustees — Academic Achievement Recognition",
  detail:
    "Formally called up and honored by the Coppell ISD Board of Trustees for placing 3rd in the District.",
} as const;

export const BUILDER_CHAPTERS: BuilderChapter[] = [
  {
    id: "hardware-bare-metal",
    title: "Hardware & Bare Metal",
    period: "2024 — 2027",
    body: "I prefer understanding the metal underneath the abstraction. I converted a Dell Latitude 7480 motherboard into a 32GB headless Ubuntu 24.04 LTS homelab (astral-node) paired with M.2 SATA and a dual-bay 2TB HDD dock. On the bench, I build StarkCore ESP32-S3 hardware with 1602 I2C displays for Texas TSA, engineered a vacuum-formed parabolic solar reflector (DRSEF 3rd Place), and am researching an AI-optimized Morphing Lattice Tumbleweed Rover for DRSEF Senior Division.",
    notes: [
      "astral-node: Dell Latitude 7480 · 32GB DDR4 · M.2 SATA + dual-bay 2TB HDD dock",
      "Embedded: ESP32-S3 · 1602 I2C LCD · MicroPython & C++ sensor loops",
      "Research: DRSEF parabolic solar reflector (3rd) & Senior Division Tumbleweed Rover",
    ],
  },
  {
    id: "production-software-ai",
    title: "Production Software & AI",
    period: "2025 — 2026",
    body: "Software has to stay reliable past launch day. I build web platforms, multi-tenant webhook pipelines, and AI workflows using Next.js, TypeScript, FastAPI, Supabase, LangGraph, Ollama, Docker, and Upstash Redis. Alongside my core systems work, I take on independent volunteer community web development to ship practical tools for local organizations.",
    notes: [
      "Stack: Next.js · TypeScript · FastAPI · Supabase · LangGraph · Ollama",
      "Infra: Outbound Redis telemetry · BullMQ retry queues · Cloudflare DNS",
      "Outreach: Independent volunteer community web development",
    ],
  },
  {
    id: "leadership-discipline",
    title: "Leadership & Discipline",
    period: "2024 — Present",
    body: "I serve as CTO of America 4 Africa (A4A) and Co-Executive & Student Central Technician Operator of Water the Willow, a youth-led 501(c)(3) non-profit. Outside the terminal, I maintain NJHS membership with 250+ service hours, train in MATHCOUNTS problem-solving, and practice Taekwondo 4x/week as a Brown Belt at Vanguard Martial Arts.",
    notes: [
      "America 4 Africa (A4A): Chief Technology Officer (architecture & infra)",
      "Water the Willow 501(c)(3): Co-Executive & Student Central Technician Operator",
      "Discipline: NJHS 250+ service hrs · MATHCOUNTS · Taekwondo Brown Belt (4x/wk)",
    ],
  },
];

/**
 * Single source of truth for both the Editorial CV (/) and the 3D studio (/drive).
 * Keep this file import-free so scripts/sync-portfolio-data.mjs can transpile it standalone.
 */
export const PROJECTS: ProjectItem[] = [
  {
    slug: "morphing-lattice-tumbleweed-rover",
    title: "Morphing Lattice Tumbleweed Rover",
    year: "2026–2027",
    category: "AI & Hardware",
    domain: "Hardware & Robotics",
    status: "IN DEV",
    summary:
      "DRSEF Senior Division rover using an AI-optimized morphing lattice structure for wind-driven mobility and terrain anchoring.",
    details:
      "Active 2026–2027 Dallas Regional Science & Engineering Fair (DRSEF) Senior Division research project combining structural simulation, PyTorch optimization, CAD prototyping, and embedded ESP32-S3 control.",
    problem:
      "Fixed-geometry wind-driven rovers lose traction, bounce erratically, and cannot anchor across uneven terrain.",
    architecture:
      "Offline Python/PyTorch optimization evaluates compliant lattice stiffness configurations, exporting parametric CAD shells paired with ESP32-S3 IMU orientation polling and C++ actuation.",
    outcome:
      "Active Senior Division DRSEF research platform iterating on adaptive rolling geometry and terrain anchoring.",
    architectureNotes:
      "Offline Python/PyTorch optimization evaluates compliant lattice stiffness configurations, exporting parametric CAD shells paired with ESP32-S3 IMU orientation polling and C++ actuation.",
    specs: [
      { label: "Division", value: "DRSEF Senior (2026–2027)" },
      { label: "MCU", value: "ESP32-S3 (C++)" },
      { label: "Optimizer", value: "Python / PyTorch" },
      { label: "Frame", value: "Parametric CAD Lattice" },
    ],
    stack: ["Python", "PyTorch", "C++", "ESP32-S3", "CAD"],
    featured: true,
  },
  {
    slug: "astral-node-telemetry",
    title: "astral-node Homelab & Telemetry",
    year: "2026",
    category: "Systems",
    domain: "Infrastructure",
    status: "LIVE",
    summary:
      "Distributed observability pipeline streaming live CPU, memory, and daemon metrics off a headless Dell Latitude 7480 Ubuntu homelab.",
    details:
      "Managed by PM2 on astral-node (Dell Latitude 7480, 32GB DDR4, M.2 SATA + dual-bay 2TB HDD dock, Ubuntu 24.04 LTS). Pushes structured snapshots outbound to Upstash Redis for a Vercel-hosted Next.js telemetry dashboard.",
    problem:
      "Needed 24/7 visibility into homelab health and background daemons without exposing inbound home network ports or running a heavy monitoring stack.",
    architecture:
      "PM2 collector pushes signed telemetry heartbeats outbound over HTTPS into Upstash Redis with short TTL keys; the Next.js dashboard reads Redis directly from Vercel.",
    outcome:
      "Live HTTP 200 observability console decoupled from home ISP hiccups with zero inbound port forwarding.",
    architectureNotes:
      "PM2 collector pushes signed telemetry heartbeats outbound over HTTPS into Upstash Redis with short TTL keys; the Next.js dashboard reads Redis directly from Vercel.",
    specs: [
      { label: "Host", value: "Dell Latitude 7480 (32GB DDR4)" },
      { label: "Storage", value: "M.2 SATA + Dual-Bay 2TB HDD" },
      { label: "OS / Mesh", value: "Ubuntu 24.04 LTS · Tailscale" },
      { label: "Pipeline", value: "PM2 -> Upstash Redis -> Vercel" },
    ],
    stack: ["Ubuntu 24.04 LTS", "Docker", "Tailscale", "PM2", "Upstash Redis", "Next.js"],
    liveUrl: "https://astral-node-telemetry.vercel.app",
    repoUrl: "https://github.com/Astral-mk4u48/astral-node-telemetry",
    featured: true,
  },
  {
    slug: "water-the-willow",
    title: "Water the Willow",
    year: "2025–Present",
    category: "Web",
    domain: "Full-Stack & AI",
    status: "IN DEV",
    summary:
      "Active 501(c)(3) youth-led non-profit platform for volunteer shift scheduling, event operations, and verified service-hour tracking.",
    details:
      "Built as Co-Executive and Student Central Technician Operator for Water the Willow (waterthewillow.org). Currently under active development for upcoming community drives, shift check-ins, and reporting workflows.",
    problem:
      "Managing youth-led volunteer events across spreadsheets created fragmented signups and slow service-hour verification.",
    architecture:
      "Relational PostgreSQL schema for shift slots, check-in states, and CSV hour-ledger exports behind a mobile-first Next.js and TypeScript web platform.",
    outcome:
      "Active / In Development flagship platform supporting Water the Willow's 501(c)(3) volunteer logistics.",
    architectureNotes:
      "Relational PostgreSQL schema for shift slots, check-in states, and CSV hour-ledger exports behind a mobile-first Next.js and TypeScript web platform.",
    specs: [
      { label: "Status", value: "Active / In Development" },
      { label: "Entity", value: "501(c)(3) Non-Profit" },
      { label: "Role", value: "Co-Exec & Central Tech Op" },
      { label: "Domain", value: "waterthewillow.org" },
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL"],
    featured: true,
  },
  {
    slug: "multi-tenant-event-analytics",
    title: "Multi-Tenant Event Analytics",
    year: "2026",
    category: "Full-Stack",
    domain: "Infrastructure",
    status: "LIVE",
    summary:
      "Multi-tenant event ingestion engine and cryptographically signed outbound webhook delivery platform.",
    details:
      "Isolated tenant API keys backed by PostgreSQL Row-Level Security, Redis/BullMQ durable worker queues with exponential backoff retries, HMAC-SHA256 signing, and a live delivery log dashboard.",
    problem:
      "Unreliable downstream webhook receivers can block API ingestion requests and drop critical tenant events.",
    architecture:
      "Decouples fast ingestion acknowledgment from outbound HTTP delivery using Redis/BullMQ workers, HMAC-SHA256 payload signatures, and RLS-isolated delivery attempt tables.",
    outcome:
      "Production-deployed multi-tenant platform with verifiable tenant isolation and retry visibility.",
    architectureNotes:
      "Decouples fast ingestion acknowledgment from outbound HTTP delivery using Redis/BullMQ workers, HMAC-SHA256 payload signatures, and RLS-isolated delivery attempt tables.",
    specs: [
      { label: "Isolation", value: "PostgreSQL RLS" },
      { label: "Queue", value: "Redis / BullMQ" },
      { label: "Security", value: "HMAC-SHA256 Signing" },
      { label: "Deploy", value: "Live on Vercel" },
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Redis", "BullMQ", "Vercel"],
    liveUrl: "https://multi-tenant-event-analytics.vercel.app",
    repoUrl: "https://github.com/Astral-mk4u48/multi-tenant-event-analytics",
    featured: true,
  },
  {
    slug: "esp32-microcontroller-frameworks",
    title: "StarkCore ESP32-S3",
    year: "2025–2026",
    category: "AI & Hardware",
    domain: "Hardware & Robotics",
    status: "HARDWARE",
    summary:
      "Texas TSA embedded hardware model pairing an ESP32-S3 controller with a 1602 I2C display and asynchronous sensor telemetry.",
    details:
      "Standalone Texas TSA competition hardware model running custom MicroPython and C++ routines for environmental sensor polling, character LCD status framing, and real-time local diagnostics within constrained SRAM and power budgets.",
    problem:
      "Blocking sensor reads stall embedded LCD refreshes and drop live local telemetry updates during demonstrations.",
    architecture:
      "Non-blocking polling scheduler separates I2C 1602 character updates from sensor sampling and diagnostic state framing inside static SRAM buffers.",
    outcome:
      "Standalone Texas TSA hardware competition model delivering responsive local readout and reliable battery-powered sensor telemetry.",
    architectureNotes:
      "Non-blocking polling scheduler separates I2C 1602 character updates from sensor sampling and diagnostic state framing inside static SRAM buffers.",
    specs: [
      { label: "Event", value: "Texas TSA Hardware Model" },
      { label: "MCU", value: "ESP32-S3 (240MHz)" },
      { label: "Display", value: "1602 Character I2C" },
      { label: "Format", value: "Standalone Hardware Build" },
    ],
    stack: ["ESP32-S3", "MicroPython", "C++", "I2C/Sensors"],
    featured: true,
  },
  {
    slug: "pavan-sankiliraj-cv",
    title: "pavan-sankiliraj.cv 3D Engine",
    year: "2026",
    category: "Full-Stack",
    domain: "Full-Stack & AI",
    status: "LIVE",
    summary:
      "Dual-architecture portfolio isolating a zero-WebGL editorial CV at / from a drivable Three.js and Rapier world at /drive.",
    details:
      "Syncs a single source-of-truth TypeScript module into the Vite-built 3D studio while keeping the main CV fast, accessible, and completely free of heavy WebGL bundles.",
    problem:
      "Embedding Three.js physics directly inside a portfolio CV hurts initial load speed, SEO, and readability on mobile.",
    architecture:
      "Next.js App Router isolates the lightweight CV at / with weekly GitHub ISR and mounts the Vite world-engine iframe exclusively on /drive over an origin-checked postMessage bridge.",
    outcome:
      "Zero Three.js bytes shipped on / with a full interactive 3D world waiting at /drive.",
    architectureNotes:
      "Next.js App Router isolates the lightweight CV at / with weekly GitHub ISR and mounts the Vite world-engine iframe exclusively on /drive over an origin-checked postMessage bridge.",
    specs: [
      { label: "CV Route", value: "/ (0 KB Three.js)" },
      { label: "3D Route", value: "/drive (Isolated)" },
      { label: "Physics", value: "Rapier 3D WASM" },
      { label: "Sync", value: "Weekly GitHub ISR" },
    ],
    stack: ["Next.js", "TypeScript", "Three.js", "Rapier", "Framer Motion"],
    internalRoute: "/drive",
    liveUrl: "https://pavan-sankiliraj-cv.vercel.app",
    repoUrl: "https://github.com/Astral-mk4u48/pavan-sankiliraj-cv",
    featured: true,
  },
  {
    slug: "rune-health",
    title: "Rune Health",
    year: "2025–2026",
    category: "Full-Stack",
    domain: "Full-Stack & AI",
    status: "ARCHIVED",
    summary:
      "Completed AI-powered health platform featuring macro charting, natural-language food logging, and 400+ exercise guides.",
    details:
      "Completed full-stack build engineered with Next.js, Supabase PostgreSQL with Row-Level Security, Google OAuth, Resend, and Gemini 2.5 Flash. Preserved as a live demo and no longer in active development.",
    problem:
      "Manual calorie logging and scattered workout spreadsheets make daily nutrition and training tracking slow.",
    architecture:
      "Gemini 2.5 Flash transforms free-text meal entries into validated JSON macro records persisted per user under Supabase RLS policies.",
    outcome:
      "Completed/archived full-stack build preserved as a live demo (no longer in active development), featuring 400+ exercises, 500+ recipes, and charting.",
    architectureNotes:
      "Gemini 2.5 Flash transforms free-text meal entries into validated JSON macro records persisted per user under Supabase RLS policies.",
    specs: [
      { label: "Database", value: "Supabase PostgreSQL + RLS" },
      { label: "AI Layer", value: "Gemini 2.5 Flash" },
      { label: "Catalog", value: "400+ Exercises · 500+ Recipes" },
      { label: "Deploy", value: "Archived (Live Demo)" },
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Gemini 2.5 Flash", "Resend"],
    liveUrl: "https://therunehealth.vercel.app/login",
    repoUrl: "https://github.com/Astral-mk4u48/aurahealth",
    featured: false,
  },
  {
    slug: "a4a-platform",
    title: "America 4 Africa (A4A)",
    year: "2026–Present",
    category: "Web",
    domain: "Full-Stack & AI",
    status: "LIVE",
    summary:
      "Digital fundraising infrastructure, donation portal routing, and campaign platform built as CTO of America 4 Africa.",
    details:
      "Coordinates campaign web architecture, donor routing reliability, and promotional landing layouts for regional aid initiatives.",
    problem:
      "Aid campaigns needed trustworthy, fast-loading donation routing without complex operational overhead.",
    architecture:
      "Static-first responsive platform deployed on Vercel with streamlined donation routing links and clear campaign structure.",
    outcome:
      "Live digital infrastructure powering ongoing America 4 Africa outreach.",
    architectureNotes:
      "Static-first responsive platform deployed on Vercel with streamlined donation routing links and clear campaign structure.",
    specs: [
      { label: "Role", value: "Chief Technology Officer" },
      { label: "Focus", value: "Fundraising & Routing Infra" },
      { label: "Host", value: "Vercel" },
      { label: "Source", value: "GitHub Public Repo" },
    ],
    stack: ["HTML/CSS", "JavaScript", "Cloudflare DNS", "Vercel"],
    liveUrl: "https://a4a-cmsn.vercel.app",
    repoUrl: "https://github.com/Astral-mk4u48/A4A",
    featured: false,
  },
  {
    slug: "astral-node",
    title: "astral-node Bare Metal",
    year: "2026",
    category: "Systems",
    domain: "Infrastructure",
    status: "HARDWARE",
    summary:
      "Headless Ubuntu 24.04 LTS homelab built from a stripped Dell Latitude 7480 motherboard with 32GB DDR4 and dual-bay 2TB HDD dock.",
    details:
      "Low-power bare-metal Linux node orchestrating Docker containers, Tailscale exit-node routing, PM2 background daemons, Upstash Redis sync, and remote workspaces.",
    problem:
      "Running always-on services on cloud VMs gets expensive and limits hands-on Linux infrastructure learning.",
    architecture:
      "Repurposed Latitude 7480 logic board configured headless with M.2 SATA boot storage, dual-bay 2TB HDD dock for data, Tailscale mesh networking, and PM2 process supervision.",
    outcome:
      "Silent, reliable 24/7 home server powering telemetry, containers, and remote development.",
    architectureNotes:
      "Repurposed Latitude 7480 logic board configured headless with M.2 SATA boot storage, dual-bay 2TB HDD dock for data, Tailscale mesh networking, and PM2 process supervision.",
    specs: [
      { label: "Board", value: "Dell Latitude 7480" },
      { label: "Memory", value: "32GB DDR4" },
      { label: "Storage", value: "M.2 SATA + Dual-Bay 2TB HDD Dock" },
      { label: "OS / Stack", value: "Ubuntu 24.04 · Docker · Tailscale" },
    ],
    stack: ["Ubuntu 24.04 LTS", "Docker", "Tailscale", "PM2", "Git"],
    featured: false,
  },
  {
    slug: "coding-buds-platform",
    title: "Coding Buds Platform",
    year: "2025–2026",
    category: "Web",
    domain: "Full-Stack & AI",
    status: "LIVE",
    summary:
      "Frontend architecture and mentorship tutorial tracks built during tenure as Web Developer & Python Club Tutor.",
    details:
      "Refactored responsive layouts for student devices, built step-by-step instructional pages, and mentored peers in Python fundamentals (past role).",
    problem:
      "Beginner programming tracks needed clear, mobile-friendly tutorial layouts that loaded instantaneously on school devices.",
    architecture:
      "Componentized static web structure paired with serverless form routing over Cloudflare DNS and Vercel.",
    outcome:
      "Shipped live demo and tutorial repository used by student learners.",
    architectureNotes:
      "Componentized static web structure paired with serverless form routing over Cloudflare DNS and Vercel.",
    specs: [
      { label: "Role", value: "Former Web Dev & Python Tutor" },
      { label: "Period", value: "2025–2026 (Past Role)" },
      { label: "Deploy", value: "Vercel" },
      { label: "Source", value: "Coding-Buds-Tutorial" },
    ],
    stack: ["HTML/CSS", "JavaScript", "Python", "Cloudflare DNS", "Vercel"],
    liveUrl: "https://coding-buds-demo.vercel.app",
    repoUrl: "https://github.com/Astral-mk4u48/Coding-Buds-Tutorial",
    featured: false,
  },
  {
    slug: "reboot-servers",
    title: "ReBoot Servers",
    year: "2025–2026",
    category: "AI & Hardware",
    domain: "Hardware & Robotics",
    status: "HARDWARE",
    summary:
      "Custom 3D-printed tower enclosures turning refurbished laptop motherboards into silent home servers with UPS backup.",
    details:
      "Hardware teardown and enclosure design repurposing decommissioned logic boards with vertical airflow channels, battery UPS failover, and front-panel status readouts.",
    problem:
      "Functional laptop motherboards are routinely discarded when screens or hinges fail, even though they make efficient low-wattage servers.",
    architecture:
      "Parametric 3D-printed vertical chimney chassis aligning custom standoffs with stock heatsink blowers and integrated battery power retention.",
    outcome:
      "Reusable hardware architecture extending retired laptop silicon into home infrastructure.",
    architectureNotes:
      "Parametric 3D-printed vertical chimney chassis aligning custom standoffs with stock heatsink blowers and integrated battery power retention.",
    specs: [
      { label: "Enclosure", value: "3D-Printed Vertical Tower" },
      { label: "Core", value: "Laptop Logic Boards" },
      { label: "Power", value: "Battery UPS Failover" },
      { label: "Process", value: "Hardware Teardown & CAD" },
    ],
    stack: ["3D Prototyping", "Hardware Teardown", "Ubuntu 24.04 LTS", "UPS Power"],
    featured: false,
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    label: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "C++", "SQL", "HTML/CSS"],
  },
  {
    label: "Full-Stack & AI",
    items: ["Next.js", "React", "FastAPI", "Supabase", "LangGraph", "Ollama", "Vercel"],
  },
  {
    label: "Hardware & Embedded",
    items: ["ESP32-S3", "MicroPython", "I2C/Sensors", "3D Prototyping", "Hardware Teardown"],
  },
  {
    label: "Systems & Infra",
    items: [
      "Ubuntu 24.04 LTS",
      "Docker",
      "Tailscale",
      "PM2",
      "Cloudflare DNS",
      "Upstash Redis",
      "Git",
    ],
  },
];

export const HONORS_LEDGER: HonorLedgerItem[] = [
  {
    year: "2026",
    title: "CISD Board of Trustees Academic Achievement Recognition",
    organization: "Coppell ISD Board of Trustees · May 2026",
    impact:
      "Formally called up and honored by the Coppell ISD Board of Trustees for placing 3rd in the District.",
    featured: true,
  },
  {
    year: "2026",
    title: "Dallas Regional Science & Engineering Fair (DRSEF)",
    organization: "Junior Division — Physics & Astronomy",
    impact:
      "3rd Place regionally for a vacuum-formed parabolic solar reflector with measured thermal efficiency data.",
  },
  {
    year: "2026–2027",
    title: "DRSEF Senior Division Research",
    organization: "Independent Engineering Research",
    impact:
      "AI-Optimized Morphing Lattice Tumbleweed Rover for adaptive wind-driven mobility and terrain anchoring.",
  },
  {
    year: "Present",
    title: "America 4 Africa (A4A) — CTO",
    organization: "Youth Humanitarian Initiative",
    impact:
      "Leading technical architecture, donation routing, and digital platform infrastructure.",
  },
  {
    year: "Present",
    title: "Water the Willow — Co-Executive & Student Central Technician Operator",
    organization: "501(c)(3) Youth-Led Non-Profit (waterthewillow.org)",
    impact:
      "Operating non-profit platform engineering and volunteer logistics (Status: Active / In Development).",
  },
  {
    year: "Present",
    title: "Texas TSA Competitor",
    organization: "Technology Student Association",
    impact:
      "Competing in Computer Science, Web Design, and Architectural Design (StarkCore ESP32-S3 hardware model).",
  },
  {
    year: "2026",
    title: "National Junior Honor Society (NJHS)",
    organization: "Community Service & Leadership",
    impact: "250+ verified hours of community service.",
  },
  {
    year: "2025–2026",
    title: "Coding Buds — Former Web Developer & Python Club Tutor",
    organization: "Student Mentorship Organization (Past Role)",
    impact:
      "Built web platform features and mentored students in Python fundamentals.",
  },
  {
    year: "Ongoing",
    title: "MATHCOUNTS",
    organization: "Competition Mathematics",
    impact: "Competition mathematics study and problem-solving training.",
  },
  {
    year: "Ongoing",
    title: "Taekwondo Brown Belt",
    organization: "Vanguard Martial Arts",
    impact: "4x/week training — discipline, focus, and consistency.",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: "Chief Technology Officer (CTO)",
    organization: "America 4 Africa (A4A)",
    period: "Present",
    summary:
      "Leading technical architecture and digital platform infrastructure for regional aid campaigns.",
    highlights: [
      "Architected donation routing reliability and campaign web infrastructure.",
      "Aligned platform performance with donor outreach and transparency goals.",
    ],
  },
  {
    role: "Co-Executive & Student Central Technician Operator",
    organization: "Water the Willow (501(c)(3))",
    period: "Present",
    summary:
      "Building active volunteer operations tooling and managing technical logistics (Status: Active / In Development).",
    highlights: [
      "Developing waterthewillow.org shift registration and verified service-hour tracking.",
      "Coordinating live technical operations for youth-led non-profit drives.",
    ],
  },
  {
    role: "Former Web Developer & Python Club Tutor",
    organization: "Coding Buds",
    period: "2025–2026",
    summary:
      "Built web platform features and mentored students in Python fundamentals (past role).",
    highlights: [
      "Delivered responsive mentorship layouts and tutorial tracks.",
      "Guided peer learners through foundational Python programming exercises.",
    ],
  },
];

export const RECOGNITION: RecognitionItem[] = [
  {
    title: "CISD Board of Trustees Academic Achievement Recognition",
    organization: "Coppell ISD Board of Trustees",
    year: "May 2026",
    note: "Formally called up and honored by the Coppell ISD Board of Trustees for placing 3rd in the District.",
  },
  {
    title: "3rd Place (Junior Division: Physics & Astronomy)",
    organization: "Dallas Regional Science & Engineering Fair (DRSEF)",
    year: "2026",
    note: "Vacuum-formed parabolic solar reflector with measured thermal efficiency data.",
  },
  {
    title: "National Junior Honor Society (NJHS)",
    organization: "Community Service & Leadership",
    year: "2026",
    note: "250+ verified hours of community service.",
  },
  {
    title: "Texas TSA Competitor",
    organization: "Technology Student Association",
    year: "Present",
    note: "Computer Science, Web Design, and Architectural Design (StarkCore ESP32-S3 model).",
  },
  {
    title: "MATHCOUNTS",
    organization: "Competition Mathematics",
    year: "Ongoing",
    note: "Competition mathematics study and problem-solving training.",
  },
  {
    title: "Taekwondo Brown Belt",
    organization: "Vanguard Martial Arts",
    year: "Ongoing",
    note: "4x/week training — discipline, focus, and consistency.",
  },
];
