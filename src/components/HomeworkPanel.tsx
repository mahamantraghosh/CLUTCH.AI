import React, { useState } from "react";
import { HelpCircle, Brain, BookOpen, AlertCircle, Sparkles, Check } from "lucide-react";
import { HomeworkQuery } from "../types";

export default function HomeworkPanel() {
  const [question, setQuestion] = useState("Solve the differential equation: dy/dx + 2y = e^(-x), given y(0) = 0.75");
  const [subject, setSubject] = useState("Mathematics");
  const [loading, setLoading] = useState(false);
  const [solution, setSolution] = useState<string | null>(null);

  const handleSolve = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setSolution(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: `Please solve this ${subject} question: ${question}` }],
          contextType: "homework-help"
        })
      });
      const data = await response.json();
      
      if (response.ok) {
        setSolution(data.text);
      } else {
        setSolution("Error generating homework solution: " + (data.error || "Please try again."));
      }
    } catch (err) {
      console.error(err);
      setSolution("Network error. Could not contact solver service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full grid grid-cols-1 xl:grid-cols-12 gap-6 font-sans" id="homework-tab">
      
      {/* Control / Input Panel (Left) */}
      <div className="xl:col-span-4 flex flex-col gap-4">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-500" />
          Homework Solver & Explainer
        </h3>

        <div className="neo-flat p-5 flex flex-col gap-4">
          <div>
            <label className="text-xs font-mono text-slate-500 mb-1.5 block">Select Academic Subject</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                "Mathematics",
                "Physics",
                "Chemistry",
                "Computer Science",
                "Literature",
                "History"
              ].map((subj) => (
                <button
                  key={subj}
                  onClick={() => setSubject(subj)}
                  className={`p-2.5 rounded-xl text-xs font-bold text-center transition-all ${
                    subject === subj
                      ? "neo-inset text-cyan-600"
                      : "neo-flat-sm text-slate-500 hover:text-cyan-600"
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-mono text-slate-500 mb-1.5 block">Paste or Describe Question</label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Type your question or copy-paste complicated assignments here..."
              rows={5}
              className="w-full px-4 py-3 rounded-2xl text-xs text-slate-800 placeholder-slate-400 border-0 neo-inset focus:ring-1 focus:ring-cyan-400 focus:outline-none leading-relaxed"
            />
          </div>

          <div className="text-[10px] text-slate-400 font-mono bg-white p-3 rounded-2xl shadow-sm flex items-start gap-1.5 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Provides quick bold answers first, followed by clear logical steps and brief rules for maximum survival efficiency. Powered by Gemini 3.1 Pro.</span>
          </div>

          <button
            onClick={handleSolve}
            disabled={loading || !question.trim()}
            className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-md active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Brain className="w-4 h-4 animate-spin" /> Synthesizing solution...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-yellow-300" /> Solve Instantly <span className="font-mono text-[9px] bg-indigo-500 text-indigo-100 px-1 py-0.5 rounded ml-1">PRO</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Solution Display Area (Right) */}
      <div className="xl:col-span-8 flex flex-col gap-4">
        <div className="flex-1 p-6 neo-flat flex flex-col min-h-[400px]">
          <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-4">
            <h4 className="text-xs font-bold font-mono text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Brain className="w-4 h-4 text-indigo-500" />
              Dynamic Academic Solution Outliner
            </h4>
            <span className="text-[10px] font-mono text-slate-400 bg-white px-2 py-0.5 rounded-lg shadow-sm font-bold uppercase">
              {subject} Helper
            </span>
          </div>

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2.5 text-slate-400 text-xs font-mono">
              <div className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
              <p>Analyzing mathematical structures and reasoning step-by-step...</p>
              <p className="text-[10px] text-slate-400">Rethinking equations using Gemini 3.1 Pro Intelligence</p>
            </div>
          ) : solution ? (
            <div className="flex-1 overflow-y-auto max-h-[500px] pr-2">
              <div className="p-5 bg-white rounded-2xl border border-slate-200/60 shadow-sm leading-relaxed text-sm text-slate-700 prose prose-slate">
                {solution}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center text-xs">
              <div>
                <HelpCircle className="w-10 h-10 mx-auto mb-2 opacity-30 text-indigo-400" />
                <p className="font-medium">Solver is Idle</p>
                <p className="text-[10px] mt-1 text-slate-500">Paste your differential calculus, coding bug, organic chemistry reaction, or essay prompt.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
