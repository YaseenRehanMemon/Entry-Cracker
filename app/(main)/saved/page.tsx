import EmptyState from "@/components/ui/EmptyState";
import { Bookmark } from "lucide-react";

export default function SavedPage() {
  return (
    <div>
      <h1 className="text-h1 text-text-primary mb-6">Saved</h1>
      <EmptyState
        icon={Bookmark}
        title="No saved questions"
        description="Flag questions during practice to review later."
        action={{ label: "Go to Library", href: "/library" }}
      />
    </div>
  );
}
