import { existsSync, readFileSync } from "fs";
import { join } from "path";
import NotesRenderer from "@/components/notes/NotesRenderer";
import { unitOneNotePreview, type ChapterNotePreview } from "@/lib/notes-preview";

export const metadata = {
  title: "Notes Preview",
};

export default function NotesPreviewPage() {
  const filePath = join(process.cwd(), "Books", "unit1.json");
  const note = existsSync(filePath)
    ? (JSON.parse(readFileSync(filePath, "utf-8")) as ChapterNotePreview)
    : unitOneNotePreview;

  return <NotesRenderer note={note} />;
}
