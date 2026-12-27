export type BreadcrumbItem = {
  name: string;
  href?: string;
};

export function PageBreadcrumb({ items, className = "" }: { items: readonly BreadcrumbItem[]; className?: string }) {
  return (
    <nav className={`page-breadcrumb${className ? ` ${className}` : ""}`} aria-label="Breadcrumb">
      <ol>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.name}-${index}`}>
              {item.href && !isLast ? (
                <a href={item.href}>{item.name}</a>
              ) : (
                <span aria-current={isLast ? "page" : undefined}>{item.name}</span>
              )}
              {!isLast ? <span className="page-breadcrumb__sep" aria-hidden="true">/</span> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
