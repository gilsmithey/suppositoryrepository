"use client";

import { useState } from "react";
import { ProductIssue, IssueType, IssueSeverity, IssueStatus } from "@/types/issue";
import { ChevronDown, ChevronUp, Package, AlertCircle, Clock, MapPin, User, Hash } from "lucide-react";

const issueTypeStyles: Record<IssueType, string> = {
  Contamination: "bg-red-100 text-red-700 border-red-200",
  "Foreign Material": "bg-red-100 text-red-700 border-red-200",
  Recall: "bg-rose-100 text-rose-700 border-rose-200",
  Mislabel: "bg-amber-100 text-amber-700 border-amber-200",
  Expiry: "bg-orange-100 text-orange-700 border-orange-200",
  "Packaging Defect": "bg-purple-100 text-purple-700 border-purple-200",
  "Out of Spec": "bg-blue-100 text-blue-700 border-blue-200",
};

const severityDot: Record<IssueSeverity, string> = {
  critical: "bg-red-500",
  high: "bg-orange-400",
  medium: "bg-yellow-400",
  low: "bg-green-400",
};

const severityLabel: Record<IssueSeverity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

const statusStyles: Record<IssueStatus, string> = {
  open: "text-red-600 bg-red-50 border-red-200",
  in_progress: "text-blue-600 bg-blue-50 border-blue-200",
  resolved: "text-green-600 bg-green-50 border-green-200",
};

const statusLabel: Record<IssueStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

interface IssueCardProps {
  issue: ProductIssue;
}

export default function IssueCard({ issue }: IssueCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`bg-white border rounded-lg transition-shadow duration-150 ${
        expanded ? "shadow-md border-gray-300" : "shadow-sm border-gray-200 hover:shadow-md hover:border-gray-300"
      }`}
    >
      {/* Collapsed row */}
      <button
        className="w-full text-left px-4 py-3.5 flex items-center gap-3 group"
        onClick={() => setExpanded((e) => !e)}
      >
        {/* Severity dot */}
        <span
          className={`flex-shrink-0 w-2.5 h-2.5 rounded-full ${severityDot[issue.severity]}`}
          title={severityLabel[issue.severity]}
        />

        {/* Product info */}
        <div className="flex-1 min-w-0">
          <span className="font-medium text-gray-900 text-sm truncate block">
            {issue.productName}
          </span>
          <span className="text-xs text-gray-400 font-mono">{issue.sku}</span>
        </div>

        {/* Issue type chip */}
        <span
          className={`flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full border ${
            issueTypeStyles[issue.issueType]
          }`}
        >
          {issue.issueType}
        </span>

        {/* Status */}
        <span
          className={`flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full border hidden sm:inline-flex ${
            statusStyles[issue.status]
          }`}
        >
          {statusLabel[issue.status]}
        </span>

        {/* Timestamp */}
        <span className="flex-shrink-0 text-xs text-gray-400 hidden md:block w-16 text-right">
          {timeAgo(issue.createdAt)}
        </span>

        {/* Chevron */}
        <span className="flex-shrink-0 text-gray-400 group-hover:text-gray-600 transition-colors">
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </span>
      </button>

      {/* Expanded detail panel */}
      {expanded && (
        <div className="border-t border-gray-100 px-4 py-4 space-y-4">
          {/* Description */}
          <p className="text-sm text-gray-600 leading-relaxed">{issue.description}</p>

          {/* Metadata grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MetaItem icon={<Hash size={13} />} label="Issue ID" value={issue.id} mono />
            <MetaItem icon={<Package size={13} />} label="Affected Units" value={issue.affectedUnits.toLocaleString()} />
            <MetaItem icon={<Hash size={13} />} label="Batch Code" value={issue.batchCode ?? "—"} mono />
            <MetaItem icon={<User size={13} />} label="Reported By" value={issue.reportedBy} />
            <MetaItem icon={<MapPin size={13} />} label="Location" value={issue.location ?? "—"} />
            <MetaItem
              icon={<Clock size={13} />}
              label="Last Updated"
              value={new Date(issue.updatedAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            />
          </div>

          {/* Resolution notes */}
          {issue.resolutionNotes && (
            <div className="bg-blue-50 border border-blue-100 rounded-md px-3 py-2.5">
              <p className="text-xs font-semibold text-blue-600 mb-0.5 uppercase tracking-wide">
                Resolution Notes
              </p>
              <p className="text-sm text-blue-800">{issue.resolutionNotes}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 pt-1">
            {issue.status !== "resolved" && (
              <button className="text-xs font-medium px-3 py-1.5 rounded-md bg-gray-900 text-white hover:bg-gray-700 transition-colors">
                Mark Resolved
              </button>
            )}
            <button className="text-xs font-medium px-3 py-1.5 rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
              View Full Details
            </button>
            <button className="text-xs font-medium px-3 py-1.5 rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
              Assign
            </button>
            <span className={`ml-auto text-xs font-medium px-2.5 py-1 rounded-full border sm:hidden ${statusStyles[issue.status]}`}>
              {statusLabel[issue.status]}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function MetaItem({
  icon,
  label,
  value,
  mono = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-1 text-gray-400 mb-0.5">
        {icon}
        <span className="text-xs uppercase tracking-wide font-medium">{label}</span>
      </div>
      <p className={`text-sm text-gray-700 truncate ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  );
}
