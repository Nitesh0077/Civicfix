"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  AlertCircle,
  FileText,
  Clock,
  CheckCircle2,
  Trash2,
  Mail,
  Phone,
  User,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/shared/status-badge";
import { CategoryBadge } from "@/components/shared/category-badge";
import { formatRelativeTime } from "@/lib/date";
import { StatCardSkeleton, TableSkeleton } from "@/components/ui/skeleton";
import { useAdminDepartment, useDeleteDepartment } from "@/services/departments.service";

export default function AdminDepartmentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = (params?.id as string) || "";
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { data: deptData, isLoading } = useAdminDepartment(rawId);
  const deleteMutation = useDeleteDepartment();
  const isDeleting = deleteMutation.isPending;

  const department = deptData?.department || null;
  const complaints = deptData?.complaints || [];

  const handleConfirmDelete = async () => {
    if (!department) return;
    try {
      await deleteMutation.mutateAsync(department.id);
      setIsDeleteDialogOpen(false);
      router.push("/admin/departments");
    } catch {
      // Error handled by mutation
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
        <TableSkeleton rows={5} cols={5} />
      </div>
    );
  }

  if (!department) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-text">Department Not Found</h1>
        <p className="text-sm text-text-muted">
          No department with ID or name &ldquo;{rawId}&rdquo; was found in the system.
        </p>
        <div>
          <Link
            href="/admin/departments"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl bg-surface border border-line hover:bg-surface-muted transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Departments</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Back Navigation & Action Bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/admin/departments"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Departments</span>
        </Link>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsDeleteDialogOpen(true)}
          loading={isDeleting}
          disabled={isDeleting}
          className="h-8 px-3 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:bg-rose-500/10 border-rose-500/25"
        >
          <Trash2 className="w-3.5 h-3.5 mr-1" />
          <span>Delete Department</span>
        </Button>
      </div>

      {/* Department Overview Card */}
      <div className="p-6 rounded-2xl border border-line bg-surface shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
              <Building2 className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-semibold text-text">
                  {department.name} Department
                </h1>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                    department.status === "active"
                      ? "bg-status-resolved-bg text-status-resolved-fg border border-status-resolved-border"
                      : "bg-surface-muted text-text-muted border border-line"
                  }`}
                >
                  {department.status}
                </span>
              </div>
              <span className="font-mono text-xs text-text-muted">
                UUID: {department.id}
              </span>
            </div>
          </div>
        </div>

        <p className="text-sm text-text-muted leading-relaxed">
          {department.description || "No description provided for this municipal department."}
        </p>

        {/* Contact & Leadership Info */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs border-t border-line">
          <div className="p-3 rounded-xl bg-surface-muted/60 space-y-0.5">
            <span className="text-text-subtle font-medium flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              <span>Head of Department</span>
            </span>
            <p className="font-semibold text-text truncate">
              {department.headName || "Not assigned"}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-surface-muted/60 space-y-0.5">
            <span className="text-text-subtle font-medium flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              <span>Contact Email</span>
            </span>
            <p className="font-semibold text-text truncate">
              {department.contactEmail || "No email on file"}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-surface-muted/60 space-y-0.5">
            <span className="text-text-subtle font-medium flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              <span>Contact Phone</span>
            </span>
            <p className="font-semibold text-text truncate">
              {department.contactPhone || "Not configured"}
            </p>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-surface border border-line shadow-2xs space-y-1">
          <span className="text-xs text-text-muted font-medium flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-brand-600" />
            <span>Assigned Complaints</span>
          </span>
          <p className="text-2xl font-bold text-text">{department.totalComplaints}</p>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-line shadow-2xs space-y-1">
          <span className="text-xs text-text-muted font-medium flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>Pending Triage</span>
          </span>
          <p className="text-2xl font-bold text-text">{department.pendingCount}</p>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-line shadow-2xs space-y-1">
          <span className="text-xs text-text-muted font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Resolution Rate</span>
          </span>
          <p className="text-2xl font-bold text-text">{department.resolutionRate}%</p>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-line shadow-2xs space-y-1">
          <span className="text-xs text-text-muted font-medium flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-500" />
            <span>Avg Resolution Time</span>
          </span>
          <p className="text-2xl font-bold text-text">
            {(department.avgResolutionHours ?? 0) > 0
              ? `${department.avgResolutionHours} hrs`
              : "Prompt"}
          </p>
        </div>
      </div>

      {/* Assigned Complaints Queue */}
      <div className="p-6 rounded-2xl border border-line bg-surface shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 className="text-base font-bold text-text">
            Assigned Complaints Queue ({complaints.length})
          </h2>
          <Link
            href={`/admin/complaints?department=${encodeURIComponent(department.name)}`}
            className="text-xs font-semibold text-brand-600 hover:underline inline-flex items-center gap-1"
          >
            <span>View in triage</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        {complaints.length === 0 ? (
          <div className="py-12 text-center text-text-muted space-y-1">
            <p className="text-sm font-medium">No complaints assigned to this department yet.</p>
            <p className="text-xs">
              When issues are assigned to {department.name}, they will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {complaints.map((c) => (
              <div
                key={c.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-muted/50 -mx-2 px-2 rounded-xl transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-text">
                      #{c.id.slice(0, 8)}
                    </span>
                    <CategoryBadge category={c.category || "other"} />
                    <StatusBadge status={c.status || "pending"} />
                  </div>
                  <p className="text-sm text-text font-medium line-clamp-1">
                    {c.description}
                  </p>
                  <p className="text-xs text-text-muted">
                    Reported by {c.profiles?.name || "Citizen"} •{" "}
                    {c.created_at ? formatRelativeTime(c.created_at) : "Recently"}
                  </p>
                </div>

                <Link
                  href={`/admin/complaints/${c.id}`}
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-line bg-surface text-xs font-semibold text-text hover:bg-surface-muted transition-colors"
                >
                  <span>Review</span>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Delete Department</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the &ldquo;{department.name}&rdquo; department? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              loading={isDeleting}
              disabled={isDeleting}
            >
              Delete Department
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
