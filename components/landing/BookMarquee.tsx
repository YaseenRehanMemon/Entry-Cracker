"use client";

import { BookOpen } from "lucide-react";

interface BookItem {
  id: string;
  name: string;
  exam: string;
  mcqs: number;
}

interface BookMarqueeProps {
  books: BookItem[];
}

export default function BookMarquee({ books }: BookMarqueeProps) {
  if (!books || books.length === 0) return null;

  // Duplicate the array to create a seamless loop
  const list = [...books, ...books];

  return (
    <div className="w-full py-16 bg-gradient-to-b from-surface-tertiary/30 to-transparent border-y border-border-default/50">
      <div className="max-w-7xl mx-auto px-6 mb-8">
        <div className="flex items-center justify-center gap-3">
          <BookOpen className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <span className="text-sm font-bold uppercase tracking-[0.15em] text-indigo-600 dark:text-indigo-400">
            Available Prep Books ({books.length})
          </span>
        </div>
      </div>
      
      <div className="relative overflow-hidden">
        <div className="animate-marquee flex gap-4 px-4">
          {list.map((book, i) => (
            <div
              key={`${book.id}-${i}`}
              className="w-52 flex-shrink-0 group"
            >
              <div className="h-full p-5 rounded-2xl bg-surface-secondary border border-border-default dark:bg-gradient-to-b dark:from-slate-800/60 dark:to-slate-800/30 dark:border-slate-700/50 hover:border-indigo-500/30 transition-all duration-300 hover:shadow-[0_0_30px_rgba(99,102,241,0.1)]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-md">
                    {book.exam}
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-text-primary group-hover:text-indigo-600 dark:group-hover:text-white transition-colors leading-snug mb-2 line-clamp-2">
                  {book.name}
                </h4>
                <p className="text-xs text-text-tertiary">{book.mcqs.toLocaleString()} MCQs</p>
              </div>
            </div>
          ))}
        </div>
        
        {/* Gradients to fade edges */}
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-surface-primary to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-surface-primary to-transparent z-10 pointer-events-none" />
      </div>
    </div>
  );
}
