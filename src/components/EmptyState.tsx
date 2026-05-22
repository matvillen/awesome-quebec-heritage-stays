import Link from "next/link";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="card">
      <div className="card-body text-center py-12">
        <div className="font-serif text-lg text-parchment-900">{title}</div>
        {description && <div className="mt-1 text-sm text-parchment-600">{description}</div>}
        {action && (
          <Link href={action.href} className="btn-primary mt-4">
            {action.label}
          </Link>
        )}
      </div>
    </div>
  );
}
