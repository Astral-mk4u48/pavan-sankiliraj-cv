export interface ResumeHeader {
  name: string;
  tagline: string;
  location: string;
  email: string;
  website: string;
  websiteUrl: string;
  github: string;
  githubUrl: string;
  linkedin: string;
  photoUrl: string;
  showPhoto: boolean;
  hidePhotoOnPrint: boolean;
}

export interface ResumeEducation {
  school: string;
  location: string;
  degree: string;
  graduation: string;
  coursework: string;
  notes: string;
}

export interface ResumeExperience {
  role: string;
  organization: string;
  dates: string;
  location: string;
  bullets: string[];
}

export interface ResumeProject {
  title: string;
  stack: string;
  linkLabel: string;
  linkUrl: string;
  bullets: string[];
}

export interface ResumeSkills {
  languages: string[];
  frameworksAndTools: string[];
  hardwareAndSystems: string[];
}

export interface ResumeHonor {
  title: string;
  detail: string;
  date: string;
}

export interface ResumeData {
  lastUpdated: string;
  header: ResumeHeader;
  education: ResumeEducation[];
  experience: ResumeExperience[];
  projects: ResumeProject[];
  skills: ResumeSkills;
  honorsAndActivities: ResumeHonor[];
}

export type SkillCategory = keyof ResumeSkills;

export interface QuickCheckinInput {
  profile?: {
    tagline?: string;
    location?: string;
    website?: string;
    github?: string;
    linkedin?: string;
    showPhoto?: boolean;
    hidePhotoOnPrint?: boolean;
  };
  education?: {
    coursework?: string;
    notes?: string;
  };
  newProject?: {
    title?: string;
    stack?: string;
    linkLabel?: string;
    linkUrl?: string;
    bullet?: string;
    bullets?: string[];
  };
  taekwondoBelt?: string;
  serviceHours?: string;
  newHonor?: {
    title?: string;
    detail?: string;
    date?: string;
  };
  newSkill?: {
    category?: SkillCategory;
    name?: string;
  };
  newExperience?: {
    role?: string;
    organization?: string;
    dates?: string;
    location?: string;
    bullet?: string;
    bullets?: string[];
  };
  courseworkNote?: string;
}

function asString(value: unknown, maxLen = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function asSafeUrl(value: unknown): string {
  const raw = asString(value, 500);
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return "";
}

function asSafePhotoUrl(value: unknown): string {
  const raw = asString(value, 500);
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  if (/^\/resume-photo\.(png|jpg|jpeg|webp)(\?v=\d+)?$/i.test(raw)) return raw;
  return "";
}

function asStringArray(value: unknown, maxItems = 40, maxLen = 300): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => asString(item, maxLen))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

