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
    <div className={cn("flex flex-col items-center justify-center py-16 px-4 text-center", className)}>
      <Icon className="h-12 w-12 text-text-tertiary mb-4" strokeWidth={1.5} />
      <h3 className="text-h3 text-text-primary mb-1">{title}</h3>
      <p className="text-body text-text-secondary max-w-sm mb-5">{description}</p>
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
