export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "positive" | "negative" | "warning";
}) {
  const valueColor = {
    default: "text-parchment-900",
    positive: "text-forest-700",
    negative: "text-red-700",
    warning: "text-amber-700",
  }[tone];

  return (
    <div className="card">
      <div className="card-body">
        <div className="text-xs uppercase tracking-wide text-parchment-600 font-semibold">{label}</div>
        <div className={`mt-2 font-serif text-2xl ${valueColor}`}>{value}</div>
        {hint && <div className="mt-1 text-xs text-parchment-600">{hint}</div>}
      </div>
    </div>
  );
}