export function validateResumeData(input: unknown): ResumeData | null {
  if (typeof input !== "object" || input === null) return null;
  const obj = input as Record<string, unknown>;

  if (typeof obj.header !== "object" || obj.header === null) return null;
  const h = obj.header as Record<string, unknown>;
  const name = asString(h.name, 120);
  if (!name) return null;

  const header: ResumeHeader = {
    name,
    tagline: asString(h.tagline, 200),
    location: asString(h.location, 120),
    email: asString(h.email, 160),
    website: asString(h.website, 160),
    websiteUrl: asSafeUrl(h.websiteUrl),
    github: asString(h.github, 160),
    githubUrl: asSafeUrl(h.githubUrl),
    linkedin: asString(h.linkedin, 200),
    photoUrl: asSafePhotoUrl(h.photoUrl),
    showPhoto: Boolean(h.showPhoto),
    hidePhotoOnPrint: Boolean(h.hidePhotoOnPrint),
  };

  const education: ResumeEducation[] = Array.isArray(obj.education)
    ? obj.education
        .filter((e): e is Record<string, unknown> => typeof e === "object" && e !== null)
        .map((e) => ({
          school: asString(e.school, 160),
          location: asString(e.location, 120),
          degree: asString(e.degree, 200),
          graduation: asString(e.graduation, 80),
          coursework: asString(e.coursework, 400),
          notes: asString(e.notes, 400),
        }))
        .filter((e) => e.school.length > 0)
        .slice(0, 6)
    : [];

  const experience: ResumeExperience[] = Array.isArray(obj.experience)
    ? obj.experience
        .filter((e): e is Record<string, unknown> => typeof e === "object" && e !== null)
        .map((e) => ({
          role: asString(e.role, 160),
          organization: asString(e.organization, 160),
          dates: asString(e.dates, 80),
          location: asString(e.location, 120),
          bullets: asStringArray(e.bullets, 8, 400),
        }))
        .filter((e) => e.role.length > 0 || e.organization.length > 0)
        .slice(0, 15)
    : [];

  const projects: ResumeProject[] = Array.isArray(obj.projects)
    ? obj.projects
        .filter((p): p is Record<string, unknown> => typeof p === "object" && p !== null)
        .map((p) => ({
          title: asString(p.title, 160),
          stack: asString(p.stack, 240),
          linkLabel: asString(p.linkLabel, 60),
          linkUrl: asSafeUrl(p.linkUrl),
          bullets: asStringArray(p.bullets, 8, 400),
        }))
        .filter((p) => p.title.length > 0)
        .slice(0, 20)
    : [];

  const skillsRaw =
    typeof obj.skills === "object" && obj.skills !== null
      ? (obj.skills as Record<string, unknown>)
      : {};

  const skills: ResumeSkills = {
    languages: asStringArray(skillsRaw.languages, 30, 80),
    frameworksAndTools: asStringArray(skillsRaw.frameworksAndTools, 40, 80),
    hardwareAndSystems: asStringArray(skillsRaw.hardwareAndSystems, 40, 80),
  };

  const honorsAndActivities: ResumeHonor[] = Array.isArray(obj.honorsAndActivities)
    ? obj.honorsAndActivities
        .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
        .map((item) => ({
          title: asString(item.title, 200),
          detail: asString(item.detail, 400),
          date: asString(item.date, 80),
        }))
        .filter((item) => item.title.length > 0)
        .slice(0, 25)
    : [];

  return {
    lastUpdated: asString(obj.lastUpdated, 40) || new Date().toISOString().slice(0, 10),
    header,
    education,
    experience,
    projects,
    skills,
    honorsAndActivities,
  };
}

