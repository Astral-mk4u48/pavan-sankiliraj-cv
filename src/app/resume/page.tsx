import type { Metadata } from "next";
import rawResume from "@/data/resume.json";
import type { ResumeData } from "@/lib/resume";
import { ResumeSheet } from "@/components/resume/ResumeSheet";
import { ResumeToolbar } from "@/components/resume/ResumeToolbar";
import "@/styles/resume-print.css";

const resumeData = rawResume as ResumeData;

export const metadata: Metadata = {
  title: `Resume — ${resumeData.header.name}`,
  description: `Printable one-page resume for ${resumeData.header.name}.`,
  alternates: {
    canonical: "/resume",
  },
};

export default function ResumePage() {
  return (
    <div className="resume-page-bg">
      <ResumeToolbar lastUpdated={resumeData.lastUpdated} />
      <main className="resume-shell px-4 py-8 sm:py-10">
        <ResumeSheet data={resumeData} />
      </main>
    </div>
  );
}
