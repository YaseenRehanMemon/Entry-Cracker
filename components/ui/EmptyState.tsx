import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import Button from "./Button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: { label: string; href?: string; onClick?: () => void };
  className?: string;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-10 px-4 text-center", className)}>
      <div className="w-16 h-16 rounded-md bg-surface-tertiary flex items-center justify-center mb-4">
        <Icon className="h-8 w-8 text-text-tertiary" strokeWidth={1.5} />
      </div>
      <h3 className="text-h2 text-text-primary mb-1.5">{title}</h3>
      <p className="text-body text-text-secondary max-w-sm mb-4">{description}</p>
      {action &&
        (action.href ? (
          <a href={action.href}>
            <Button>{action.label}</Button>
          </a>
        ) : (
          <Button onClick={action.onClick}>{action.label}</Button>
        ))}
    </div>
  );
}
