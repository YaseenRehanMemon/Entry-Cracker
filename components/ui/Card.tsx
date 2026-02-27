import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
}

export default function Card({
  children,
  className,
  interactive,
  onClick,
}: CardProps) {
  const Component = onClick ? "button" : "div";
  return (
    <Component
      onClick={onClick}
      className={cn(
        "rounded-md p-4 bg-surface-secondary border border-border-default",
        interactive &&
          "hover:bg-surface-hover hover:border-border-strong transition-colors duration-150 cursor-pointer",
        !interactive && "transition-colors duration-150",
        onClick && "w-full text-left",
        className
      )}
    >
      {children}
    </Component>
  );
}
