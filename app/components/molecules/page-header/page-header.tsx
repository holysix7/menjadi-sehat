import type { PageHeaderProps } from "./page-header.props";

export const PageHeader = ({ title, eyebrow, description, action }: PageHeaderProps) => (
  <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
    <div>
      {eyebrow && <p className="text-muted font-semibold">{eyebrow}</p>}
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
      {description && <p className="text-muted mt-1">{description}</p>}
    </div>
    {action}
  </header>
);
