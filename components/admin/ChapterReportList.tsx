"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Sparkles, Loader2, ChevronDown, ChevronUp } from "lucide-react";

interface ChapterReport {
  id: string;
  issueType: string;
  description: string | null;
  createdAt: string;
  user: { name: string; email: string };
  chapter: { 
    id: string; 
    name: string; 
    book: { name: string }
  };
}

export default function ChapterReportList({ initialReports }: { initialReports: any[] }) {
  const [reports, setReports] = useState<ChapterReport[]>(initialReports);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const { toast } = useToast();

  const solveChapterWithAI = async (report: ChapterReport) => {
    if (!confirm(`Are you sure? This will attempt to fix ALL MCQs in the chapter "${report.chapter.name}" using your instructions.`)) return;

    setLoadingId(report.id);
    try {
      // 1. Fetch all questions for this chapter
      const qRes = await fetch(`/api/admin/chapters/${report.chapter.id}/questions-raw`);
      const qData = await qRes.json();
      
      if (!qRes.ok) throw new Error("Failed to fetch questions");
      const questions = qData.questions;
      
      setProgress({ current: 0, total: questions.length });

      // 2. Batch solve with AI
      const batchSize = 25;
      for (let i = 0; i < questions.length; i += batchSize) {
        const batch = questions.slice(i, i + batchSize);
        
        const aiRes = await fetch("/api/admin/questions/ai-solve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reports: batch.map((q: any) => ({
              question: q,
              report: { 
                issueType: report.issueType, 
                description: `SYSTEM INSTRUCTION: This is a bulk update for the whole chapter. Admin says: ${report.description || "Auto-check LaTeX and scientific correctness."}` 
              }
            }))
          }),
        });

        const aiData = await aiRes.json();
        if (!aiRes.ok) throw new Error(aiData.error || "AI batch failed");

        // 3. Update DB for each corrected question
        for (const result of aiData.results) {
          await fetch("/api/admin/questions/update", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              questionId: result.questionId,
              questionText: result.questionText,
              explanation1: result.explanation1,
              options: result.options,
            }),
          });
        }

        setProgress(prev => ({ ...prev, current: Math.min(i + batchSize, questions.length) }));
      }

      // 4. Mark report as resolved
      await fetch(`/api/admin/chapters/reports/${report.id}/resolve`, { method: "POST" });

      toast(`Successfully updated chapter: ${report.chapter.name}`, "success");
      setReports(reports.filter(r => r.id !== report.id));
    } catch (err: any) {
      console.error(err);
      toast(err.message || "Failed to process chapter", "error");
    } finally {
      setLoadingId(null);
      setProgress({ current: 0, total: 0 });
    }
  };

  if (reports.length === 0) {
    return (
      <div className="text-center py-8 bg-surface-secondary border border-border-default rounded-xl border-dashed">
        <p className="text-text-tertiary">No pending chapter reports.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {reports.map((report) => {
        const isExpanded = expandedId === report.id;
        const isLoading = loadingId === report.id;

        return (
          <div key={report.id} className="bg-surface-secondary border border-border-default rounded-xl overflow-hidden shadow-sm">
            <div 
              className="p-4 flex items-center justify-between cursor-pointer hover:bg-surface-hover transition-colors"
              onClick={() => setExpandedId(isExpanded ? null : report.id)}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-error/10 flex items-center justify-center text-error">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-body-sm font-black text-text-primary uppercase tracking-tight">
                    {report.chapter.book.name}
                  </p>
                  <p className="text-body font-bold text-accent">
                    {report.chapter.name}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="error">{report.issueType}</Badge>
                {isExpanded ? <ChevronUp className="h-5 w-5 text-text-tertiary" /> : <ChevronDown className="h-5 w-5 text-text-tertiary" />}
              </div>
            </div>

            {isExpanded && (
              <div className="p-6 border-t border-border-default bg-surface-tertiary/20 space-y-6">
                <div className="bg-white dark:bg-slate-900 border border-border-default p-4 rounded-lg">
                  <p className="text-[10px] font-black uppercase text-text-tertiary mb-1">Admin Instructions</p>
                  <p className="text-body-sm text-text-primary italic">"{report.description || "Perform a general quality pass and LaTeX audit."}"</p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <Button 
                    className="w-full sm:w-auto gap-2" 
                    onClick={() => solveChapterWithAI(report)}
                    loading={isLoading}
                  >
                    <Sparkles className="h-4 w-4" />
                    Solve Entire Chapter with AI
                  </Button>
                  
                  {isLoading && (
                    <div className="flex-1 w-full max-w-xs">
                      <div className="flex items-center justify-between text-[10px] font-bold text-accent mb-1 uppercase tracking-widest">
                        <span>Updating Questions...</span>
                        <span>{progress.current} / {progress.total}</span>
                      </div>
                      <div className="h-1.5 bg-surface-tertiary rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-accent transition-all duration-500" 
                          style={{ width: `${(progress.current / progress.total) * 100}%` }} 
                        />
                      </div>
                    </div>
                  )}

                  <Button 
                    variant="ghost" 
                    className="ml-auto text-text-tertiary"
                    onClick={() => setReports(reports.filter(r => r.id !== report.id))}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
