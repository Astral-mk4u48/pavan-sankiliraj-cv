export interface ProjectItem {
  slug: string;
  title: string;
  year: string;
  category: "Systems" | "Web" | "AI & Hardware" | "Full-Stack";
  summary: string;
  details: string;
  stack: string[];
  liveUrl?: string;
  repoUrl?: string;
  featured: boolean;
  /** Optional accent tint for the 3D monolith plaque */
  plaqueAccent?: string;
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
  education: "Freshman at Coppell High School 9 (Robotics, CS & Engineering)",
  location: "Coppell, TX",
  email: "me@pavan-sankiliraj.cv",
  githubUrl: "https://github.com/Astral-mk4u48",
  domain: "https://pavan-sankiliraj.cv",
  bio: "Freshman at Coppell High School 9 building full-stack web applications, serverless architectures, self-hosted Linux infrastructure, and embedded hardware systems.",
  portalHeadline: "Seen enough text? Take the wheel.",
  portalSubtext:
    "Explore my projects, knock over some physics blocks, and inspect astral-node in an interactive 3D studio.",
  portalButtonLabel: "Drive my portfolio",
} as const;

/**
 * HOW TO UPDATE YOUR PORTFOLIO IN 10 SECONDS:
 * Append or edit an object inside PROJECTS or EXPERIENCE below.
 * Both the Editorial CV ledger AND the 3D Projects Boulevard
 * will automatically render the update on the next build.
 */
