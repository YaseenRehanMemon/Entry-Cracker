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
        <section className="pt-4">
          <h2 className="text-h1 text-text-primary">{block.text}</h2>
        </section>
      );

    case "paragraph":
      return (
        <section className="rounded-2xl border border-border-default bg-surface-secondary px-5 py-4 shadow-sm">
          <div className="text-body-lg text-text-secondary leading-7">
            <NoteText text={block.text} />
          </div>
        </section>
      );

    case "bullet_list":
      return (
        <section className="rounded-2xl border border-border-default bg-surface-secondary px-5 py-5 shadow-sm">
          {block.title ? <h3 className="text-h2 text-text-primary mb-4">{block.title}</h3> : null}
          <div className="space-y-3">
            {block.items.map((item, index) => (
              <div key={`${block.title ?? "list"}-${index}`} className="flex gap-3">
                <div className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />
                <div className="text-body-lg text-text-secondary leading-7">
                  <NoteText text={item} />
                </div>
              </div>
            ))}
          </div>
        </section>
      );

    case "definition":
      return (
        <section className="rounded-2xl border border-info/30 bg-info-bg px-5 py-5 shadow-sm">
          <div className="text-caption font-semibold uppercase tracking-[0.14em] text-info mb-2">Definition</div>
          <h3 className="text-h2 text-text-primary mb-2">{block.title}</h3>
          <div className="text-body-lg text-text-secondary leading-7">
            <NoteText text={block.text} />
          </div>
        </section>
      );

    case "formula":
      return (
        <section className="rounded-2xl border border-accent/20 bg-accent-subtle px-5 py-5 shadow-sm">
          <div className="text-caption font-semibold uppercase tracking-[0.14em] text-accent mb-2">Formula</div>
          {block.title ? <h3 className="text-h2 text-text-primary mb-4">{block.title}</h3> : null}
          <div className="overflow-x-auto rounded-xl border border-accent/15 bg-surface-secondary px-4 py-4 text-text-primary">
            <MathText text={`$$${block.latex}$$`} className="text-body-lg" />
          </div>
          {block.explanation ? (
            <div className="mt-4 text-body text-text-secondary leading-7">
              <NoteText text={block.explanation} />
            </div>
          ) : null}
        </section>
      );

    case "example":
      return (
        <section className="rounded-2xl border border-warning/30 bg-warning-bg px-5 py-5 shadow-sm">
          <div className="text-caption font-semibold uppercase tracking-[0.14em] text-warning mb-2">Worked Example</div>
          {block.title ? <h3 className="text-h2 text-text-primary mb-4">{block.title}</h3> : null}
          <div className="space-y-4">
            <div className="rounded-xl border border-border-default bg-surface-secondary px-4 py-4">
              <div className="text-caption font-semibold uppercase tracking-[0.14em] text-text-tertiary mb-2">Problem</div>
              <div className="text-body-lg text-text-secondary leading-7">
                <NoteText text={block.problem} />
              </div>
            </div>
            <div className="rounded-xl border border-success/25 bg-success-bg px-4 py-4">
              <div className="text-caption font-semibold uppercase tracking-[0.14em] text-success mb-2">Solution</div>
              <div className="text-body-lg text-text-secondary leading-7">
                <NoteText text={block.solution} />
              </div>
            </div>
          </div>
        </section>
      );

    case "tip":
      return (
        <section className="rounded-2xl border border-success/25 bg-success-bg px-5 py-4 shadow-sm">
          <div className="text-caption font-semibold uppercase tracking-[0.14em] text-success mb-2">Tip</div>
          <div className="text-body-lg text-text-secondary leading-7">
            <NoteText text={block.text} />
          </div>
        </section>
      );

    case "warning":
      return (
        <section className="rounded-2xl border border-error/25 bg-error-bg px-5 py-4 shadow-sm">
          <div className="text-caption font-semibold uppercase tracking-[0.14em] text-error mb-2">Warning</div>
          <div className="text-body-lg text-text-secondary leading-7">
            <NoteText text={block.text} />
          </div>
        </section>
      );

    case "summary":
      return (
        <section className="rounded-2xl border border-border-strong bg-surface-tertiary px-5 py-5 shadow-sm">
          <div className="text-caption font-semibold uppercase tracking-[0.14em] text-text-tertiary mb-2">Summary</div>
          <div className="text-body-lg text-text-primary leading-7">
            <NoteText text={block.text} />
          </div>
        </section>
      );
  }
}

export default function NotesRenderer({ note }: { note: ChapterNotePreview }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 md:px-6 lg:px-8">
      <div className="rounded-[28px] border border-border-default bg-[linear-gradient(145deg,rgba(27,42,74,0.06),rgba(59,130,246,0.02))] px-6 py-8 shadow-lg md:px-8">
        <div className="flex flex-wrap items-center gap-3 text-caption text-text-tertiary">
          <span className="rounded-full bg-surface-secondary px-3 py-1.5">{note.subject}</span>
          <span className="rounded-full bg-surface-secondary px-3 py-1.5">{note.exam}</span>
          <span className="rounded-full bg-surface-secondary px-3 py-1.5">{note.teacherName}</span>
        </div>
        <h1 className="mt-5 max-w-3xl text-display text-text-primary">{note.title}</h1>
        <p className="mt-4 max-w-2xl text-body-lg text-text-secondary">
          This is the chapter-notes reading experience preview. The purpose here is to validate the extraction shape and the visual treatment before we move anything into Prisma.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-5">
          {note.blocks.map((block, index) => (
            <Block key={`${block.type}-${index}`} block={block} />
          ))}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border-default bg-surface-secondary px-5 py-5 shadow-sm">
            <div className="text-caption font-semibold uppercase tracking-[0.14em] text-text-tertiary mb-3">What This Shows</div>
            <div className="space-y-3 text-body text-text-secondary">
              <p>Headings, formulas, examples, definitions, and bullet-heavy revision content can all be rendered cleanly from structured JSON.</p>
              <p>The next step after visual approval is to formalize the block schema and store it per chapter.</p>
            </div>
          </div>

          <div className="rounded-2xl border border-warning/25 bg-warning-bg px-5 py-5 shadow-sm">
            <div className="text-caption font-semibold uppercase tracking-[0.14em] text-warning mb-3">Source Issues</div>
            <div className="space-y-2 text-body text-text-secondary">
              {note.sourceIssues.map((issue, index) => (
                <p key={index}>{issue}</p>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
