export type ProjectStatus = "Live" | "Hardware" | "Archived" | "In Build";

export interface ProjectSpec {
  label: string;
  value: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  year: string;
  category: "Systems" | "Web" | "AI & Hardware" | "Full-Stack";
  status: ProjectStatus;
  summary: string;
  details: string;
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

export const SITE_CONFIG = {
  name: "Pavan Sankiliraj",
  handle: "@Astral-mk4u48",
  role: "Student developer, hardware-software integrator, and systems builder",
  education: "Coppell High School 9 — Class of 2030",
  location: "Coppell, TX",
  email: "me@pavan-sankiliraj.cv",
  githubUrl: "https://github.com/Astral-mk4u48",
  domain: "https://pavan-sankiliraj-cv.vercel.app",
  bio: "Freshman at Coppell High School 9 (Class of 2030) building bare-metal Linux infrastructure, embedded ESP32-S3 hardware, and full-stack TypeScript and Python web systems.",
  portalHeadline: "Take the wheel.",
  portalSubtext:
    "Drive through astral-node, projects, and the robotics overlook inside an isolated Three.js and Rapier studio.",
  portalButtonLabel: "Launch /drive",
} as const;

export const BUILDER_CHAPTERS: BuilderChapter[] = [
  {
    id: "hardware-bare-metal",
    title: "Hardware & Bare Metal",
    period: "2024 — 2027",
    body: "I like understanding the metal underneath the abstraction. I stripped a Dell Latitude 7480 motherboard into a 32GB headless Ubuntu 24.04 LTS homelab (astral-node) with 1.6TB of storage, running containerized workloads, Tailscale exit-node routing, and PM2 daemons. On the bench, I wire ESP32-S3 microcontrollers with 1602 I2C displays for Texas TSA (StarkCore), engineered a vacuum-formed parabolic solar reflector that placed 3rd at DRSEF, and am building an AI-optimized Morphing Lattice Tumbleweed Rover for the 2026–2027 science fair cycle.",
    notes: [
      "Host: Dell Latitude 7480 logic board, 32GB DDR4, Ubuntu 24.04 LTS",
      "Embedded: ESP32-S3, 1602 I2C LCD, MicroPython & C++ sensor loops",
      "Research: Vacuum-formed parabolic solar reflector (DRSEF 3rd Place) & Morphing Lattice Rover",
    ],
  },
  {
    id: "full-stack-systems",
    title: "Full-Stack Systems",
    period: "2025 — 2026",
    body: "Software has to stay fast and maintainable after launch day. I build web platforms and APIs with Next.js, TypeScript, FastAPI, Supabase PostgreSQL with Row-Level Security, Docker, and Upstash Redis queues. From multi-tenant webhook delivery pipelines with retry visibility to real-time telemetry dashboards streaming metrics off my home rack, I prioritize explicit schemas, honest failure modes, and clean operational boundaries.",
    notes: [
      "Web & API: Next.js, TypeScript, React, FastAPI, Tailwind CSS",
      "Data & Infra: Supabase RLS, Upstash Redis, Docker, PM2, Vercel",
      "Observability: Remote node telemetry decoupled from home LAN via Redis",
    ],
  },
  {
    id: "community-leadership",
    title: "Community & Leadership",
    period: "2024 — Present",
    body: "Engineering matters most when people actually rely on it. I serve as Co-Executive and Student Central Technician Operator for Water the Willow, a 501(c)(3) non-profit where I built volunteer shift operations and ran technical coordination alongside Class of 2030 coursework at Coppell High School 9. I also lead frontend engineering for Coding Buds and coordinate digital fundraising infrastructure for America 4 Africa.",
    notes: [
      "Water the Willow 501(c)(3): Co-Executive & Student Central Technician Operator",
      "Coding Buds: Lead Volunteer Web Developer (mentorship platform & DNS/email)",
      "America 4 Africa: Digital Systems & Fundraising Lead (250+ service hours)",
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
    status: "In Build",
    summary:
      "Adaptive wind-driven rover using an AI-optimized morphing lattice shell for planetary locomotion and terrain anchoring.",
    details:
      "Ongoing 2026–2027 Dallas Regional Science & Engineering Fair (DRSEF) research project combining structural simulation, PyTorch geometry optimization, CAD modeling, and embedded ESP32-S3 control.",
    architectureNotes:
      "Evaluates compliant lattice stiffness configurations in Python/PyTorch offline, exports printable CAD node variants, and pairs onboard IMU orientation polling on an ESP32-S3 with C++ actuation routines to shift center of mass across uneven terrain.",
    specs: [
      { label: "Target", value: "DRSEF 2026–2027" },
      { label: "MCU", value: "ESP32-S3 (C++)" },
      { label: "Optimizer", value: "Python / PyTorch" },
      { label: "Structure", value: "Parametric CAD Lattice" },
    ],
    stack: ["Python", "PyTorch", "C++", "ESP32-S3", "CAD"],
    featured: true,
  },
  {
    slug: "astral-node-telemetry",
    title: "astral-node Homelab & Telemetry",
    year: "2026",
    category: "Systems",
    status: "Live",
    summary:
      "Distributed server telemetry monitor streaming live node health, CPU/memory metrics, and daemon status from a headless Ubuntu rack.",
    details:
      "Lightweight collector managed by PM2 on my repurposed Dell Latitude 7480 (32GB DDR4, Ubuntu 24.04 LTS) pushes structured snapshots to Upstash Redis, paired with a Next.js observability dashboard deployed on Vercel.",
    architectureNotes:
      "Avoids exposing inbound homelab ports by pushing signed telemetry heartbeats outbound over HTTPS into Upstash Redis with short TTL keys. The Vercel frontend reads Redis snapshots directly so node checks remain available even during home ISP hiccups.",
    specs: [
      { label: "Host", value: "Dell Latitude 7480 (32GB)" },
      { label: "OS", value: "Ubuntu 24.04 LTS" },
      { label: "Broker", value: "Upstash Redis + PM2" },
      { label: "Endpoint", value: "HTTP 200 Verified" },
    ],
    stack: ["Next.js", "TypeScript", "Upstash Redis", "PM2", "Docker", "Tailscale"],
    liveUrl: "https://astral-node-telemetry.vercel.app",
    repoUrl: "https://github.com/Astral-mk4u48/astral-node-telemetry",
    featured: true,
  },
  {
    slug: "water-the-willow",
    title: "Water the Willow",
    year: "2025–2026",
    category: "Web",
    status: "Archived",
    summary:
      "501(c)(3) non-profit volunteer operations portal handling shift scheduling, signups, and verified service hour reporting.",
    details:
      "Built as Co-Executive and Student Central Technician Operator to coordinate community events, volunteer shifts, and attendance exports. Custom domain waterthewillow.org is currently offline; full architecture specs remain documented here.",
    architectureNotes:
      "Structured around relational shift slots, attendee check-in states, and CSV hour-ledger exports backed by PostgreSQL. Designed for rapid mobile check-in on low-bandwidth event venues.",
    specs: [
      { label: "Org", value: "501(c)(3) Non-Profit" },
      { label: "Role", value: "Co-Exec & Tech Operator" },
      { label: "Domain", value: "Offline (Archived)" },
      { label: "Data", value: "PostgreSQL Schema" },
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL"],
    featured: true,
  },
  {
    slug: "multi-tenant-event-analytics",
    title: "Multi-Tenant Event Analytics",
    year: "2026",
    category: "Full-Stack",
    status: "Live",
    summary:
      "Multi-tenant event ingestion pipeline and cryptographically signed outbound webhook delivery platform.",
    details:
      "Engineered isolated tenant API keys, PostgreSQL Row-Level Security boundaries, Redis/BullMQ-backed background workers with exponential retry handling, and a live delivery analytics console.",
    architectureNotes:
      "Separates fast ingestion acknowledgment from unreliable third-party webhook targets using durable queue workers, HMAC payload signing, and per-tenant delivery attempt logs.",
    specs: [
      { label: "Isolation", value: "PostgreSQL RLS" },
      { label: "Queue", value: "Redis / BullMQ" },
      { label: "Signing", value: "HMAC-SHA256" },
      { label: "Endpoint", value: "HTTP 200 Verified" },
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
    status: "Hardware",
    summary:
      "Texas TSA embedded hardware system pairing an ESP32-S3 controller with 1602 I2C display telemetry and async sensor loops.",
    details:
      "Low-level MicroPython and C++ control routines driving environmental sensors, I2C LCD telemetry views, and serial bridge messaging while managing microcontroller power budgets.",
    architectureNotes:
      "Uses non-blocking polling intervals to keep the 1602 I2C display crisp and responsive while buffering UART/Wi-Fi bridge payloads cleanly in constrained SRAM.",
    specs: [
      { label: "Event", value: "Texas TSA Hardware" },
      { label: "Controller", value: "ESP32-S3 (240MHz)" },
      { label: "Display", value: "1602 Character I2C" },
      { label: "Firmware", value: "MicroPython / C++" },
    ],
    stack: ["ESP32-S3", "MicroPython", "C++", "I2C 1602", "Thonny IDE"],
    repoUrl: "https://github.com/Astral-mk4u48/Pavan-IoT-Bridge",
    featured: true,
  },
  {
    slug: "pavan-sankiliraj-cv",
    title: "pavan-sankiliraj.cv 3D Engine",
    year: "2026",
    category: "Full-Stack",
    status: "Live",
    summary:
      "Dual-architecture portfolio isolating a zero-WebGL editorial CV at / from a drivable Three.js and Rapier physics world at /drive.",
    details:
      "Shares one single-source data module synced into the Vite-built world-engine iframe while keeping the primary CV fast, crisp, and completely decoupled from heavy 3D assets.",
    architectureNotes:
      "Next.js App Router serves the static-friendly editorial CV at / with zero Three.js chunks. Navigating to /drive dynamically mounts the iframe bridge using origin-checked postMessage events for modals, sound state, telemetry, and clean exit routing back to /.",
    specs: [
      { label: "CV Route", value: "/ (0 KB Three.js)" },
      { label: "World Route", value: "/drive (Isolated)" },
      { label: "Physics", value: "Rapier 3D WASM" },
      { label: "Bridge", value: "Typed postMessage" },
    ],
    stack: ["Next.js 16", "TypeScript", "Three.js", "Rapier", "Framer Motion"],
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
    status: "Live",
    summary:
      "AI-powered health platform delivering real-time caloric charting, natural-language food logging, and workout guidance.",
    details:
      "Engineered with Next.js, Supabase PostgreSQL with Row-Level Security, Google OAuth, Resend, and Gemini 2.5 Flash. Includes 400+ exercises with form guides, 500+ customizable recipes, and an interactive coach.",
    architectureNotes:
      "Parses free-text meal descriptions through Gemini 2.5 Flash into validated structured macro records stored per authenticated user under Supabase RLS policies.",
    specs: [
      { label: "Auth/DB", value: "Supabase RLS + OAuth" },
      { label: "AI", value: "Gemini 2.5 Flash" },
      { label: "Catalog", value: "400+ Exercises / 500+ Recipes" },
      { label: "Endpoint", value: "HTTP 200 Verified" },
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Gemini 2.5 Flash", "Resend"],
    liveUrl: "https://aurahealth-seven.vercel.app",
    repoUrl: "https://github.com/Astral-mk4u48/aurahealth",
    featured: false,
  },
  {
    slug: "astral-node",
    title: "astral-node Bare Metal",
    year: "2026",
    category: "Systems",
    status: "Hardware",
    summary:
      "Headless Ubuntu 24.04 LTS homelab built on a stripped Dell Latitude 7480 motherboard with 32GB DDR4 and 1.6TB storage.",
    details:
      "Custom low-power bare-metal Linux node orchestrating Docker containers, Tailscale exit-node routing, PM2 background daemons, Upstash Redis sync, and remote code-server workspaces.",
    architectureNotes:
      "Reclaims mobile Intel silicon with built-in battery UPS characteristics and silent thermals, eliminating rack fan noise while maintaining 24/7 uptime for homelab services.",
    specs: [
      { label: "Board", value: "Dell Latitude 7480" },
      { label: "Memory", value: "32GB DDR4" },
      { label: "Storage", value: "1.6TB Total" },
      { label: "Mesh", value: "Tailscale Exit Node" },
    ],
    stack: ["Ubuntu 24.04 LTS", "Docker", "Tailscale", "PM2", "Linux"],
    featured: false,
  },
  {
    slug: "coding-buds-platform",
    title: "Coding Buds Platform",
    year: "2026",
    category: "Web",
    status: "Live",
    summary:
      "Frontend architecture, responsive mentorship tracks, and serverless email routing for a peer programming organization.",
    details:
      "Modernized layout systems for cross-device stability on student laptops and wired serverless contact workflows using Cloudflare DNS and Resend/EmailJS.",
    architectureNotes:
      "Static-first tutorial structure paired with zero-server form routing so the organization pays zero ongoing compute cost.",
    specs: [
      { label: "Role", value: "Lead Volunteer Dev" },
      { label: "DNS/Mail", value: "Cloudflare + Resend" },
      { label: "Track", value: "Peer Mentorship" },
      { label: "Endpoint", value: "HTTP 200 Verified" },
    ],
    stack: ["Next.js", "JavaScript", "HTML5/CSS3", "Cloudflare DNS", "Resend"],
    liveUrl: "https://coding-buds-demo.vercel.app",
    repoUrl: "https://github.com/Astral-mk4u48/Coding-Buds-Tutorial",
    featured: false,
  },
  {
    slug: "reboot-servers",
    title: "ReBoot Servers",
    year: "2025–2026",
    category: "AI & Hardware",
    status: "Hardware",
    summary:
      "Custom 3D-printed tower home servers built from refurbished laptop motherboards with UPS backup and status screens.",
    details:
      "Hardware initiative converting decommissioned laptop logic boards into quiet desktop tower servers featuring battery UPS failover and front-panel status telemetry.",
    architectureNotes:
      "Models vertical chimney airflow around custom standoff plates so stock laptop heatsinks cool continuously under sustained server loads.",
    specs: [
      { label: "Enclosure", value: "3D-Printed Tower" },
      { label: "Core", value: "Refurbished Logic Boards" },
      { label: "Power", value: "Integrated UPS Failover" },
      { label: "UI", value: "Front-Panel Status Screen" },
    ],
    stack: ["3D Printing", "CAD", "Linux", "Hardware", "UPS Power"],
    featured: false,
  },
  {
    slug: "itinerove",
    title: "Itinerove",
    year: "2025–2026",
    category: "Full-Stack",
    status: "Archived",
    summary:
      "AI-powered travel itinerary planner grounded in real-time Google Maps and Places venue validation.",
    details:
      "FastAPI backend integrating Google Maps and Places APIs to verify venue hours, transit distances, and realistic day-by-day route sequencing. Custom domain itinerove.com is currently offline.",
    architectureNotes:
      "Validates LLM-suggested stops against live Places responses before committing schedule blocks, preventing hallucinated locations and impossible transit hops.",
    specs: [
      { label: "Backend", value: "FastAPI (Python)" },
      { label: "Grounding", value: "Google Maps & Places" },
      { label: "Domain", value: "Offline (Archived)" },
      { label: "Frontend", value: "Next.js / TypeScript" },
    ],
    stack: ["FastAPI", "Python", "Google Maps API", "Next.js", "TypeScript"],
    featured: false,
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: "Co-Executive & Student Central Technician Operator",
    organization: "Water the Willow (501(c)(3))",
    period: "2025 – Present",
    summary:
      "Led technical operations and executive coordination for community initiatives and volunteer logistics.",
    highlights: [
      "Built the volunteer operations portal for shift registration and verified service hour exports.",
      "Coordinated live technical operations across student-run civic events.",
    ],
  },
  {
    role: "Lead Volunteer Web Developer",
    organization: "Coding Buds (Student Org)",
    period: "April 2026 – Present",
    summary:
      "Architected front-end layout systems and serverless email routing for a peer-to-peer programming mentorship platform.",
    highlights: [
      "Maintained cross-device stability and fast load performance across student devices.",
      "Implemented serverless email routing using Cloudflare DNS management and EmailJS/Resend.",
    ],
  },
  {
    role: "Digital Systems & Fundraising Lead (Volunteer)",
    organization: "America 4 Africa (A4A) Club",
    period: "February 2026 – Present",
    summary:
      "Coordinated digital campaign infrastructure and donation platform routing for regional aid initiatives.",
    highlights: [
      "Configured and monitored digital donation platforms for reliable transaction routing and donor tracking.",
      "Aligned promotional web components with club outreach and transparency goals.",
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    label: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "C++", "SQL", "HTML5 & CSS3"],
  },
  {
    label: "Web, APIs & Email",
    items: ["Next.js", "React", "FastAPI", "Tailwind CSS", "Resend / EmailJS"],
  },
  {
    label: "Cloud, Data & Ops",
    items: [
      "Supabase (PostgreSQL & RLS)",
      "Upstash Redis",
      "Docker",
      "Ubuntu 24.04 LTS",
      "Cloudflare DNS & Workers",
      "Vercel",
      "PM2 / Tailscale",
    ],
  },
  {
    label: "AI, Vision & Hardware",
    items: ["PyTorch", "Gemini API", "OpenCV", "ESP32-S3", "1602 I2C", "MicroPython", "CAD / 3D Printing"],
  },
];

export const RECOGNITION: RecognitionItem[] = [
  {
    title: "3rd Place Winner (Junior Division: Physics & Astronomy)",
    organization: "Dallas Regional Science & Engineering Fair (DRSEF)",
    year: "April 2026",
    note: "Engineered a vacuum-formed parabolic solar reflector and presented measured thermal efficiency data to industry judges.",
  },
  {
    title: "Competitive Mathematics Competitor",
    organization: "MATHCOUNTS, AMC 10, & UIL Academic Team",
    year: "September 2025 – Present",
    note: "Active competitor training in algorithmic problem solving, number theory, and mathematical proofs.",
  },
  {
    title: "Webmaster & Hardware Engineering Competitor",
    organization: "Texas Technology Student Association (TSA)",
    year: "2025–2026",
    note: "Built competition web systems and the StarkCore ESP32-S3 / 1602 I2C hardware model under judging rubrics.",
  },
  {
    title: "250+ Verified Community Service Hours",
    organization: "Community & Non-Profit Leadership",
    year: "2024–2026",
    note: "Sustained technical and on-the-ground volunteer leadership supporting student and civic non-profits.",
  },
  {
    title: "Taekwondo Brown Belt",
    organization: "Martial Arts Discipline",
    year: "Ongoing",
    note: "Long-term training bringing structured focus, discipline, and iterative improvement to engineering work.",
  },
];