export const PROJECTS: ProjectItem[] = [
  {
    slug: "astral-node-telemetry",
    title: "astral-node-telemetry",
    year: "2026",
    category: "Systems",
    summary:
      "Distributed server telemetry monitor streaming live node health, CPU/memory metrics, and daemon status.",
    details:
      "Built a lightweight telemetry collector managed by PM2 on my headless Ubuntu home server that pushes structured snapshots to Upstash Redis, paired with a Next.js dashboard deployed on Vercel for real-time observability.",
    stack: ["Next.js", "TypeScript", "Upstash Redis", "PM2", "Vercel"],
    liveUrl: "https://astral-node-telemetry.vercel.app",
    repoUrl: "https://github.com/Astral-mk4u48/astral-node-telemetry",
    featured: true,
  },
  {
    slug: "rune-health",
    title: "Rune Health",
    year: "2025-2026",
    category: "Full-Stack",
    summary:
      "AI-powered personal health tracker delivering real-time caloric charting, natural language food logging, and workout guidance.",
    details:
      "Engineered with Next.js, Supabase PostgreSQL with Row-Level Security, Google OAuth, Resend, and Google Gemini 2.5 Flash API. Includes 400+ exercises with form guides, 500+ customizable recipes with AI ingredient swapping, social leaderboards, and an interactive AI health coach.",
    stack: ["Next.js", "TypeScript", "Supabase", "Gemini 2.5 Flash", "Resend"],
    liveUrl: "https://myrunehealth.vercel.app",
    repoUrl: "https://github.com/Astral-mk4u48/aurahealth",
    featured: true,
  },
  {
    slug: "astral-node",
    title: "astral-node",
    year: "2026",
    category: "Systems",
    summary:
      "Headless Ubuntu 24.04 LTS home server built on a repurposed Dell Latitude 7480 motherboard with 1.6TB storage.",
    details:
      "Custom bare-metal Linux homelab running containerized workloads via Docker, Tailscale exit-node routing, PM2 background daemons, Upstash Redis sync, and remote code-server workspaces.",
    stack: ["Ubuntu 24.04 LTS", "Docker", "Tailscale", "PM2", "Linux"],
    featured: true,
  },
  {
    slug: "multi-tenant-event-analytics",
    title: "Multi-Tenant Event Analytics & Webhook Platform",
    year: "2026",
    category: "Full-Stack",
    summary:
      "Multi-tenant event ingestion pipeline and reliable webhook delivery platform backed by Redis queues.",
    details:
      "Engineered isolated tenant API keys, high-throughput event ingestion endpoints, Redis-backed background workers with retry handling, and an analytics dashboard for delivery visibility.",
    stack: ["Next.js", "TypeScript", "Redis", "Background Workers", "Vercel"],
    liveUrl: "https://multi-tenant-event-analytics.vercel.app",
    featured: true,
  },
  {
    slug: "morphing-lattice-tumbleweed-rover",
    title: "AI-Optimized Morphing Lattice Tumbleweed Rover",
    year: "2026-2027",
    category: "AI & Hardware",
    summary:
      "Engineering research rover using an adaptive morphing lattice structure for wind-driven mobility and terrain anchoring.",
    details:
      "Ongoing 2026-2027 Dallas Regional Science & Engineering Fair (DRSEF) research project combining structural optimization, simulation, and embedded control to adapt rolling geometry across uneven terrain.",
    stack: ["Python", "PyTorch", "C++", "ESP32-S3", "CAD"],
    featured: true,
  },
  {
    slug: "coding-buds-platform",
    title: "Coding Buds Platform",
    year: "2026",
    category: "Web",
    summary:
      "Frontend redesign, performance optimization, and serverless email routing for a peer-to-peer programming mentorship platform.",
    details:
      "Modernized the layout architecture for cross-device stability, integrated secure serverless form-submission hooks using Cloudflare DNS and EmailJS/Resend, and refactored legacy structural components.",
    stack: ["Next.js", "JavaScript", "HTML5/CSS3", "Cloudflare DNS", "Resend"],
    repoUrl: "https://github.com/Astral-mk4u48",
    featured: true,
  },
  {
    slug: "water-the-willow",
    title: "Water the Willow",
    year: "2025-2026",
    category: "Web",
    summary:
      "Non-profit volunteer operations portal handling shift scheduling, signups, and verified volunteer hour tracking.",
    details:
      "Designed and shipped a production web platform for community volunteers to register for shifts, log service hours, and give organizers clean attendance reporting.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL"],
    liveUrl: "https://waterthewillow.org",
    featured: true,
  },
  {
    slug: "itinerove",
    title: "Itinerove",
    year: "2025-2026",
    category: "Full-Stack",
    summary:
      "AI-powered travel itinerary planner grounded in real-time Google Maps and Places venue data.",
    details:
      "Architected a FastAPI backend integrating Google Maps and Places APIs to validate opening hours, travel distances, and route order for generated multi-day itineraries.",
    stack: ["FastAPI", "Python", "Google Maps API", "Next.js", "TypeScript"],
    liveUrl: "https://itinerove.com",
    featured: true,
  },
  {
    slug: "esp32-microcontroller-frameworks",
    title: "ESP32 Microcontroller Frameworks",
    year: "2025-2026",
    category: "AI & Hardware",
    summary:
      "Low-level MicroPython automation routines and asynchronous hardware-to-software sensor interfacing on ESP32-S3.",
    details:
      "Programmed asynchronous state management routines and low-latency control loops to capture, process, and route environmental sensor data while optimizing microcontroller power distribution.",
    stack: ["MicroPython", "ESP32-S3", "Hardware I/O", "Thonny IDE"],
    featured: true,
  },
  {
    slug: "reboot-servers",
    title: "ReBoot Servers",
    year: "2025-2026",
    category: "AI & Hardware",
    summary:
      "Custom 3D-printed tower home servers built from refurbished laptop motherboards with UPS backup and touch displays.",
    details:
      "Hardware engineering initiative repurposing decommissioned laptop logic boards into low-power, quiet desktop tower servers featuring integrated battery UPS failover and front-panel status screens.",
    stack: ["3D Printing", "CAD", "Linux", "Hardware", "UPS Power"],
    featured: true,
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: "Lead Volunteer Web Developer",
    organization: "Coding Buds (Student Org)",
    period: "April 2026 - Present",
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
    period: "February 2026 - Present",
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
    items: ["Next.js", "React", "React Native", "FastAPI", "Tailwind CSS", "Resend / EmailJS"],
  },
  {
    label: "Cloud, Data & Ops",
    items: [
      "Supabase (PostgreSQL & RLS)",
      "Upstash Redis",
      "Docker",
      "Linux (Ubuntu)",
      "Cloudflare DNS & Workers",
      "Vercel / Netlify",
      "PM2 / Tailscale",
    ],
  },
  {
    label: "AI, Vision & Hardware",
    items: ["PyTorch", "Gemini API", "OpenCV", "MediaPipe", "ESP32-S3", "MicroPython", "3D Printing / CAD"],
  },
];

export const RECOGNITION: RecognitionItem[] = [
  {
    title: "3rd Place Winner (Junior Division: Physics & Astronomy)",
    organization: "Dallas Regional Science & Engineering Fair (DRSEF)",
    year: "April 2026",
    note: "Awarded 3rd place regionally for experimental engineering design, system architecture, and hardware efficiency data presented to industry judges.",
  },
  {
    title: "Competitive Mathematics Competitor",
    organization: "MATHCOUNTS, AMC 10, & UIL Academic Team",
    year: "September 2025 - Present",
    note: "Active competitor training in algorithmic problem solving, number theory, and mathematical proofs.",
  },
  {
    title: "Webmaster & Architectural Design Competitor",
    organization: "Technology Student Association (TSA)",
    year: "2025-2026",
    note: "Built competition web systems and architectural design deliverables under strict judging rubrics.",
  },
  {
    title: "250+ Verified Community Service Hours",
    organization: "Community & Non-Profit Leadership",
    year: "2024-2026",
    note: "Sustained technical and on-the-ground volunteer leadership supporting student and civic non-profits.",
  },
  {
    title: "Taekwondo Brown Belt",
    organization: "Martial Arts Discipline",
    year: "Ongoing",
    note: "Long-term training bringing structured focus, discipline, and iterative improvement to engineering work.",
  },
];
