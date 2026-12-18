import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Code2,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { CircularProgress } from "../components/CircularProgress";
import { useApp } from "../context/AppContext";
import {
  MockTestDifficulty,
  MockTestQuestion,
  MockTestResult,
  MockTestTopic,
  QuestionResultItem,
  SubtopicPerformance,
} from "../types";

const MOCK_TOPICS: MockTestTopic[] = [
  "Aptitude",
  "Reasoning",
  "Verbal Ability",
  "Programming",
  "DSA",
  "DBMS",
  "Operating Systems",
  "Computer Networks",
  "SQL",
  "Web Development",
  "AI/ML",
];

const DIFFICULTIES: MockTestDifficulty[] = ["Beginner", "Intermediate", "Advanced"];
const DURATIONS = [10, 20, 30];

type TestStage = "setup" | "active" | "results";

export function MockTestCentrePage() {
  const navigate = useNavigate();
  const { mockTestResults, addMockTestResult } = useApp();

  const [topic, setTopic] = useState<MockTestTopic>("DSA");
  const [difficulty, setDifficulty] = useState<MockTestDifficulty>("Intermediate");
  const [durationMinutes, setDurationMinutes] = useState<number>(10);

  const [stage, setStage] = useState<TestStage>("setup");
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Active test state
  const [testTitle, setTestTitle] = useState("");
  const [questions, setQuestions] = useState<MockTestQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [codeAnswers, setCodeAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [activeResult, setActiveResult] = useState<MockTestResult | null>(null);

  const submitLockRef = useRef(false);

  useEffect(() => {
    if (stage !== "active") return;
    if (secondsLeft <= 0) {
      if (!submitLockRef.current) {
        void handleSubmitTest();
      }
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, secondsLeft]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleStartTest = async () => {
    setGenerating(true);
    setError(null);
    submitLockRef.current = false;

    try {
      const response = await fetch("/api/generate-mock-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, difficulty, durationMinutes }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate mock test.");
      }

      const qs: MockTestQuestion[] = data.questions || [];
      if (qs.length === 0) {
        throw new Error("No questions were generated. Please try again.");
      }

      const initialCode: Record<string, string> = {};
      qs.forEach((q) => {
        if (q.type === "coding" && q.starterCode) {
          initialCode[q.id] = q.starterCode;
        }
      });

      setTestTitle(data.title || `${topic} — ${difficulty} Assessment`);
      setQuestions(qs);
      setMcqAnswers({});
      setCodeAnswers(initialCode);
      setCurrentIdx(0);
      setSecondsLeft(durationMinutes * 60);
      setStage("active");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start mock test.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmitTest = async () => {
    if (submitLockRef.current) return;
    submitLockRef.current = true;
    setSubmitting(true);
    setError(null);

    try {
      const codingQs = questions.filter((q) => q.type === "coding");
      let codingEvaluations: Record<string, { score: number; isCorrect: boolean; feedback: string }> =
        {};

      if (codingQs.length > 0) {
        const evalRes = await fetch("/api/evaluate-mock-test", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            codingSubmissions: codingQs.map((q) => ({
              id: q.id,
              question: q.question,
              sampleSolution: q.sampleSolution,
              userAnswer: codeAnswers[q.id] || "",
            })),
          }),
        });

        if (evalRes.ok) {
          const evalData = await evalRes.json();
          (evalData.evaluations || []).forEach(
            (ev: { id: string; score: number; isCorrect: boolean; feedback: string }) => {
              codingEvaluations[ev.id] = ev;
            }
          );
        }
      }

      const details: QuestionResultItem[] = questions.map((q) => {
        if (q.type === "mcq") {
          const chosen = mcqAnswers[q.id] ?? null;
          const isCorrect = chosen !== null && chosen === q.correctOptionIndex;
          return {
            question: q,
            userMcqIndex: chosen,
            userCodeAnswer: "",
            isCorrect,
            score: isCorrect ? 100 : 0,
          };
        } else {
          const ev = codingEvaluations[q.id];
          const userAnswer = codeAnswers[q.id] || "";
          const fallbackCorrect = userAnswer.trim().length > 20;
          return {
            question: q,
            userMcqIndex: null,
            userCodeAnswer: userAnswer,
            isCorrect: ev ? ev.isCorrect : fallbackCorrect,
            score: ev ? ev.score : fallbackCorrect ? 70 : 0,
            feedback: ev?.feedback,
          };
        }
      });

      const correctCount = details.filter((d) => d.isCorrect).length;
      const percentage = Math.round((correctCount / questions.length) * 100);

      // Compute subtopic performance
      const subMap = new Map<string, { correct: number; total: number }>();
      details.forEach((d) => {
        const key = d.question.subtopic || topic;
        const curr = subMap.get(key) || { correct: 0, total: 0 };
        curr.total += 1;
        if (d.isCorrect) curr.correct += 1;
        subMap.set(key, curr);
      });

      const subtopicPerformance: SubtopicPerformance[] = Array.from(subMap.entries()).map(
        ([subtopic, counts]) => ({
          subtopic,
          correct: counts.correct,
          total: counts.total,
          percentage: Math.round((counts.correct / counts.total) * 100),
        })
      );

      const weakTopics = subtopicPerformance
        .filter((sp) => sp.percentage < 70)
        .map((sp) => sp.subtopic);

      const timeTakenSeconds = Math.max(1, durationMinutes * 60 - secondsLeft);

      const result: MockTestResult = {
        id: `mt-${Date.now()}`,
        title: testTitle,
        topic,
        difficulty,
        durationMinutes,
        timeTakenSeconds,
        score: correctCount,
        totalQuestions: questions.length,
        percentage,
        completedAt: new Date().toISOString().slice(0, 10),
        subtopicPerformance,
        weakTopics,
        details,
      };

      addMockTestResult(result);
      setActiveResult(result);
      setStage("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to evaluate test.");
      submitLockRef.current = false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetakeSameTest = () => {
    if (questions.length === 0) {
      setStage("setup");
      return;
    }
    const initialCode: Record<string, string> = {};
    questions.forEach((q) => {
      if (q.type === "coding" && q.starterCode) {
        initialCode[q.id] = q.starterCode;
      }
    });
    setMcqAnswers({});
    setCodeAnswers(initialCode);
    setCurrentIdx(0);
    setSecondsLeft(durationMinutes * 60);
    submitLockRef.current = false;
    setStage("active");
  };

  // STAGE 1: SETUP
  if (stage === "setup") {
    return (
      <div className="space-y-6">
        <section className="rounded-2xl bg-white border border-blue-100 p-6 sm:p-7 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Configure Your Mock Test
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Select a subject, difficulty, and timer duration. Gemini generates fresh MCQs and coding problems tailored to your track.
            </p>
          </div>

          {/* Topic Selection Grid */}
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-2.5">1. Choose Subject</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
              {MOCK_TOPICS.map((t) => {
                const active = topic === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold text-left transition-all cursor-pointer ${
                      active
                        ? "border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-600/25"
                        : "border-blue-100 bg-[#F8FAFF] text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty & Duration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2.5">
                2. Difficulty Level
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {DIFFICULTIES.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficulty(lvl)}
                    className={`rounded-xl border py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                      difficulty === lvl
                        ? "border-violet-600 bg-violet-600 text-white shadow-sm"
                        : "border-blue-100 bg-[#F8FAFF] text-slate-700 hover:border-blue-300"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2.5">
                3. Test Duration
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {DURATIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDurationMinutes(mins)}
                    className={`rounded-xl border py-2.5 text-xs font-semibold transition-all cursor-pointer tabular-nums ${
                      durationMinutes === mins
                        ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                        : "border-blue-100 bg-[#F8FAFF] text-slate-700 hover:border-blue-300"
                    }`}
                  >
                    {mins} Minutes
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-blue-50">
            <div className="text-xs text-slate-500">
              Selected: <span className="font-semibold text-slate-800">{topic}</span> ·{" "}
              <span className="font-semibold text-slate-800">{difficulty}</span> ·{" "}
              <span className="font-semibold text-slate-800 tabular-nums">
                {durationMinutes} min
              </span>{" "}
              ({durationMinutes === 30 ? 10 : durationMinutes === 20 ? 8 : 6} questions)
            </div>

            <button
              type="button"
              disabled={generating}
              onClick={handleStartTest}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 hover:from-blue-700 hover:to-violet-700 disabled:opacity-60 transition-all cursor-pointer"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Generating Test with Gemini...</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>Start Mock Test</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Past Mock Test Results */}
        <section className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-slate-900">
              Recent Mock Test Attempts
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">
              {mockTestResults.length} completed
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-blue-100 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pr-4">Test Title</th>
                  <th className="py-2.5 pr-4">Topic</th>
                  <th className="py-2.5 pr-4">Level</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {mockTestResults.map((res) => (
                  <tr
                    key={res.id}
                    onClick={() => {
                      if (res.details && res.details.length > 0) {
                        setActiveResult(res);
                        setQuestions(res.details.map((d) => d.question));
                        setStage("results");
                      }
                    }}
                    className={
                      res.details && res.details.length > 0
                        ? "hover:bg-blue-50/50 cursor-pointer transition-colors"
                        : ""
                    }
                  >
                    <td className="py-3 pr-4 font-semibold text-slate-900">{res.title}</td>
                    <td className="py-3 pr-4 text-slate-600">{res.topic}</td>
                    <td className="py-3 pr-4 text-slate-600">{res.difficulty}</td>
                    <td className="py-3 pr-4 text-slate-500 tabular-nums">{res.completedAt}</td>
                    <td className="py-3 text-right font-mono font-bold text-blue-700 tabular-nums">
                      {res.percentage}% ({res.score}/{res.totalQuestions})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  // STAGE 2: ACTIVE TEST
  if (stage === "active") {
    const activeQ = questions[currentIdx];
    const isAnswered = (q: MockTestQuestion) =>
      q.type === "mcq"
        ? mcqAnswers[q.id] !== undefined
        : Boolean(codeAnswers[q.id] && codeAnswers[q.id].trim().length > 0);

    return (
      <div className="space-y-6">
        {/* Top Timer Bar */}
        <div className="rounded-2xl bg-white border border-blue-100 p-4 sm:px-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-blue-600">
              {topic} · {difficulty}
            </div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
              {testTitle}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-sm font-bold tabular-nums ${
                secondsLeft < 60
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-blue-200 bg-blue-50 text-blue-800"
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>{formatTime(secondsLeft)}</span>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitTest}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:from-blue-700 hover:to-violet-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Evaluating...</span>
                </>
              ) : (
                <span>Submit Test</span>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Question Card */}
          <div className="lg:col-span-8 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-blue-50">
              <span className="text-xs font-semibold text-blue-700 tabular-nums">
                Question {currentIdx + 1} of {questions.length} · {activeQ.subtopic}
              </span>
              <span className="text-xs font-semibold text-violet-700 uppercase">
                {activeQ.type === "coding" ? "Coding Challenge" : "Multiple Choice"}
              </span>
            </div>

            <p className="text-base font-medium text-slate-900 leading-relaxed whitespace-pre-wrap">
              {activeQ.question}
            </p>

            {activeQ.type === "mcq" ? (
              <div className="space-y-3">
                {activeQ.options.map((opt, optIdx) => {
                  const selected = mcqAnswers[activeQ.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setMcqAnswers((prev) => ({ ...prev, [activeQ.id]: optIdx }))
                      }
                      className={`w-full flex items-center gap-3 rounded-xl border p-4 text-left text-sm transition-all cursor-pointer ${
                        selected
                          ? "border-blue-600 bg-blue-50/80 text-slate-900 ring-2 ring-blue-500/20"
                          : "border-blue-100 bg-[#F8FAFF] text-slate-700 hover:border-blue-300"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                          selected
                            ? "bg-blue-600 text-white"
                            : "bg-white border border-blue-200 text-slate-600"
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Code2 className="h-4 w-4 text-blue-600" />
                  <span>Write your code or SQL solution below</span>
                </div>
                <textarea
                  rows={10}
                  value={codeAnswers[activeQ.id] ?? ""}
                  onChange={(e) =>
                    setCodeAnswers((prev) => ({ ...prev, [activeQ.id]: e.target.value }))
                  }
                  placeholder="Write your solution here..."
                  className="w-full rounded-xl border border-blue-200 bg-[#0B1530] p-4 font-mono text-xs sm:text-sm text-blue-50 focus:border-blue-400 focus:outline-none"
                />
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-blue-50">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  Next Question
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitTest}
                  className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {submitting ? "Evaluating..." : "Finish & Submit"}
                </button>
              )}
            </div>
          </div>

          {/* Question Palette */}
          <div className="lg:col-span-4 rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
            <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
              Question Navigator
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const answered = isAnswered(q);
                const current = idx === currentIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-10 rounded-xl font-mono text-xs font-bold tabular-nums transition-all cursor-pointer ${
                      current
                        ? "bg-blue-600 text-white ring-2 ring-blue-300"
                        : answered
                          ? "bg-emerald-50 border border-emerald-300 text-emerald-700"
                          : "bg-[#F8FAFF] border border-blue-100 text-slate-600 hover:border-blue-300"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-blue-50 text-xs text-slate-500 flex justify-between">
              <span>Answered: {questions.filter(isAnswered).length}</span>
              <span>Remaining: {questions.length - questions.filter(isAnswered).length}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // STAGE 3: RESULTS
  if (!activeResult) return null;

  return (
    <div className="space-y-6">
      {/* Top Score & Performance Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-4 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col items-center justify-center text-center">
          <div className="text-xs font-semibold text-blue-600 mb-1">
            {activeResult.topic} · {activeResult.difficulty}
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
            Assessment Score
          </h2>
          <CircularProgress
            value={activeResult.percentage}
            size={156}
            strokeWidth={13}
            label={`${activeResult.score}/${activeResult.totalQuestions} Correct`}
          />
          <div className="mt-5 flex flex-wrap justify-center gap-2.5 w-full">
            <button
              type="button"
              onClick={handleRetakeSameTest}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retake Test</span>
            </button>
            <button
              type="button"
              onClick={() => setStage("setup")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>New Topic Test</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-8 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Topic-Wise Performance
              </h3>
              <p className="text-xs text-slate-500">
                Completed in {Math.floor(activeResult.timeTakenSeconds / 60)}m{" "}
                {activeResult.timeTakenSeconds % 60}s
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {activeResult.subtopicPerformance.map((sp) => (
              <div key={sp.subtopic} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-800">{sp.subtopic}</span>
                  <span className="font-mono text-slate-700 tabular-nums">
                    {sp.correct}/{sp.total} ({sp.percentage}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-blue-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      sp.percentage >= 70
                        ? "bg-gradient-to-r from-blue-600 to-violet-600"
                        : "bg-amber-500"
                    }`}
                    style={{ width: `${sp.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Weak Topic Identification */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-4.5 w-4.5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs">
                <div className="font-bold text-amber-900">Weak Topic Identification</div>
                <div className="text-amber-800 mt-0.5">
                  {activeResult.weakTopics.length > 0
                    ? `Focus revision on: ${activeResult.weakTopics.join(", ")}`
                    : "No weak subtopics flagged — strong performance across every topic tested!"}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate("/roadmap")}
              className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 shrink-0 cursor-pointer"
            >
              Review Roadmap
            </button>
          </div>
        </div>
      </section>

      {/* Answer Key & Explanations */}
      <section className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] space-y-4">
        <h3 className="font-display text-lg font-bold text-slate-900">
          Detailed Answers & Explanations
        </h3>

        <div className="space-y-4">
          {activeResult.details.map((item, idx) => (
            <div
              key={item.question.id}
              className={`rounded-xl border p-5 ${
                item.isCorrect
                  ? "border-emerald-200 bg-emerald-50/30"
                  : "border-rose-200 bg-rose-50/30"
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="font-display text-sm font-bold text-slate-900">
                  Q{idx + 1}. {item.question.question}
                </div>
                {item.isCorrect ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                    Correct
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 shrink-0">
                    <XCircle className="h-4 w-4" />
                    Needs Review
                  </span>
                )}
              </div>

              {item.question.type === "mcq" ? (
                <div className="text-xs space-y-1 mb-3">
                  <div>
                    <span className="font-semibold text-slate-600">Your answer: </span>
                    <span className="text-slate-900">
                      {item.userMcqIndex !== null
                        ? item.question.options[item.userMcqIndex]
                        : "Not answered"}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-emerald-700">Correct answer: </span>
                    <span className="text-slate-900 font-medium">
                      {item.question.options[item.question.correctOptionIndex]}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 mb-3 text-xs">
                  {item.feedback && (
                    <div className="rounded-lg bg-white border border-blue-100 p-2.5 text-slate-700">
                      <span className="font-semibold text-blue-700">AI Evaluation: </span>
                      {item.feedback}
                    </div>
                  )}
                  <div className="rounded-lg bg-[#0B1530] p-3 font-mono text-blue-100 overflow-x-auto whitespace-pre-wrap">
                    <div className="text-[11px] text-blue-300 mb-1">Reference Solution:</div>
                    {item.question.sampleSolution}
                  </div>
                </div>
              )}

              <div className="rounded-lg bg-white/90 border border-blue-100 p-3 text-xs text-slate-700 leading-relaxed">
                <span className="font-semibold text-slate-900">Explanation: </span>
                {item.question.explanation}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
