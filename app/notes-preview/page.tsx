import NotesRenderer from "@/components/notes/NotesRenderer";
import { unitOneNotePreview } from "@/lib/notes-preview";

export const metadata = {
  title: "Notes Preview",
};

export default function NotesPreviewPage() {
  return <NotesRenderer note={unitOneNotePreview} />;
}
