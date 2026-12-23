import type { ResumeData } from "@/lib/resume";

interface ResumeSheetProps {
  data: ResumeData;
}

export function ResumeSheet({ data }: ResumeSheetProps) {
  const { header, education, experience, projects, skills, honorsAndActivities } =
    data;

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
      {/* Header */}
      <header style={{ textAlign: "center", marginBottom: "8px" }}>
        <h1
          style={{
            fontSize: "20pt",
            fontWeight: 700,
            letterSpacing: "0.01em",
            lineHeight: 1.1,
            color: "#000000",
            margin: 0,
          }}
        >
          {header.name}
        </h1>
        <p
          style={{
            fontSize: "8.75pt",
            color: "#222222",
            marginTop: "3px",
            marginBottom: 0,
          }}
        >
          {contactItems.map((item, idx) => (
            <span key={`${item.label}-${idx}`}>
              {idx > 0 ? (
                <span style={{ margin: "0 6px", color: "#555555" }}>|</span>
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
      </header>

      {/* Education */}
      {education.length > 0 ? (
        <section>
          <h2 className="resume-section-heading">Education</h2>
          {education.map((edu, idx) => (
            <div
              key={`${edu.school}-${idx}`}
              className="resume-entry"
              style={{ marginBottom: idx < education.length - 1 ? "4px" : 0 }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: "12px",
                }}
              >
                <strong style={{ fontSize: "9.5pt" }}>{edu.school}</strong>
                <span style={{ fontSize: "8.75pt", whiteSpace: "nowrap" }}>
                  {edu.graduation}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: "12px",
                  fontStyle: "italic",
                  fontSize: "8.85pt",
                }}
              >
                <span>{edu.degree}</span>
                <span style={{ whiteSpace: "nowrap" }}>{edu.location}</span>
              </div>
              {edu.coursework ? (
                <p style={{ fontSize: "8.7pt", marginTop: "1.5px" }}>
                  <strong>Relevant Coursework:</strong> {edu.coursework}
                </p>
              ) : null}
              {edu.notes ? (
                <p style={{ fontSize: "8.7pt", marginTop: "1.5px" }}>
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
                <strong style={{ fontSize: "9.35pt" }}>{exp.role}</strong>
                <span style={{ fontSize: "8.7pt", whiteSpace: "nowrap" }}>
                  {exp.dates}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: "12px",
                  fontStyle: "italic",
                  fontSize: "8.8pt",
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
                <div>
                  <strong style={{ fontSize: "9.35pt" }}>{proj.title}</strong>
                  {proj.stack ? (
                    <span style={{ fontSize: "8.55pt", fontStyle: "italic" }}>
                      {" "}
                      | {proj.stack}
                    </span>
                  ) : null}
                </div>
                {proj.linkUrl ? (
                  <a
                    href={proj.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: "8.5pt", whiteSpace: "nowrap" }}
                  >
                    {proj.linkLabel || "Link"}
                  </a>
                ) : proj.linkLabel ? (
                  <span style={{ fontSize: "8.5pt", whiteSpace: "nowrap" }}>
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
        <div style={{ fontSize: "8.9pt", lineHeight: 1.32 }}>
          {skills.languages.length > 0 ? (
            <p style={{ margin: "1.5px 0" }}>
              <strong>Languages:</strong> {skills.languages.join(", ")}
            </p>
          ) : null}
          {skills.frameworksAndTools.length > 0 ? (
            <p style={{ margin: "1.5px 0" }}>
              <strong>Frameworks &amp; Tools:</strong>{" "}
              {skills.frameworksAndTools.join(", ")}
            </p>
          ) : null}
          {skills.hardwareAndSystems.length > 0 ? (
            <p style={{ margin: "1.5px 0" }}>
              <strong>Hardware &amp; Systems:</strong>{" "}
              {skills.hardwareAndSystems.join(", ")}
            </p>
          ) : null}
        </div>
      </section>

      {/* Honors & Activities */}
      {honorsAndActivities.length > 0 ? (
        <section>
          <h2 className="resume-section-heading">Honors &amp; Activities</h2>
          <div style={{ fontSize: "8.85pt" }}>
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
                  <strong>{item.title}</strong>
                  {item.detail ? <span> — {item.detail}</span> : null}
                </div>
                {item.date ? (
                  <span style={{ fontSize: "8.5pt", whiteSpace: "nowrap" }}>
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
