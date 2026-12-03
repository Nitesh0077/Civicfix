import { AnalyticsDataset } from "@/types/analytics.types";

export function exportAnalyticsCSV(dataset: AnalyticsDataset, period: string) {
  const lines: string[] = [];

  // Title
  lines.push(`"CivicFix Administrative Analytics Report - ${dataset.periodLabel}"`);
  lines.push(`"Generated on: ${new Date().toLocaleDateString("en-GB")}"`);
  lines.push("");

  // 1. KPI Summary
  lines.push(`"Metric","Value"`);
  lines.push(`"Total Complaints","${dataset.totalComplaints}"`);
  lines.push(`"Resolved Complaints","${dataset.resolved}"`);
  lines.push(`"Resolution Rate","${dataset.resolutionRate.toFixed(1)}%"`);
  lines.push(`"Average Resolution Time","${dataset.averageResolutionTime.toFixed(1)} days"`);
  lines.push("");

  // 2. Category Distribution
  lines.push(`"Category","Complaints","Percentage"`);
  dataset.categories.forEach((cat) => {
    lines.push(`"${cat.name}","${cat.count}","${cat.percentage.toFixed(1)}%"`);
  });
  lines.push("");

  // 3. Department Performance
  lines.push(`"Department","Total Complaints","Resolved","Pending","Resolution Rate","Avg Turnaround"`);
  dataset.departments.forEach((dept) => {
    lines.push(
      `"${dept.name}","${dept.total}","${dept.resolved}","${dept.pending}","${dept.resolutionRate.toFixed(1)}%","${dept.avgDays} days"`
    );
  });
  lines.push("");

  // 4. Severity Distribution
  lines.push(`"Severity Level","Count","Percentage"`);
  dataset.severities.forEach((sev) => {
    lines.push(`"${sev.level}","${sev.count}","${sev.percentage.toFixed(1)}%"`);
  });
  lines.push("");

  // 5. Problem Areas
  lines.push(`"Problem Area","Count","Primary Category"`);
  dataset.problemAreas.forEach((area) => {
    lines.push(`"${area.name}","${area.count}","${area.primaryCategory}"`);
  });

  const csvContent = lines.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute(
    "download",
    `civicfix-analytics-${period}-${new Date().toISOString().split("T")[0]}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
