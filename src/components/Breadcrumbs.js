import { Fragment } from "react";
import Link from "next/link";

export default function Breadcrumbs({ items = [], className = "" }) {
  if (!items.length) return null;
  return (
    <nav aria-label="Breadcrumb" className={`seo-crumbs ${className}`.trim()}>
      <ol>
        {items.map((it, i) => {
          const isLast = i === items.length - 1;
          return (
            <Fragment key={it.href}>
              {i > 0 && <li className="seo-crumbs-sep" aria-hidden="true">/</li>}
              <li>
                {isLast ? (
                  <span aria-current="page">{it.name}</span>
                ) : (
                  <Link href={it.href}>{it.name}</Link>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
