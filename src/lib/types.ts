export type PlacementType = "text" | "textarea" | "comb" | "date" | "checkbox" | "select" | "static" | "tick";
export type UIType = "text" | "textarea" | "comb" | "date" | "checkbox" | "select";

export interface PlacementOption {
  value: string;
  label?: string;
}

export interface Placement {
  key: string;
  label: string;
  labelHi: string;
  type: PlacementType;
  page: number;
  x: number;
  y: number;
  w: number;
  h: number;
  fontSize: number;
  language: "hi" | "en" | "mixed";
  group: string;
  required: boolean;
  uppercase: boolean;
  combCells?: number;
  combFormat?: "digits" | "alnum";
  options?: PlacementOption[];
  condition?: { key: string; equals: string } | null;
  value?: string;
  defaultValue?: string;
  altValue?: string;
  align: "left" | "center";
  cellWidth?: number;
}

export interface FieldMap {
  version: number;
  placements: Placement[];
}

export interface UIField {
  key: string;
  type: UIType;
  label: string;
  labelHi: string;
  group: string;
  required: boolean;
  language: "hi" | "en" | "mixed";
  combCells?: number;
  combFormat?: "digits" | "alnum";
  options?: PlacementOption[];
  defaultValue?: string;
  uppercase?: boolean;
}

export interface FormSummary {
  code: string;
  title: string;
  titleHi: string;
  category: string;
  categoryHi: string;
  pageCount: number;
  fieldCount: number;
}

export interface FormDetail {
  code: string;
  title: string;
  titleHi: string;
  category: string;
  categoryHi: string;
  pageCount: number;
  fieldMap: FieldMap;
  uiFields: UIField[];
}

export interface SubmissionSummary {
  id: string;
  formCode: string;
  source: string;
  customerName: string;
  mobileLast4: string | null;
  printedAt: Date | null;
  submittedAt: Date;
  updatedAt: Date;
}

export interface ShareInfo {
  id: string;
  formCode: string;
  formTitle: string;
  formTitleHi: string;
  customerName: string | null;
  customerPhone?: string | null;
  shareUrl?: string | null;
  price: number;
  multiUse: boolean;
  note?: string | null;
  submissionCount?: number;
  createdAt: Date;
  expiresAt: Date;
  usedAt: Date | null;
  revokedAt: Date | null;
  status: "active" | "used" | "expired" | "revoked";
}

export interface ClientOrderInfo {
  id: string;
  formCode: string;
  formTitle: string;
  formTitleHi: string;
  shareId: string | null;
  sentToName: string | null;
  sentToPhone: string | null;
  clientName: string;
  clientPhone: string | null;
  clientMessage: string | null;
  workStatus: "pending" | "in_progress" | "completed";
  paymentStatus: "unpaid" | "paid";
  paymentAmount: number;
  paymentRef: string | null;
  isForwarded: boolean;
  submittedAt: Date;
  updatedAt: Date;
}

export interface Me {
  authenticated: boolean;
  role?: "admin" | "operator";
  id?: string;
  name?: string;
  email?: string;
  phone?: string | null;
  address?: string | null;
  gst?: string | null;
  mustChangePassword?: boolean;
  shopName?: string;
}
