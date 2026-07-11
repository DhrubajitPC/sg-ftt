import Link from "next/link";
import { Fragment } from "react";

export type Crumb = {
  label: string;
  href?: string;
};

/**
 * Shared breadcrumb trail. The last item is the current page and renders as
 * plain text; every other item should carry an href.
 */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-zinc-500">
      {items.map((item, index) => (
        <Fragment key={item.label}>
          {index > 0 && (
            <span aria-hidden="true" className="mx-2">
              /
            </span>
          )}
          {item.href ? (
            <Link href={item.href} className="text-primary hover:underline">
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" className="text-zinc-700">
              {item.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
