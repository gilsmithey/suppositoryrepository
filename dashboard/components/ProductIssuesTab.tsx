"use client";

import { useState, useMemo } from "react";
import { ProductIssue, IssueType, IssueSeverity, IssueStatus } from "@/types/issue";
import IssueCard from "@/components/IssueCard";
import { Search, AlertTriangle, AlertCircle, CheckCircle, Clock } from "lucide-react";

const ALL_TYPES: IssueType[] = [
  "Contamination",
  "Foreign Material",
  "Recall",
  "Mislabel",
  "Expiry",
  "Packaging Defect",
  "Out of Spec",
];

const ALL_STATUSES: IssueStatus[] = ["open", "in_progress", "resolved"];

const statusLabel: Record<IssueStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
};

interface ProductIssuesTabProps {
  issues: ProductIssue[];
}

export default function ProductIssuesTab({ issues }: ProductIssuesTabProps) {
  const [search, setSearch] = useState("");
  const [activeTypes, setActiveTypes] = useState<Set<IssueType>>(new Set());
  const [activeStatuses, setActiveStatuses] = useState<Set<IssueStatus>>(new Set());
  const [activeSeverity, setActiveSeverity] = useState<IssueSeverity | null>(null);

  // Summary counts
  const criticalCount = issues.filter((i) => i.severity === "critical" && i.status !== "resolved").length;
  const openCount = issues.filter((i) => i.status === "open").length;
  const inProgressCount = issues.filter((i) => i.status === "in_progress").length;
  const resolvedCount = issues.filter((i) => i.status === "resolved").length;

  // Filtered list
  const filtered = useMemo(() => {
    return issues.filter((issue) => {
      const matchesSearch =
        search.trim() === "" ||
        issue.productName.toLowerCase().includes(search.toLowerCase()) ||
        issue.sku.toLowerCase().includes(search.toLowerCase()) ||
        issue.issueType.toLowerCase().includes(search.toLowerCase()) ||
        issue.batchCode?.toLowerCase().includes(search.toLowerCase());

      const matchesType = activeTypes.size === 0 || activeTypes.has(issue.issueType);
      const matchesStatus = activeStatuses.size === 0 || activeStatuses.has(issue.status);
      const matchesSeverity = activeSeverity === null || issue.severity === activeSeverity;

      return matchesSearch && matchesType && matchesStatus && matchesSeverity;
    });
  }, [issues, search, activeTypes, activeStatuses, activeSeverity]);

  function toggleType(t: IssueType) {
    setActiveTypes((prev) => {
      const next = new Set(prev);
      next.has(t) ? next.delete(t) : next.add(t);
      return next;
    });
  }

  function toggleStatus(s: IssueStatus) {
    setActiveStatuses((prev) => {
      const next = new Set(prev);
      next.has(s) ? next.delete(s) : next.add(s);
      return next;
    });
  }

  const hasFilters = activeTypes.size > 0 || activeStatuses.size > 0 || activeSeverity !== null || search.trim() !== "";

  return (
    <div className="space-y-4">
      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          icon={<AlertTriangle size={15} className="text-red-500" />}
          label="Critical"
          value={criticalCount}
          highlight={criticalCount > 0}
          onClick={() => setActiveSeverity(activeSeverity === "critical" ? null : "critical")}
          active={activeSeverity === "critical"}
        />
        <StatCard
          icon={<AlertCircle size={15} className="text-orange-500" />}
          label="Open"
          value={openCount}
          onClick={() => toggleStatus("open")}
          active={activeStatuses.has("open")}
        />
        <StatCard
          icon={<Clock size={15} className="text-blue-500" />}
          label="In Progress"
          value={inProgressCount}
          onClick={() => toggleStatus("in_progress")}
          active={activeStatuses.has("in_progress")}
        />
        <StatCard
          icon={<CheckCircle size={15} className="text-green-500" />}
          label="Resolved"
          value={resolvedCount}
          onClick={() => toggleStatus("resolved")}
          active={activeStatuses.has("resolved")}
        />
      </div>

      {/* Search + type filters */}
      <div className="space-y-2.5">
        {/* Search bar */}
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by product, SKU, batch code, or issue type…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
          />
        </div>

        {/* Type filter chips */}
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-xs text-gray-400 font-medium mr-1">Filter:</span>
          {ALL_TYPES.map((t) => (
            <button
              key={t}
              onClick={() => toggleType(t)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                activeTypes.has(t)
                  ? "bg-gray-900 text-white border-gray-900"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
              }`}
            >
              {t}
            </button>
          ))}
          {hasFilters && (
            <button
              onClick={() => {
                setSearch("");
                setActiveTypes(new Set());
                setActiveStatuses(new Set());
                setActiveSeverity(null);
              }}
              className="text-xs px-2.5 py-1 rounded-full text-gray-400 hover:text-gray-700 underline underline-offset-2 ml-1"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {filtered.length === issues.length
            ? `${issues.length} issues`
            : `${filtered.length} of ${issues.length} issues`}
        </p>
      </div>

      {/* Issue cards */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-sm">No issues match your filters.</p>
          </div>
        ) : (
          filtered.map((issue) => <IssueCard key={issue.id} issue={issue} />)
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  highlight = false,
  active = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  highlight?: boolean;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-left px-4 py-3 rounded-lg border transition-all ${
        active
          ? "bg-gray-900 border-gray-900 text-white shadow-sm"
          : highlight
          ? "bg-red-50 border-red-200 hover:border-red-300"
          : "bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm"
      }`}
    >
      <div className={`flex items-center gap-1.5 mb-1 ${active ? "text-gray-300" : "text-gray-500"}`}>
        {!active && icon}
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
      </div>
      <p className={`text-2xl font-bold tracking-tight ${active ? "text-white" : highlight ? "text-red-600" : "text-gray-900"}`}>
        {value}
      </p>
    </button>
  );
}
