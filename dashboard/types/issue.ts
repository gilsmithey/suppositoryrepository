export type IssueType =
  | "Contamination"
  | "Mislabel"
  | "Expiry"
  | "Packaging Defect"
  | "Foreign Material"
  | "Recall"
  | "Out of Spec";

export type IssueSeverity = "critical" | "high" | "medium" | "low";

export type IssueStatus = "open" | "in_progress" | "resolved";

export interface ProductIssue {
  id: string;
  productName: string;
  sku: string;
  issueType: IssueType;
  severity: IssueSeverity;
  status: IssueStatus;
  description: string;
  affectedUnits: number;
  reportedBy: string;
  createdAt: string; // ISO date string
  updatedAt: string;
  batchCode?: string;
  resolutionNotes?: string;
  location?: string;
}
