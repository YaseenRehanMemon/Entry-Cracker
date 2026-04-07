import MathText from "@/components/ui/MathText";
import type { ChapterNotePreview, NoteBlock } from "@/lib/notes-preview";

function NoteText({ text, className }: { text: string; className?: string }) {
  const normalized = text
    .replace(/\\\(([\s\S]+?)\\\)/g, "$$$1$$")
    .replace(/\\\[([\s\S]+?)\\\]/g, "$$$$1$$$$");

  return <MathText text={normalized} className={className} />;
}

function Block({ block }: { block: NoteBlock }) {
  switch (block.type) {
    case "heading":
      return (
        <section className="pt-2 sm:pt-4">
          <h2 className="text-xl font-semibold leading-tight text-text-primary sm:text-h1">{block.text}</h2>
        </section>
      );

    case "paragraph":
      return (
        <section className="rounded-2xl border border-border-default bg-surface-secondary px-4 py-4 shadow-sm sm:px-5">
          <div className="text-[15px] leading-7 text-text-secondary sm:text-body-lg">
            <NoteText text={block.text} />
          </div>
        </section>
      );

    case "bullet_list":
      return (
        <section className="rounded-2xl border border-border-default bg-surface-secondary px-4 py-4 shadow-sm sm:px-5 sm:py-5">
          {block.title ? <h3 className="mb-3 text-lg font-semibold text-text-primary sm:mb-4 sm:text-h2">{block.title}</h3> : null}
          <div className="space-y-3">
            {block.items.map((item, index) => (
              <div key={`${block.title ?? "list"}-${index}`} className="flex gap-3">
                <div className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-accent sm:h-2.5 sm:w-2.5" />
                <div className="text-[15px] leading-7 text-text-secondary sm:text-body-lg">
                  <NoteText text={item} />
                </div>
              </div>
            ))}
          </div>
        </section>
      );

    case "definition":
      return (
        <section className="rounded-2xl border border-info/30 bg-info-bg px-4 py-4 shadow-sm sm:px-5 sm:py-5">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-info sm:text-caption">Definition</div>
          <h3 className="mb-2 text-lg font-semibold text-text-primary sm:text-h2">{block.title}</h3>
          <div className="text-[15px] leading-7 text-text-secondary sm:text-body-lg">
            <NoteText text={block.text} />
          </div>
        </section>
      );

    case "formula":
      return (
        <section className="rounded-2xl border border-accent/20 bg-accent-subtle px-4 py-4 shadow-sm sm:px-5 sm:py-5">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent sm:text-caption">Formula</div>
          {block.title ? <h3 className="mb-3 text-lg font-semibold text-text-primary sm:mb-4 sm:text-h2">{block.title}</h3> : null}
          <div className="overflow-x-auto rounded-xl border border-accent/15 bg-surface-secondary px-3 py-3 text-text-primary sm:px-4 sm:py-4">
            <MathText text={`$$${block.latex}$$`} className="text-base sm:text-body-lg" />
          </div>
          {block.explanation ? (
            <div className="mt-3 text-[15px] leading-7 text-text-secondary sm:mt-4 sm:text-body">
              <NoteText text={block.explanation} />
            </div>
          ) : null}
        </section>
      );

    case "example":
      return (
        <section className="rounded-2xl border border-warning/30 bg-warning-bg px-4 py-4 shadow-sm sm:px-5 sm:py-5">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-warning sm:text-caption">Worked Example</div>
          {block.title ? <h3 className="mb-4 text-lg font-semibold text-text-primary sm:text-h2">{block.title}</h3> : null}
          <div className="space-y-3 sm:space-y-4">
            <div className="rounded-xl border border-border-default bg-surface-secondary px-4 py-4">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-tertiary sm:text-caption">Problem</div>
              <div className="text-[15px] leading-7 text-text-secondary sm:text-body-lg">
                <NoteText text={block.problem} />
              </div>
            </div>
            <div className="rounded-xl border border-success/25 bg-success-bg px-4 py-4">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-success sm:text-caption">Solution</div>
              <div className="text-[15px] leading-7 text-text-secondary sm:text-body-lg">
                <NoteText text={block.solution} />
              </div>
            </div>
          </div>
        </section>
      );

    case "tip":
      return (
        <section className="rounded-2xl border border-success/25 bg-success-bg px-4 py-4 shadow-sm sm:px-5">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-success sm:text-caption">Tip</div>
          <div className="text-[15px] leading-7 text-text-secondary sm:text-body-lg">
            <NoteText text={block.text} />
          </div>
        </section>
      );

    case "warning":
      return (
        <section className="rounded-2xl border border-error/25 bg-error-bg px-4 py-4 shadow-sm sm:px-5">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-error sm:text-caption">Warning</div>
          <div className="text-[15px] leading-7 text-text-secondary sm:text-body-lg">
            <NoteText text={block.text} />
          </div>
        </section>
      );

    case "summary":
      return (
        <section className="rounded-2xl border border-border-strong bg-surface-tertiary px-4 py-4 shadow-sm sm:px-5 sm:py-5">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-tertiary sm:text-caption">Summary</div>
          <div className="text-[15px] leading-7 text-text-primary sm:text-body-lg">
            <NoteText text={block.text} />
          </div>
        </section>
      );
  }
}

export default function NotesRenderer({ note }: { note: ChapterNotePreview }) {
  return (
    <div className="mx-auto max-w-4xl px-3 py-5 sm:px-4 sm:py-8 md:px-6 lg:px-8">
      <div className="rounded-2xl border border-border-default bg-surface-secondary px-4 py-5 shadow-sm sm:px-6 sm:py-6">
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-text-tertiary sm:text-caption">
          <span className="rounded-full border border-border-default bg-surface-primary px-3 py-1.5">{note.subject}</span>
          <span className="rounded-full border border-border-default bg-surface-primary px-3 py-1.5">{note.exam}</span>
          <span className="rounded-full border border-border-default bg-surface-primary px-3 py-1.5">{note.teacherName}</span>
        </div>
        <h1 className="mt-4 max-w-3xl text-2xl font-semibold leading-tight text-text-primary sm:text-4xl">{note.title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary sm:text-body-lg">{note.chapter}</p>
      </div>

      <div className="mt-5 space-y-4 sm:mt-6 sm:space-y-5">
        {note.blocks.map((block, index) => (
          <Block key={`${block.type}-${index}`} block={block} />
        ))}
      </div>
    </div>
  );
}
