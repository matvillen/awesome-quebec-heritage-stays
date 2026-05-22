import Link from "next/link";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: { href: string; label: string } | React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
      <div>
        <h1 className="font-serif text-2xl text-parchment-900">{title}</h1>
        {description && <p className="text-sm text-parchment-600 mt-1">{description}</p>}
      </div>
      {action && (
        <div className="shrink-0">
          {typeof action === "object" && action !== null && "href" in (action as object) ? (
            <Link href={(action as { href: string }).href} className="btn-primary">
              {(action as { label: string }).label}
            </Link>
          ) : (
            (action as React.ReactNode)
          )}
        </div>
      )}
    </div>
  );
}
