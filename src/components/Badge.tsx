type Tone = "green" | "amber" | "red" | "blue" | "gray" | "purple";

const TONE_CLASS: Record<Tone, string> = {
  green: "badge-green",
  amber: "badge-amber",
  red: "badge-red",
  blue: "badge-blue",
  gray: "badge-gray",
  purple: "badge-purple",
};

export function Badge({ tone = "gray", children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={TONE_CLASS[tone]}>{children}</span>;
}

const BOOKING_STATUS_TONE: Record<string, Tone> = {
  "confirmée": "blue",
  "en cours": "green",
  "terminée": "gray",
  "annulée": "red",
};

const INVOICE_STATUS_TONE: Record<string, Tone> = {
  "brouillon": "gray",
  "envoyée": "blue",
  "payée": "green",
  "en retard": "red",
  "annulée": "red",
};

const EXPENSE_STATUS_TONE: Record<string, Tone> = {
  "à payer": "amber",
  "payée": "green",
};

const MAINT_STATUS_TONE: Record<string, Tone> = {
  "à faire": "amber",
  "en cours": "blue",
  "terminée": "green",
  "reportée": "gray",
};

const PRIORITY_TONE: Record<string, Tone> = {
  "basse": "gray",
  "normale": "blue",
  "haute": "amber",
  "urgente": "red",
};

export const BookingStatusBadge = ({ status }: { status: string }) => (
  <Badge tone={BOOKING_STATUS_TONE[status] ?? "gray"}>{status}</Badge>
);

export const InvoiceStatusBadge = ({ status }: { status: string }) => (
  <Badge tone={INVOICE_STATUS_TONE[status] ?? "gray"}>{status}</Badge>
);

export const ExpenseStatusBadge = ({ status }: { status: string }) => (
  <Badge tone={EXPENSE_STATUS_TONE[status] ?? "gray"}>{status}</Badge>
);

export const MaintenanceStatusBadge = ({ status }: { status: string }) => (
  <Badge tone={MAINT_STATUS_TONE[status] ?? "gray"}>{status}</Badge>
);

export const PriorityBadge = ({ priority }: { priority: string }) => (
  <Badge tone={PRIORITY_TONE[priority] ?? "gray"}>{priority}</Badge>
);
