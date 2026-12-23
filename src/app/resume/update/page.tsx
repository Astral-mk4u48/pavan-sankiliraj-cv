import type { Metadata } from "next";
import { ResumeUpdateClient } from "@/components/resume/ResumeUpdateClient";

export const metadata: Metadata = {
  title: "Resume Updater — Private",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResumeUpdatePage() {
  return <ResumeUpdateClient />;
}
