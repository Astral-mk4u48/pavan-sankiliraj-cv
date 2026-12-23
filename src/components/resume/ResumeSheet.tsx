import type { ResumeData } from "@/lib/resume";

interface ResumeSheetProps {
  data: ResumeData;
  photoOverrideUrl?: string;
}

export function ResumeSheet({ data, photoOverrideUrl }: ResumeSheetProps) {
  const {
    header,
    education,
    experience,
    projects,
    skills,
    honorsAndActivities,
  } = data;

  const activePhotoUrl = photoOverrideUrl || header.photoUrl;
  const shouldRenderPhoto = Boolean(header.showPhoto && activePhotoUrl);

  const contactItems: Array<{ label: string; href?: string }> = [];
  if (header.location) contactItems.push({ label: header.location });
  if (header.email) {
    contactItems.push({ label: header.email, href: `mailto:${header.email}` });
  }
  if (header.website) {
    contactItems.push({
      label: header.website,
      href: header.websiteUrl || `https://${header.website}`,
    });
  }
  if (header.github) {
    contactItems.push({
      label: header.github,
      href: header.githubUrl || `https://${header.github}`,
    });
  }
  if (header.linkedin) {
    contactItems.push({
      label: header.linkedin.replace(/^https?:\/\//i, ""),
      href: /^https?:\/\//i.test(header.linkedin)
        ? header.linkedin
        : `https://${header.linkedin}`,
    });
  }

  return (
    <article className="resume-paper" aria-label={`${header.name} Resume`}>
      {/* Editorial Header */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          paddingBottom: "8px",
          borderBottom: "1px solid #CFCBC2",
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <h1 className="resume-header-name">{header.name}</h1>
          {header.tagline ? (
            <p
              style={{
                fontSize: "8.8pt",
                color: "#52545C",
                marginTop: "2px",
                marginBottom: 0,
              }}
            >
              {header.tagline}
            </p>
          ) : null}
          <p
            className="resume-meta"
            style={{
              marginTop: "5px",
              marginBottom: 0,
              lineHeight: 1.45,
            }}
          >
            {contactItems.map((item, idx) => (
              <span key={`${item.label}-${idx}`}>
                {idx > 0 ? (
                  <span style={{ margin: "0 6px", color: "#CFCBC2" }}>|</span>
                ) : null}
                {item.href ? (
                  <a
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={
                      item.href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                  >
                    {item.label}
                  </a>
                ) : (
                  <span>{item.label}</span>
                )}
              </span>
            ))}
          </p>
        </div>

        {shouldRenderPhoto ? (
          <div
            className={`resume-photo-frame ${
              header.hidePhotoOnPrint ? "resume-photo-hide-print" : ""
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={activePhotoUrl} alt={`${header.name} headshot`} />
          </div>
        ) : null}
      </header>

      {/* Education */}
      {education.length > 0 ? (
        <section>
          <h2 className="resume-section-heading">Education</h2>
          {education.map((edu, idx) => (
            <div
              key={`${edu.school}-${idx}`}
              className="resume-entry"
              style={{ marginBottom: idx < education.length - 1 ? "5px" : 0 }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: "12px",
                }}
              >
                <strong style={{ fontSize: "9.4pt", color: "#111214" }}>
                  {edu.school}
                </strong>
                <span className="resume-meta" style={{ whiteSpace: "nowrap" }}>
                  {edu.graduation}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: "12px",
                  fontSize: "8.6pt",
                  color: "#52545C",
                }}
              >
                <span>{edu.degree}</span>
                <span style={{ whiteSpace: "nowrap" }}>{edu.location}</span>
              </div>
              {edu.coursework ? (
                <p style={{ fontSize: "8.4pt", marginTop: "2px", color: "#2A2C32" }}>
                  <strong style={{ color: "#111214" }}>Relevant Coursework:</strong>{" "}
                  {edu.coursework}
                </p>
              ) : null}
              {edu.notes ? (
                <p style={{ fontSize: "8.4pt", marginTop: "1.5px", color: "#2A2C32" }}>
                  {edu.notes}
                </p>
              ) : null}
            </div>
          ))}
        </section>
      ) : null}

      {/* Experience */}
      {experience.length > 0 ? (
        <section>
          <h2 className="resume-section-heading">Experience &amp; Leadership</h2>
          {experience.map((exp, idx) => (
            <div
              key={`${exp.organization}-${exp.role}-${idx}`}
              className="resume-entry"
              style={{ marginBottom: idx < experience.length - 1 ? "6px" : 0 }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: "12px",
                }}
              >
                <strong style={{ fontSize: "9.15pt", color: "#111214" }}>
                  {exp.role}
                </strong>
                <span className="resume-meta" style={{ whiteSpace: "nowrap" }}>
                  {exp.dates}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: "12px",
                  fontSize: "8.5pt",
                  color: "#52545C",
                }}
              >
                <span>{exp.organization}</span>
                <span style={{ whiteSpace: "nowrap" }}>{exp.location}</span>
              </div>
              {exp.bullets.length > 0 ? (
                <ul className="resume-list">
                  {exp.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </section>
      ) : null}

      {/* Projects */}
      {projects.length > 0 ? (
        <section>
          <h2 className="resume-section-heading">Selected Projects</h2>
          {projects.map((proj, idx) => (
            <div
              key={`${proj.title}-${idx}`}
              className="resume-entry"
              style={{ marginBottom: idx < projects.length - 1 ? "6px" : 0 }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <strong style={{ fontSize: "9.15pt", color: "#111214" }}>
                    {proj.title}
                  </strong>
                  {proj.stack ? (
                    <span
                      className="resume-meta"
                      style={{ marginLeft: "6px", fontSize: "7.5pt" }}
                    >
                      [{proj.stack}]
                    </span>
                  ) : null}
                </div>
                {proj.linkUrl ? (
                  <a
                    href={proj.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="resume-meta"
                    style={{ whiteSpace: "nowrap", color: "#B81B2D" }}
                  >
                    {proj.linkLabel || "Link"}
                  </a>
                ) : proj.linkLabel ? (
                  <span className="resume-meta" style={{ whiteSpace: "nowrap" }}>
                    {proj.linkLabel}
                  </span>
                ) : null}
              </div>
              {proj.bullets.length > 0 ? (
                <ul className="resume-list">
                  {proj.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </section>
      ) : null}

      {/* Technical Skills */}
      <section className="resume-entry">
        <h2 className="resume-section-heading">Technical Skills</h2>
        <div style={{ fontSize: "8.55pt", lineHeight: 1.38, color: "#2A2C32" }}>
          {skills.languages.length > 0 ? (
            <p style={{ margin: "1.5px 0" }}>
              <strong style={{ color: "#111214" }}>Languages:</strong>{" "}
              {skills.languages.join(", ")}
            </p>
          ) : null}
          {skills.frameworksAndTools.length > 0 ? (
            <p style={{ margin: "1.5px 0" }}>
              <strong style={{ color: "#111214" }}>
                Frameworks &amp; Tools:
              </strong>{" "}
              {skills.frameworksAndTools.join(", ")}
            </p>
          ) : null}
          {skills.hardwareAndSystems.length > 0 ? (
            <p style={{ margin: "1.5px 0" }}>
              <strong style={{ color: "#111214" }}>
                Hardware &amp; Systems:
              </strong>{" "}
              {skills.hardwareAndSystems.join(", ")}
            </p>
          ) : null}
        </div>
      </section>

      {/* Honors & Activities */}
      {honorsAndActivities.length > 0 ? (
        <section>
          <h2 className="resume-section-heading">Honors &amp; Activities</h2>
          <div style={{ fontSize: "8.5pt", color: "#2A2C32" }}>
            {honorsAndActivities.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="resume-entry"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: "12px",
                  marginBottom:
                    idx < honorsAndActivities.length - 1 ? "2.5px" : 0,
                }}
              >
                <div>
                  <strong style={{ color: "#111214" }}>{item.title}</strong>
                  {item.detail ? <span> — {item.detail}</span> : null}
                </div>
                {item.date ? (
                  <span className="resume-meta" style={{ whiteSpace: "nowrap" }}>
                    {item.date}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