export function applyQuickCheckin(
  base: ResumeData,
  checkin: QuickCheckinInput,
): ResumeData {
  const next: ResumeData = structuredClone(base);
  let changed = false;

  if (checkin.profile) {
    const p = checkin.profile;
    if (p.tagline !== undefined && p.tagline.trim() !== next.header.tagline) {
      next.header.tagline = asString(p.tagline, 200);
      changed = true;
    }
    if (p.location?.trim() && p.location.trim() !== next.header.location) {
      next.header.location = asString(p.location, 120);
      changed = true;
    }
    if (p.website?.trim() && p.website.trim() !== next.header.website) {
      const clean = asString(p.website, 160);
      next.header.website = clean.replace(/^https?:\/\//i, "");
      next.header.websiteUrl = /^https?:\/\//i.test(clean)
        ? clean
        : `https://${clean}`;
      changed = true;
    }
    if (p.github?.trim() && p.github.trim() !== next.header.github) {
      const clean = asString(p.github, 160);
      next.header.github = clean.replace(/^https?:\/\//i, "");
      next.header.githubUrl = /^https?:\/\//i.test(clean)
        ? clean
        : `https://${clean}`;
      changed = true;
    }
    if (p.linkedin !== undefined && p.linkedin.trim() !== next.header.linkedin) {
      next.header.linkedin = asString(p.linkedin, 200);
      changed = true;
    }
    if (typeof p.showPhoto === "boolean" && p.showPhoto !== next.header.showPhoto) {
      next.header.showPhoto = p.showPhoto;
      changed = true;
    }
    if (
      typeof p.hidePhotoOnPrint === "boolean" &&
      p.hidePhotoOnPrint !== next.header.hidePhotoOnPrint
    ) {
      next.header.hidePhotoOnPrint = p.hidePhotoOnPrint;
      changed = true;
    }
  }

  if (checkin.education && next.education.length > 0) {
    if (checkin.education.coursework?.trim()) {
      const note = asString(checkin.education.coursework, 300);
      const existing = next.education[0].coursework;
      next.education[0].coursework = existing ? `${existing}, ${note}` : note;
      changed = true;
    }
    if (checkin.education.notes?.trim()) {
      const note = asString(checkin.education.notes, 300);
      const existing = next.education[0].notes;
      next.education[0].notes = existing ? `${existing} · ${note}` : note;
      changed = true;
    }
  }

  if (checkin.newProject?.title?.trim()) {
    const bulletList = Array.isArray(checkin.newProject.bullets)
      ? asStringArray(checkin.newProject.bullets, 8, 400)
      : [];
    const singleBullet = asString(checkin.newProject.bullet, 400);
    const bullets =
      bulletList.length > 0 ? bulletList : singleBullet ? [singleBullet] : [];

    next.projects.unshift({
      title: asString(checkin.newProject.title, 160),
      stack: asString(checkin.newProject.stack, 240),
      linkLabel: asString(checkin.newProject.linkLabel, 60) || "Live",
      linkUrl: asSafeUrl(checkin.newProject.linkUrl),
      bullets,
    });
    changed = true;
  }

  if (checkin.taekwondoBelt?.trim()) {
    const belt = asString(checkin.taekwondoBelt, 120);
    const idx = next.honorsAndActivities.findIndex((item) =>
      /taekwondo/i.test(item.title),
    );
    const newTitle = `Taekwondo ${belt} — Vanguard Martial Arts`;
    if (idx !== -1) {
      next.honorsAndActivities[idx] = {
        ...next.honorsAndActivities[idx],
        title: newTitle,
      };
    } else {
      next.honorsAndActivities.push({
        title: newTitle,
        detail: "4x/week training focused on discipline, focus, and consistency.",
        date: "Ongoing",
      });
    }
    changed = true;
  }

  if (checkin.serviceHours?.trim()) {
    const hoursRaw = asString(checkin.serviceHours, 40).replace(/[^\d+]/g, "");
    const hoursLabel = hoursRaw
      ? `${hoursRaw}${hoursRaw.endsWith("+") ? "" : "+"}`
      : asString(checkin.serviceHours, 40);
    const idx = next.honorsAndActivities.findIndex((item) =>
      /njhs|honor society|community service/i.test(`${item.title} ${item.detail}`),
    );
    if (idx !== -1) {
      const prev = next.honorsAndActivities[idx];
      const updatedDetail = /\d+\+?\s*(verified\s+)?hours/i.test(prev.detail)
        ? prev.detail.replace(
            /\d+\+?\s*(verified\s+)?hours/i,
            `${hoursLabel} verified hours`,
          )
        : `${hoursLabel} verified hours of community service. ${prev.detail}`.trim();
      next.honorsAndActivities[idx] = {
        ...prev,
        detail: updatedDetail,
      };
    } else {
      next.honorsAndActivities.push({
        title: "Community Service",
        detail: `${hoursLabel} verified hours of community service and leadership.`,
        date: "Ongoing",
      });
    }
    changed = true;
  }

  if (checkin.newHonor?.title?.trim()) {
    next.honorsAndActivities.unshift({
      title: asString(checkin.newHonor.title, 200),
      detail: asString(checkin.newHonor.detail, 400),
      date: asString(checkin.newHonor.date, 80) || String(new Date().getFullYear()),
    });
    changed = true;
  }

  if (checkin.newSkill?.name?.trim()) {
    const cat: SkillCategory =
      checkin.newSkill.category === "languages" ||
      checkin.newSkill.category === "frameworksAndTools" ||
      checkin.newSkill.category === "hardwareAndSystems"
        ? checkin.newSkill.category
        : "frameworksAndTools";
    const items = checkin.newSkill.name
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    for (const item of items) {
      if (
        !next.skills[cat].some(
          (existing) => existing.toLowerCase() === item.toLowerCase(),
        )
      ) {
        next.skills[cat].push(item.slice(0, 80));
        changed = true;
      }
    }
  }

  if (
    checkin.newExperience?.role?.trim() ||
    checkin.newExperience?.organization?.trim()
  ) {
    const bulletList = Array.isArray(checkin.newExperience.bullets)
      ? asStringArray(checkin.newExperience.bullets, 8, 400)
      : [];
    const singleBullet = asString(checkin.newExperience.bullet, 400);
    const bullets =
      bulletList.length > 0 ? bulletList : singleBullet ? [singleBullet] : [];

    next.experience.unshift({
      role: asString(checkin.newExperience.role, 160),
      organization: asString(checkin.newExperience.organization, 160),
      dates: asString(checkin.newExperience.dates, 80) || "Present",
      location:
        asString(checkin.newExperience.location, 120) || next.header.location,
      bullets,
    });
    changed = true;
  }

  if (checkin.courseworkNote?.trim() && next.education.length > 0) {
    const note = asString(checkin.courseworkNote, 300);
    const existing = next.education[0].coursework;
    next.education[0].coursework = existing ? `${existing}, ${note}` : note;
    changed = true;
  }

  if (changed) {
    next.lastUpdated = new Date().toISOString().slice(0, 10);
  }

  return next;
}
