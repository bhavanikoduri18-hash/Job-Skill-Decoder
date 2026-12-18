import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  Map,
  TrendingUp,
} from "lucide-react";
import { CircularProgress } from "../components/CircularProgress";
import { useApp } from "../context/AppContext";
import { SKILL_CATEGORIES } from "../data/careers";

export function LearningProgressPage() {
  const navigate = useNavigate();
  const { skills, roadmap, mockTestResults, interviewReports, jobAnalyses, metrics } = useApp();

  const categoryStats = SKILL_CATEGORIES.map((category) => {
    const inCat = skills.filter((s) => s.category === category);
    const mastered = inCat.filter((s) => s.status === "Mastered").length;
    return {
      category,
      total: inCat.length,
      mastered,
      pct: inCat.length > 0 ? Math.round((mastered / inCat.length) * 100) : 0,
    };
  });

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="text-xs font-medium text-slate-500">Overall Job Readiness</div>
          <div className="font-display text-3xl font-bold text-slate-900 mt-1 tabular-nums">
            {metrics.readinessScore}%
          </div>
          <div className="text-xs text-blue-600 mt-1">Composite readiness index</div>
        </div>

        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="text-xs font-medium text-slate-500">Roadmap Milestones</div>
          <div className="font-display text-3xl font-bold text-blue-600 mt-1 tabular-nums">
            {metrics.completedTopics}/{metrics.totalTopics}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {metrics.roadmapProgress}% of {roadmap.careerGoal}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="text-xs font-medium text-slate-500">Skills Mastered / Logged</div>
          <div className="font-display text-3xl font-bold text-violet-600 mt-1 tabular-nums">
            {metrics.masteredSkillsCount}/{skills.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Across {SKILL_CATEGORIES.length} categories</div>
        </div>

        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="text-xs font-medium text-slate-500">Mock & Interview Avg</div>
          <div className="font-display text-3xl font-bold text-emerald-600 mt-1 tabular-nums">
            {metrics.avgMockScore}%
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {mockTestResults.length} tests · {interviewReports.length} interviews
          </div>
        </div>
      </section>

      {/* Main Progress Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Roadmap Step Progress */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Map className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Roadmap Progress by Step
                </h2>
                <p className="text-xs text-slate-500">{roadmap.careerGoal}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate("/roadmap")}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Update Topics</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {roadmap.steps.map((step) => {
              const done = step.topics.filter((t) => t.completed).length;
              const total = step.topics.length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;

              return (
                <div key={step.stepNumber} className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-4">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-blue-600">
                        Step 0{step.stepNumber} · {step.estimatedDuration}
                      </span>
                      <div className="font-display text-sm font-bold text-slate-900 truncate">
                        {step.title}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-800 tabular-nums shrink-0">
                      {done}/{total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-blue-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Circular Readiness & Category Coverage */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Roadmap Completion
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-[200px]">
                Complete topics inside Learning Roadmap to boost your readiness score.
              </p>
              <button
                type="button"
                onClick={() => navigate("/roadmap")}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <span>Continue Learning</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <CircularProgress value={metrics.roadmapProgress} size={128} strokeWidth={11} label="Done" />
          </div>

          <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-blue-600" />
                <h3 className="font-display text-base font-bold text-slate-900">
                  Skill Category Coverage
                </h3>
              </div>
              <button
                type="button"
                onClick={() => navigate("/portfolio")}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Portfolio
              </button>
            </div>

            <div className="space-y-3">
              {categoryStats.map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{cat.category}</span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      {cat.total} skills ({cat.mastered} mastered)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-blue-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${Math.min(100, cat.total * 25)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Assessment & Analysis History */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mock Test Progress */}
        <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4.5 w-4.5 text-indigo-600" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Mock Test Score History
              </h3>
            </div>
            <button
              type="button"
              onClick={() => navigate("/mock-tests")}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              Take Test
            </button>
          </div>

          {mockTestResults.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No mock tests recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {mockTestResults.slice(0, 6).map((res) => (
                <div
                  key={res.id}
                  className="flex items-center justify-between rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{res.topic}</div>
                    <div className="text-xs text-slate-500">
                      {res.difficulty} · {res.completedAt}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-display text-base font-bold text-blue-700 tabular-nums">
                      {res.percentage}%
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      {res.score}/{res.totalQuestions}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Interview & JD History */}
        <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="h-4.5 w-4.5 text-violet-600" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Interviews & Decoded Jobs
              </h3>
            </div>
            <button
              type="button"
              onClick={() => navigate("/interview")}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              Practice Interview
            </button>
          </div>

          <div className="space-y-3">
            {interviewReports.slice(0, 3).map((rep) => (
              <div
                key={rep.id}
                className="flex items-center justify-between rounded-xl border border-violet-100 bg-violet-50/40 px-4 py-3 text-sm"
              >
                <div>
                  <div className="font-semibold text-slate-900">{rep.mode}</div>
                  <div className="text-xs text-slate-500">
                    {rep.targetRole} · {rep.completedAt}
                  </div>
                </div>
                <span className="font-display text-base font-bold text-violet-700 tabular-nums">
                  {rep.overallScore}%
                </span>
              </div>
            ))}

            {jobAnalyses.slice(0, 3).map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => navigate(`/analyze/results/${job.id}`)}
                className="w-full flex items-center justify-between rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-3 text-left text-sm hover:bg-blue-50 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">{job.jobTitle}</div>
                  <div className="text-xs text-slate-500">
                    {job.companyName} · {job.createdAt}
                  </div>
                </div>
                <span className="font-display text-base font-bold text-blue-700 tabular-nums shrink-0">
                  {job.result.readinessScore}%
                </span>
              </button>
            ))}

            {interviewReports.length === 0 && jobAnalyses.length === 0 && (
              <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-4 text-xs text-slate-600 flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                <span>
                  Complete an AI Interview session or Analyze a Job Description to see your detailed history here.
                </span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
