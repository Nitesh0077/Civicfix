import type { Metadata } from "next";
import { ReportStateProvider } from "@/state/report-state";

export const metadata: Metadata = {
  title: "Report an Issue — CivicFix",
  description:
    "Report municipal civic problems including potholes, garbage overflow, streetlights, and drainage issues.",
};

export default function ReportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ReportStateProvider>{children}</ReportStateProvider>;
}
