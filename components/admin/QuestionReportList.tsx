"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import MathText from "@/components/ui/MathText";
import { ChevronDown, ChevronUp, Check, Edit2, Save, Sparkles, Loader2 } from "lucide-react";

interface Report {
  id: string;
  issueType: string;
  description: string | null;
  createdAt: string;
  user: { name: string; email: string };
  question: {
    id: string;
    questionText: string;
    explanation1: string | null;
    explanation2: string | null;
    options: { id: string; key: string; text: string; isCorrect: boolean }[];
    chapter: { name: string; book: { name: string } };
  };
}

export default function QuestionReportList({ initialReports }: { initialReports: any[] }) {
  const [reports, setReports] = useState<Report[]>(initialReports);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setExpandedEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [bulkAiLoading, setBulkAiLoading] = useState(false);
  const [bulkProgress, setBulkProgress] = useState({ current: 0, total: 0 });
  const { toast } = useToast();

  const solveAllWithAI = async () => {
    if (reports.length === 0) return;
    
    const confirmMsg = reports.length > 50 
      ? `This will solve ${reports.length} reports in batches of 50. Continue?`
      : `This will solve all ${reports.length} reports with AI. Continue?`;
    
    if (!confirm(confirmMsg)) return;

    setBulkAiLoading(true);
    setBulkProgress({ current: 0, total: reports.length });

    const batchSize = 50;
    const batches = [];
    for (let i = 0; i < reports.length; i += batchSize) {
      batches.push(reports.slice(i, i + batchSize));
    }

    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      
      try {
        const res = await fetch("/api/admin/questions/ai-solve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reports: batch.map(r => ({
              question: r.question,
              report: { issueType: r.issueType, description: r.description }
            }))
          }),
        });

        const data = await res.json();

        if (res.ok && data.results) {
          // Update each question in the batch
          for (const result of data.results) {
            try {
              const updateRes = await fetch("/api/admin/questions/update", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  questionId: result.questionId,
                  questionText: result.questionText,
                  explanation1: result.explanation1,
                  options: result.options,
                  reportId: batch.find(r => r.question.id === result.questionId)?.id,
                }),
              });

              if (updateRes.ok) {
                successCount++;
              } else {
                failCount++;
              }
            } catch {
              failCount++;
            }
          }
        } else {
          failCount += batch.length;
        }
      } catch {
        failCount += batch.length;
      }

      setBulkProgress({ current: Math.min((i + 1) * batchSize, reports.length), total: reports.length });
    }

    setBulkAiLoading(false);

    if (successCount > 0) {
      toast(`Successfully solved ${successCount} reports!`, "success");
      // Remove solved reports from the list
      setReports(prev => prev.slice(successCount));
    }
    if (failCount > 0) {
      toast(`Failed to solve ${failCount} reports. They may need manual review.`, "error");
    }
  };

  const handleEdit = (report: Report) => {
    setEditData({ ...report.question });
    setAiAnalysis(null);
    setExpandedEditingId(report.id);
  };

  const handleAISolve = async (report: Report) => {
    setAiLoading(true);
    setAiAnalysis(null);
    try {
      const res = await fetch("/api/admin/questions/ai-solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reports: [{
            question: report.question,
            report: { issueType: report.issueType, description: report.description }
          }]
        }),
      });

      const data = await res.json();

      if (res.ok && data.results?.[0]) {
        const result = data.results[0];
        setEditData({
          id: result.questionId,
          questionText: result.questionText,
          explanation1: result.explanation1,
          options: result.options,
        });
        setAiAnalysis(result.aiAnalysis);
        setExpandedEditingId(report.id);
        toast("AI analysis complete! Review changes below.", "success");
      } else {
        toast(data.error || "AI failed to analyze", "error");
      }
    } catch (e) {
      toast("Failed to connect to AI", "error");
    } finally {
      setAiLoading(false);
    }
  };

  const handleUpdate = async (reportId: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/questions/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: editData.id,
          questionText: editData.questionText,
          explanation1: editData.explanation1,
          explanation2: editData.explanation2,
          options: editData.options,
          reportId: reportId,
        }),
      });

      if (res.ok) {
        toast("Question updated and report resolved", "success");
        setReports(reports.filter(r => r.id !== reportId));
        setExpandedEditingId(null);
        setExpandedId(null);
        setAiAnalysis(null);
      } else {
        toast("Failed to update", "error");
      }
    } catch {
      toast("Error occurred", "error");
    } finally {
      setSaving(false);
    }
  };

  const ignoreReport = async (reportId: string) => {
    setReports(reports.filter(r => r.id !== reportId));
    toast("Report dismissed", "success");
  };

  if (reports.length === 0) {
    return (
      <div className="text-center py-12 bg-surface-secondary border border-border-default rounded-xl">
        <p className="text-text-tertiary">No pending reports. Everything looks clean!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Bulk Action Header */}
      <div className="flex items-center justify-between p-4 bg-surface-secondary border border-border-default rounded-xl">
        <div>
          <p className="text-body font-semibold text-text-primary">
            {reports.length} pending report{reports.length !== 1 ? 's' : ''}
          </p>
          <p className="text-caption text-text-tertiary">
            AI will process up to 50 reports at a time
          </p>
        </div>
        
        <Button
          onClick={solveAllWithAI}
          loading={bulkAiLoading}
          className="gap-2"
        >
          <Sparkles className="h-4 w-4" />
          Solve All with AI
        </Button>
      </div>

      {/* Bulk Progress Bar */}
      {bulkAiLoading && (
        <div className="p-4 bg-accent/5 border border-accent/20 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-body-sm font-medium text-accent">
              Processing reports...
            </span>
            <span className="text-caption text-accent">
              {bulkProgress.current} / {bulkProgress.total}
            </span>
          </div>
          <div className="h-2 bg-surface-tertiary rounded-full overflow-hidden">
            <div 
              className="h-full bg-accent transition-all duration-300"
              style={{ width: `${(bulkProgress.current / bulkProgress.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {reports.map((report) => {
        const isExpanded = expandedId === report.id;
        const isEditing = editingId === report.id;

        return (
          <div key={report.id} className="bg-surface-secondary border border-border-default rounded-xl overflow-hidden">
            {/* Header */}
            <div 
              className="p-4 flex items-center justify-between cursor-pointer hover:bg-surface-hover transition-colors"
              onClick={() => { setExpandedId(isExpanded ? null : report.id); setAiAnalysis(null); }}
            >
              <div className="flex items-center gap-4">
                <Badge variant="error">{report.issueType}</Badge>
                <div className="min-w-0">
                  <p className="text-body-sm font-bold text-text-primary truncate max-w-[400px]">
                    {report.question.questionText}
                  </p>
                  <p className="text-[10px] text-text-tertiary">
                    Reported by {report.user.name} • {new Date(report.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {isExpanded ? <ChevronUp className="h-5 w-5 text-text-tertiary" /> : <ChevronDown className="h-5 w-5 text-text-tertiary" />}
            </div>

            {/* Expanded Content */}
            {isExpanded && (
              <div className="p-6 border-t border-border-default bg-surface-tertiary/30 space-y-6">
                {/* User Message */}
                <div className="bg-error-bg/20 border border-error/10 p-4 rounded-lg">
                  <p className="text-[10px] font-black uppercase text-error mb-1">User Feedback</p>
                  <p className="text-body-sm text-text-primary italic">"{report.description || "No description provided."}"</p>
                </div>

                {/* AI Analysis Result */}
                {aiAnalysis && (
                  <div className="bg-accent/5 border border-accent/20 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="h-4 w-4 text-accent" />
                      <span className="text-caption font-bold text-accent uppercase">AI Analysis</span>
                    </div>
                    <p className="text-body-sm text-text-primary">{aiAnalysis}</p>
                  </div>
                )}

                {/* Question Editor / Viewer */}
                <div className="space-y-4">
                  <div>
                    <label className="text-caption font-bold text-text-tertiary uppercase">Question Text</label>
                    {isEditing ? (
                      <textarea 
                        className="w-full mt-1 bg-surface-secondary border border-border-default rounded-lg p-3 text-body-sm"
                        value={editData.questionText}
                        onChange={(e) => setEditData({...editData, questionText: e.target.value})}
                        rows={3}
                      />
                    ) : (
                      <div className="mt-1 p-3 bg-surface-secondary border border-border-default rounded-lg">
                        <MathText text={report.question.questionText} />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(isEditing ? editData.options : report.question.options).map((opt: any, idx: number) => (
                      <div key={opt.id} className={`p-3 rounded-lg border flex items-center justify-between ${opt.isCorrect ? "bg-success/5 border-success/20" : "bg-surface-secondary border-border-default"}`}>
                        {isEditing ? (
                          <div className="flex-1 flex items-center gap-2">
                            <input 
                              type="text" 
                              className="bg-transparent text-body-sm font-medium outline-none w-full"
                              value={opt.text}
                              onChange={(e) => {
                                const newOpts = [...editData.options];
                                newOpts[idx].text = e.target.value;
                                setEditData({...editData, options: newOpts});
                              }}
                            />
                            <button 
                              onClick={() => {
                                const newOpts = editData.options.map((o: any, i: number) => ({...o, isCorrect: i === idx}));
                                setEditData({...editData, options: newOpts});
                              }}
                              className={`p-1 rounded cursor-pointer ${opt.isCorrect ? "bg-success text-white" : "bg-surface-tertiary text-text-tertiary"}`}
                            >
                              <Check className="h-3 w-3" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <span className="text-body-sm">{opt.text}</span>
                            {opt.isCorrect && <Badge variant="success" size="sm">Correct</Badge>}
                          </>
                        )}
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="text-caption font-bold text-text-tertiary uppercase">AI Explanation</label>
                    {isEditing ? (
                      <textarea 
                        className="w-full mt-1 bg-surface-secondary border border-border-default rounded-lg p-3 text-body-sm"
                        value={editData.explanation1 || ""}
                        onChange={(e) => setEditData({...editData, explanation1: e.target.value})}
                        rows={4}
                      />
                    ) : (
                      <div className="mt-1 p-3 bg-surface-secondary border border-border-default rounded-lg text-body-sm text-text-secondary">
                        {report.question.explanation1 || "No explanation provided."}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t border-border-default">
                  {isEditing ? (
                    <>
                      <Button size="sm" className="gap-2" loading={saving} onClick={() => handleUpdate(report.id)}>
                        <Save className="h-4 w-4" /> Save & Resolve
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => { setExpandedEditingId(null); setAiAnalysis(null); }}>Cancel</Button>
                    </>
                  ) : (
                    <>
                      <Button 
                        size="sm" 
                        className="gap-2" 
                        loading={aiLoading}
                        onClick={() => handleAISolve(report)}
                      >
                        <Sparkles className="h-4 w-4" /> Solve with AI
                      </Button>
                      <Button size="sm" variant="secondary" className="gap-2" onClick={() => handleEdit(report)}>
                        <Edit2 className="h-4 w-4" /> Edit Manually
                      </Button>
                      <Button size="sm" variant="ghost" className="text-text-tertiary ml-auto" onClick={() => ignoreReport(report.id)}>
                        Ignore
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}