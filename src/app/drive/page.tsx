import type { Metadata } from "next";
import { DriveClient } from "@/components/world/DriveClient";

export const metadata: Metadata = {
  title: "Drive — Pavan Sankiliraj",
  description:
    "Interactive 3D portfolio studio built with Three.js and Rapier physics.",
  alternates: {
    canonical: "/drive",
  },
};

export default function DrivePage() {
  return <DriveClient />;
}
