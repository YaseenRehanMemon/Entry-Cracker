import EmptyState from "@/components/ui/EmptyState";
import { Bookmark } from "lucide-react";

export default function SavedPage() {
  return (
    <div>
      <h1 className="text-h1 text-text-primary mb-6">Saved</h1>
      <div className="mb-6 px-4 py-3 rounded-md bg-accent-subtle border border-accent/20">
        <p className="text-body-sm font-medium text-accent">Coming Soon</p>
        <p className="text-caption text-text-secondary mt-0.5">
          The saved questions feature is under development.
        </p>
      </div>
      <EmptyState
        icon={Bookmark}
        title="No saved questions"
        description="Flag questions during practice to review later."
        action={{ label: "Go to Library", href: "/library" }}
      />
    </div>
  );
}
