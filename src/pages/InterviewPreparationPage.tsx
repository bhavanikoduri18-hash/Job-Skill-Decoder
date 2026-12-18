import React, { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  FileText,
  Lightbulb,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { CircularProgress } from "../components/CircularProgress";
import { useApp } from "../context/AppContext";
import { CAREER_PATHS } from "../data/careers";
import { InterviewMode, InterviewReport, InterviewTurn } from "../types";

const INTERVIEW_MODES: Array<{
  mode: InterviewMode;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    mode: "HR Interview",
    description: "Behavioral STAR responses, leadership, teamwork, and career motivation.",
    icon: UserCheck,
  },
  {
    mode: "Technical Interview",
    description: "Core CS concepts, system architecture, APIs, databases, and trade-offs.",
    icon: Briefcase,
  },
  {
    mode: "Coding Interview",
    description: "Algorithmic thinking, data structures, edge cases, and time complexity.",
    icon: Code2,
  },
  {
    mode: "Project Explanation Interview",
    description: "Defend your architecture decisions, debugging stories, and project impact.",
    icon: FileText,
  },
];

type InterviewStage = "setup" | "session" | "report";
const TOTAL_QUESTIONS = 5;

export function InterviewPreparationPage() {
  const { profile, interviewReports, addInterviewReport } = useApp();

  const [selectedMode, setSelectedMode] = useState<InterviewMode>("Technical Interview");
  const [targetRole, setTargetRole] = useState(profile.careerGoal);
  const [focusTopic, setFocusTopic] = useState("");
  const [stage, setStage] = useState<InterviewStage>("setup");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live interview state
  const [questionNumber, setQuestionNumber] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [currentCategory, setCurrentCategory] = useState("");
  const [currentTip, setCurrentTip] = useState("");
  const [greeting, setGreeting] = useState("");
  const [userAnswer, setUserAnswer] = useState("");
  const [turns, setTurns] = useState<InterviewTurn[]>([]);

  // Feedback shown after evaluating current turn
  const [latestEvaluation, setLatestEvaluation] = useState<{
    turn: InterviewTurn;
    followUpQuestion: string;
    followUpCategory: string;
  } | null>(null);

  const [activeReport, setActiveReport] = useState<InterviewReport | null>(null);

  const handleStartInterview = async () => {
    setLoading(true);
    setError(null);
    setTurns([]);
    setLatestEvaluation(null);
    setUserAnswer("");

    try {
      const response = await fetch("/api/interview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: selectedMode,
          targetRole,
          focusTopic: focusTopic.trim() || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to start interview session.");
      }

      setGreeting(data.greeting || "");
      setCurrentQuestion(data.question);
      setCurrentCategory(data.questionCategory || selectedMode);
      setCurrentTip(data.tip || "");
      setQuestionNumber(1);
      setStage("session");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start AI interviewer.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAnswer.trim()) {
      setError("Please type your answer before submitting.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/interview/turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: selectedMode,
          targetRole,
          currentQuestion,
          userAnswer: userAnswer.trim(),
          history: turns.map((t) => ({
            question: t.question,
            answer: t.answer,
            score: t.score,
          })),
          questionNumber,
          totalQuestions: TOTAL_QUESTIONS,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to evaluate your answer.");
      }

      const completedTurn: InterviewTurn = {
        questionNumber,
        questionCategory: currentCategory,
        question: currentQuestion,
        answer: userAnswer.trim(),
        score: data.score ?? 75,
        feedback: data.feedback || "",
        strengths: data.strengths || [],
        weaknesses: data.weaknesses || [],
        improvedAnswer: data.improvedAnswer || "",
      };

      setTurns((prev) => [...prev, completedTurn]);
      setLatestEvaluation({
        turn: completedTurn,
        followUpQuestion: data.followUpQuestion || "",
        followUpCategory: data.followUpCategory || selectedMode,
      });
      setUserAnswer("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not evaluate answer.");
    } finally {
      setLoading(false);
    }
  };

  const handleNextQuestion = () => {
    if (!latestEvaluation) return;
    setCurrentQuestion(latestEvaluation.followUpQuestion);
    setCurrentCategory(latestEvaluation.followUpCategory);
    setCurrentTip("");
    setGreeting("");
    setQuestionNumber((n) => n + 1);
    setLatestEvaluation(null);
  };

  const handleGenerateReport = async () => {
    if (turns.length === 0) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/interview/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: selectedMode,
          targetRole,
          turns,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate interview report.");
      }

      const report: InterviewReport = {
        id: `int-${Date.now()}`,
        mode: selectedMode,
        targetRole,
        completedAt: new Date().toISOString().slice(0, 10),
        overallScore: data.overallScore ?? 78,
        readinessVerdict: data.readinessVerdict || "Progressing Well",
        communicationScore: data.communicationScore ?? 80,
        technicalAccuracyScore: data.technicalAccuracyScore ?? 76,
        problemSolvingScore: data.problemSolvingScore ?? 77,
        executiveSummary: data.executiveSummary || "",
        topStrengths: data.topStrengths || [],
        priorityImprovements: data.priorityImprovements || [],
        actionPlan: data.actionPlan || [],
        turns,
      };

      addInterviewReport(report);
      setActiveReport(report);
      setStage("report");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate final report.");
    } finally {
      setLoading(false);
    }
  };

  // STAGE 1: SETUP
  if (stage === "setup") {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* 4 Practice Modes */}
          <div className="xl:col-span-8 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Choose Interview Practice Mode
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Our AI interviewer asks one question at a time, evaluates your answer, suggests a stronger response, and generates a final debrief report.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {INTERVIEW_MODES.map((item) => {
                const Icon = item.icon;
                const active = selectedMode === item.mode;
                return (
                  <button
                    key={item.mode}
                    type="button"
                    onClick={() => setSelectedMode(item.mode)}
                    className={`rounded-2xl border p-5 text-left transition-all cursor-pointer ${
                      active
                        ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20"
                        : "border-blue-100 bg-[#F8FAFF] hover:border-blue-300"
                    }`}
                  >
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center mb-3 ${
                        active
                          ? "bg-gradient-to-br from-blue-600 to-violet-600 text-white"
                          : "bg-white border border-blue-100 text-blue-600"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="font-display text-base font-bold text-slate-900">
                      {item.mode}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label htmlFor="int-role" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Target Role
                </label>
                <select
                  id="int-role"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                >
                  {CAREER_PATHS.map((c) => (
                    <option key={c.slug} value={c.title}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="int-focus" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {selectedMode === "Project Explanation Interview"
                    ? "Project Name / Stack (Optional)"
                    : "Focus Topic (Optional)"}
                </label>
                <input
                  id="int-focus"
                  type="text"
                  value={focusTopic}
                  onChange={(e) => setFocusTopic(e.target.value)}
                  placeholder={
                    selectedMode === "Project Explanation Interview"
                      ? "e.g. SaaS Task Manager in React & Node.js"
                      : "e.g. React Hooks, SQL Joins, Graph Traversal"
                  }
                  className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={handleStartInterview}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 hover:from-blue-700 hover:to-violet-700 disabled:opacity-60 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Starting Interviewer...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Start {selectedMode}</span>
                </>
              )}
            </button>
          </div>

          {/* Right Coaching Overview & Past Reports */}
          <div className="xl:col-span-4 space-y-6">
            <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
              <h3 className="font-display text-base font-bold text-slate-900 mb-3">
                How Live Coaching Works
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <span>Asks 1 targeted question at a time</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <span>Evaluates clarity, depth, and accuracy</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <span>Shows strengths, gaps & model improved answer</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <span>Builds a full end-of-session performance report</span>
                </li>
              </ul>
            </div>

            {interviewReports.length > 0 && (
              <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
                <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
                  Past Interview Reports
                </h3>
                <div className="space-y-2.5">
                  {interviewReports.slice(0, 4).map((rep) => (
                    <button
                      key={rep.id}
                      type="button"
                      onClick={() => {
                        setActiveReport(rep);
                        setStage("report");
                      }}
                      className="w-full flex items-center justify-between rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2.5 text-left hover:bg-blue-50 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">{rep.mode}</div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {rep.targetRole} · {rep.completedAt}
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-violet-700 tabular-nums shrink-0">
                        {rep.overallScore}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // STAGE 2: LIVE SESSION
  if (stage === "session") {
    const canFinishEarly = turns.length >= 1;
    const isFinalQuestionDone =
      latestEvaluation !== null &&
      (questionNumber >= TOTAL_QUESTIONS || !latestEvaluation.followUpQuestion);

    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Session Status Bar */}
        <div className="rounded-2xl bg-white border border-blue-100 p-4 sm:px-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-blue-600">
              {selectedMode} · {targetRole}
            </div>
            <div className="font-display text-base font-bold text-slate-900 tabular-nums">
              Question {questionNumber} of {TOTAL_QUESTIONS} · {currentCategory}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {canFinishEarly && (
              <button
                type="button"
                disabled={loading}
                onClick={handleGenerateReport}
                className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-100 cursor-pointer"
              >
                Finish & View Report
              </button>
            )}
            <button
              type="button"
              onClick={() => setStage("setup")}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>

        {/* Question Card */}
        <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] space-y-4">
          {greeting && <p className="text-xs text-slate-500 italic">{greeting}</p>}
          <div className="flex items-start gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center shrink-0">
              <MessageSquare className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1">AI Interviewer</div>
              <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                {currentQuestion}
              </h2>
            </div>
          </div>

          {currentTip && !latestEvaluation && (
            <div className="rounded-xl bg-blue-50/70 border border-blue-100 px-4 py-2.5 text-xs text-blue-800 flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-blue-600 shrink-0" />
              <span>Tip: {currentTip}</span>
            </div>
          )}

          {/* Answer Input OR Evaluation Feedback */}
          {!latestEvaluation ? (
            <form onSubmit={handleSubmitAnswer} className="space-y-4 pt-2">
              <textarea
                rows={selectedMode === "Coding Interview" ? 9 : 6}
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder={
                  selectedMode === "Coding Interview"
                    ? "Explain your approach, write clean code, and note time/space complexity..."
                    : "Type your interview response here as you would speak it..."
                }
                className={`w-full rounded-xl border border-blue-100 p-4 text-sm focus:border-blue-500 focus:outline-none ${
                  selectedMode === "Coding Interview"
                    ? "bg-[#0B1530] text-blue-50 font-mono"
                    : "bg-[#F8FAFF] text-slate-900 focus:bg-white"
                }`}
              />

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-violet-700 disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Evaluating Answer...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Submit Answer</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 pt-3 border-t border-blue-50">
              {/* Your Submitted Answer */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700">
                <div className="font-semibold text-slate-900 mb-1">Your Answer:</div>
                <p className="whitespace-pre-wrap">{latestEvaluation.turn.answer}</p>
              </div>

              {/* Evaluation Score & Feedback */}
              <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-900">AI Evaluation Feedback</span>
                  <span className="font-mono text-sm font-bold text-blue-700 tabular-nums">
                    Score: {latestEvaluation.turn.score}/100
                  </span>
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {latestEvaluation.turn.feedback}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl bg-white border border-emerald-200 p-3.5">
                    <div className="text-xs font-bold text-emerald-700 mb-1.5">Strengths</div>
                    <ul className="space-y-1 text-xs text-slate-700">
                      {latestEvaluation.turn.strengths.map((s, i) => (
                        <li key={i}>• {s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-white border border-amber-200 p-3.5">
                    <div className="text-xs font-bold text-amber-700 mb-1.5">Areas to Improve</div>
                    <ul className="space-y-1 text-xs text-slate-700">
                      {latestEvaluation.turn.weaknesses.map((w, i) => (
                        <li key={i}>• {w}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-violet-200 p-3.5">
                  <div className="text-xs font-bold text-violet-700 mb-1">
                    Suggested Improved Answer
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {latestEvaluation.turn.improvedAnswer}
                  </p>
                </div>
              </div>

              {/* Continue or Finish */}
              <div className="flex justify-end gap-3">
                {!isFinalQuestionDone ? (
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                  >
                    <span>Next Follow-Up Question</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleGenerateReport}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Generating Report...</span>
                      </>
                    ) : (
                      <>
                        <Award className="h-4 w-4" />
                        <span>Generate Final Interview Report</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // STAGE 3: FINAL PERFORMANCE REPORT
  if (!activeReport) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-blue-600">
            {activeReport.mode} · {activeReport.targetRole}
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Final Interview Performance Report
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setStage("setup")}
          className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          Start Another Practice Session
        </button>
      </div>

      {/* Overall Verdict + Subscores */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-4 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col items-center justify-center text-center">
          <CircularProgress
            value={activeReport.overallScore}
            size={156}
            strokeWidth={13}
            label="Overall"
            sublabel={activeReport.readinessVerdict}
          />
        </div>

        <div className="lg:col-span-8 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] space-y-4">
          <p className="text-sm text-slate-700 leading-relaxed">{activeReport.executiveSummary}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {[
              { label: "Communication", score: activeReport.communicationScore },
              { label: "Technical Accuracy", score: activeReport.technicalAccuracyScore },
              { label: "Problem Solving", score: activeReport.problemSolvingScore },
            ].map((metric) => (
              <div key={metric.label} className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-3.5">
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                  <span>{metric.label}</span>
                  <span className="font-mono text-blue-700 tabular-nums">{metric.score}%</span>
                </div>
                <div className="h-2 rounded-full bg-blue-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                    style={{ width: `${metric.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Strengths, Improvements, Action Plan */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <h3 className="font-display text-sm font-bold text-emerald-700 mb-3">Top Strengths</h3>
          <ul className="space-y-2 text-xs text-slate-700">
            {activeReport.topStrengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <h3 className="font-display text-sm font-bold text-amber-700 mb-3">
            Priority Improvements
          </h3>
          <ul className="space-y-2 text-xs text-slate-700">
            {activeReport.priorityImprovements.map((imp, i) => (
              <li key={i}>• {imp}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <h3 className="font-display text-sm font-bold text-blue-700 mb-3">
            Recommended Action Plan
          </h3>
          <ul className="space-y-2 text-xs text-slate-700">
            {activeReport.actionPlan.map((step, i) => (
              <li key={i}>
                <span className="font-mono font-semibold text-blue-600 mr-1.5">0{i + 1}.</span>
                {step}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
