import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  compact?: boolean;
  interactive?: boolean;
  onClick?: () => void;
}

export default function Card({
  children,
  className,
  compact,
  interactive,
  onClick,
}: CardProps) {
  const Component = onClick ? "button" : "div";
  return (
    <Component
      onClick={onClick}
      className={cn(
        "bg-surface-secondary border border-border-default rounded-[12px] shadow-sm dark:shadow-none",
        compact ? "p-4" : "p-5",
        interactive && "hover:border-border-strong transition-colors duration-150 cursor-pointer",
        onClick && "w-full text-left",
        className
      )}
    >
      {children}
    </Component>
  );
}
