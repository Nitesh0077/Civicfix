"use client";

import React, { useState, useEffect } from "react";
import {
  Clock,
  Tag,
  ShieldCheck,
  Server,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface SlaConfig {
  priority: string;
  hours: number;
  description: string;
  color: string;
}

const SLA_STORAGE_KEY = "civicfix_admin_sla_configs";

const DEFAULT_SLA_CONFIGS: SlaConfig[] = [
  {
    priority: "Critical",
    hours: 12,
    description: "Urgent hazards posing immediate danger to public life or safety.",
    color: "bg-status-rejected-bg text-status-rejected-fg border-status-rejected-border",
  },
  {
    priority: "High",
    hours: 24,
    description: "Major blockages, primary road closures, or widespread utility disruptions.",
    color: "bg-status-urgent-bg text-status-urgent-fg border-status-urgent-border",
  },
  {
    priority: "Medium",
    hours: 48,
    description: "Standard municipal complaints such as non-functional streetlights or minor leaks.",
    color: "bg-status-pending-bg text-status-pending-fg border-status-pending-border",
  },
  {
    priority: "Low",
    hours: 72,
    description: "Cosmetic issues, routine greenery trimming, and non-disruptive defects.",
    color: "bg-status-resolved-bg text-status-resolved-fg border-status-resolved-border",
  },
];

const MUNICIPAL_CATEGORIES = [
  { key: "road_potholes", name: "Roads & Potholes", dept: "Roads", icon: "🛣️" },
  { key: "garbage", name: "Garbage & Sanitation", dept: "Sanitation", icon: "🗑️" },
  { key: "street_lights", name: "Street Lighting", dept: "Electrical", icon: "💡" },
  { key: "water", name: "Water Supply & Mains", dept: "Water", icon: "🚰" },
  { key: "drainage", name: "Drainage & Sewerage", dept: "Drainage", icon: "🌊" },
  { key: "other", name: "Other Civic Inquiries", dept: "General Operations", icon: "📋" },
];

export default function AdminSettingsPage() {
  const [slaConfigs, setSlaConfigs] = useState(DEFAULT_SLA_CONFIGS);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SLA_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SlaConfig[];
        if (Array.isArray(parsed) && parsed.length === DEFAULT_SLA_CONFIGS.length) {
          // Restore saved hours cleanly while preserving theme token color classes
          setTimeout(() => {
            setSlaConfigs((prev) =>
              prev.map((cfg) => {
                const match = parsed.find((p) => p.priority === cfg.priority);
                return match && typeof match.hours === "number"
                  ? { ...cfg, hours: match.hours }
                  : cfg;
              })
            );
          }, 0);
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const handleHourChange = (priority: string, newHours: number) => {
    setSlaConfigs((prev) =>
      prev.map((c) => (c.priority === priority ? { ...c, hours: Math.max(1, newHours) } : c))
    );
  };

  const handleSaveSla = () => {
    try {
      localStorage.setItem(SLA_STORAGE_KEY, JSON.stringify(slaConfigs));
    } catch {
      // Ignore storage write errors
    }
    toast.success("SLA parameters saved successfully.");
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-text">
          System Settings & Configuration
        </h1>
        <p className="text-sm text-text-muted mt-0.5">
          Service Level Agreements (SLA), category routing defaults, and administrative controls.
        </p>
      </div>

      {/* SLA Hours Configuration Section */}
      <div className="glass-card p-6 rounded-2xl border border-line space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Clock className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-text">Service Level Agreements (SLA)</h2>
              <p className="text-xs text-text-muted">Target resolution window by priority level</p>
            </div>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={handleSaveSla}
            className="h-8 px-3 text-xs font-semibold rounded-xl"
          >
            Save SLA Changes
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {slaConfigs.map((cfg) => (
            <div
              key={cfg.priority}
              className="p-4 rounded-xl border border-line bg-surface-muted/50 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${cfg.color}`}
                >
                  {cfg.priority} Priority
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    id={`sla-hours-${cfg.priority.toLowerCase()}`}
                    type="number"
                    min="1"
                    max="168"
                    aria-label={`${cfg.priority} priority SLA hours`}
                    value={cfg.hours}
                    onChange={(e) =>
                      handleHourChange(cfg.priority, parseInt(e.target.value, 10) || cfg.hours)
                    }
                    className="w-16 h-8 text-center text-xs font-mono font-bold rounded-lg border border-line bg-surface text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <span className="text-xs text-text-muted font-medium">hours</span>
                </div>
              </div>

              <p className="text-xs text-text-muted leading-relaxed">
                {cfg.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Municipal Categories List */}
      <div className="glass-card p-6 rounded-2xl border border-line space-y-5">
        <div className="flex items-center gap-2.5 border-b border-line pb-3">
          <div className="w-9 h-9 rounded-xl bg-status-progress-bg text-status-progress-fg flex items-center justify-center">
            <Tag className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-text">Municipal Categories & Routing</h2>
            <p className="text-xs text-text-muted">Active issue categories mapped to dispatch departments</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MUNICIPAL_CATEGORIES.map((cat) => (
            <div
              key={cat.key}
              className="p-3.5 rounded-xl border border-line bg-surface/80 flex items-start gap-3 shadow-2xs"
            >
              <span className="text-2xl select-none">{cat.icon}</span>
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-bold text-text truncate">{cat.name}</p>
                <p className="text-xs font-mono text-text-subtle truncate">key: {cat.key}</p>
                <p className="text-xs text-primary font-medium">Route to: {cat.dept}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* System Status & Environment */}
      <div className="glass-card p-6 rounded-2xl border border-line space-y-4">
        <div className="flex items-center gap-2.5 border-b border-line pb-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Server className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-text">Platform & Security Controls</h2>
            <p className="text-xs text-text-muted">Environment variables and access governance</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-surface-muted/60 space-y-1">
            <span className="text-text-subtle font-medium">Access Control</span>
            <p className="font-semibold text-text flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>Row-Level Security Active</span>
            </p>
          </div>

          <div className="p-3 rounded-xl bg-surface-muted/60 space-y-1">
            <span className="text-text-subtle font-medium">Rate Limiting</span>
            <p className="font-semibold text-text">5 attempts / 15 min</p>
          </div>

          <div className="p-3 rounded-xl bg-surface-muted/60 space-y-1">
            <span className="text-text-subtle font-medium">Database Host</span>
            <p className="font-semibold text-text font-mono truncate">Supabase PostgreSQL</p>
          </div>
        </div>
      </div>
    </div>
  );
}

