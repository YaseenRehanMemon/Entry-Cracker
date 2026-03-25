"use client";

import { useState } from "react";
import { BookPlus, Clock } from "lucide-react";
import Button from "@/components/ui/Button";
import BookRequestModal from "./BookRequestModal";
import { useToast } from "@/components/ui/Toast";

interface LibraryClientProps {
  userId: string | undefined;
}

export default function LibraryClient({ userId }: LibraryClientProps) {
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const { toast } = useToast();

  const handleRequestSuccess = () => {
    toast("Book request submitted! We'll review it soon.", "success");
  };

  if (!userId) return null;

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setRequestModalOpen(true)}
      >
        <BookPlus className="h-4 w-4" />
        Request a Book
      </Button>

      <BookRequestModal
        open={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        onSuccess={handleRequestSuccess}
      />
    </>
  );
}