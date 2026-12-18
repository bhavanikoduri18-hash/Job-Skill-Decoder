import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileSearch,
  Layers,
  Lightbulb,
  Map,
  MessageSquare,
  Target,
  TrendingUp,
} from "lucide-react";
import { CircularProgress } from "../components/CircularProgress";
import { useApp } from "../context/AppContext";
import { CAREER_PATHS } from "../data/careers";

export function HomeDashboardPage() {
  const navigate = useNavigate();
  const {
    profile,
    skills,
    jobAnalyses,
    roadmap,
    mockTestResults,
    interviewReports,
    metrics,
  } = useApp();

  const targetCareer =
    CAREER_PATHS.find((c) => c.title.toLowerCase() === profile.careerGoal.toLowerCase()) ||
    CAREER_PATHS[1];

  const latestAnalysis = jobAnalyses[0] || null;

  // Compute skill gap against either latest job analysis or target career path
  const portfolioNames = new Set(skills.map((s) => s.name.toLowerCase()));
  const targetRequired = latestAnalysis
    ? latestAnalysis.result.importantSkills.slice(0, 6)
    : targetCareer.requiredSkills.slice(0, 6);

  const matchedPreview = latestAnalysis
    ? latestAnalysis.result.matchedSkills.slice(0, 4)
    : targetRequired.filter((req) =>
        Array.from(portfolioNames).some(
          (p) => p.includes(req.toLowerCase()) || req.toLowerCase().includes(p)
        )
      );

  const missingPreview = latestAnalysis
    ? latestAnalysis.result.missingSkills.slice(0, 4)
    : targetRequired.filter(
        (req) =>
          !Array.from(portfolioNames).some(
            (p) => p.includes(req.toLowerCase()) || req.toLowerCase().includes(p)
          )
      );

  const nextRoadmapStep =
    roadmap.steps.find((step) => step.topics.some((t) => !t.completed)) || roadmap.steps[0];

  const recentTests = mockTestResults.slice(0, 4);

  const insights = [
    latestAnalysis
      ? `Latest JD decoded: ${latestAnalysis.jobTitle} (${latestAnalysis.result.readinessScore}% match).`
      : `Targeting ${profile.careerGoal} — ${skills.length} skills active in your portfolio.`,
    `Roadmap progress: ${metrics.completedTopics} of ${metrics.totalTopics} milestones completed (${metrics.roadmapProgress}%).`,
    mockTestResults.length > 0
      ? `Mock test average is ${metrics.avgMockScore}% across ${mockTestResults.length} completed assessments.`
      : `Take your first timed mock test to benchmark your technical fundamentals.`,
    interviewReports.length > 0
      ? `Completed ${interviewReports.length} AI interview session(s) with an average score of ${metrics.avgInterviewScore}%.`
      : `Try the 4-mode AI Interview Coach for live evaluation and feedback.`,
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Job Readiness Score */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-8 rounded-2xl bg-gradient-to-br from-[#0B1530] via-[#132554] to-[#1D4ED8] text-white p-6 sm:p-8 shadow-lg shadow-blue-900/15 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-blue-200 tracking-wide mb-2">
              Career Workspace · Target Goal: {profile.careerGoal}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Welcome back, {profile.name.split(" ")[0]}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-blue-100/90 max-w-2xl leading-relaxed">
              Decode target job descriptions, close your highest-impact skill gaps, and build interview confidence with adaptive tests and AI feedback.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="mt-6 pt-6 border-t border-white/15">
            <div className="text-xs font-semibold text-blue-200 mb-3">Quick Actions</div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => navigate("/analyze")}
                className="inline-flex items-center gap-2 rounded-xl bg-white text-[#0B1530] px-4 py-2.5 text-xs font-semibold shadow-sm hover:bg-blue-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileSearch className="h-3.5 w-3.5 text-blue-600" />
                <span>Analyze a Job</span>
              </button>
              <button
                type="button"
                onClick={() => navigate("/mock-tests")}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:from-blue-600 hover:to-violet-700 transition-all cursor-pointer whitespace-nowrap"
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                <span>Take a Mock Test</span>
              </button>
              <button
                type="button"
                onClick={() => navigate("/interview")}
                className="inline-flex items-center gap-2 rounded-xl bg-white/12 border border-white/20 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Start Interview Practice</span>
              </button>
              <button
                type="button"
                onClick={() => navigate("/careers")}
                className="inline-flex items-center gap-2 rounded-xl bg-white/12 border border-white/20 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Explore Career Paths</span>
              </button>
              <button
                type="button"
                onClick={() => navigate("/roadmap")}
                className="inline-flex items-center gap-2 rounded-xl bg-white/12 border border-white/20 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Map className="h-3.5 w-3.5" />
                <span>View Roadmap</span>
              </button>
              <button
                type="button"
                onClick={() => navigate("/opportunities")}
                className="inline-flex items-center gap-2 rounded-xl bg-white/12 border border-white/20 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Internships &amp; Jobs</span>
              </button>
            </div>
          </div>
        </div>

        {/* Job Readiness Score Card */}
        <div className="xl:col-span-4 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col items-center justify-between text-center">
          <div className="w-full flex items-center justify-between mb-2">
            <div className="text-left">
              <h3 className="font-display text-base font-bold text-slate-900">Job Readiness Score</h3>
              <p className="text-xs text-slate-500">Composite role fit indicator</p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/progress")}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="my-3">
            <CircularProgress
              value={metrics.readinessScore}
              size={156}
              strokeWidth={13}
              label="Ready"
              sublabel={metrics.readinessScore >= 75 ? "Interview Ready" : "Building Momentum"}
            />
          </div>

          <div className="w-full grid grid-cols-3 gap-2 pt-3 border-t border-blue-50 text-center">
            <div>
              <div className="font-display text-base font-bold text-slate-900 tabular-nums">
                {skills.length}
              </div>
              <div className="text-[11px] text-slate-500">Skills Logged</div>
            </div>
            <div>
              <div className="font-display text-base font-bold text-blue-600 tabular-nums">
                {metrics.roadmapProgress}%
              </div>
              <div className="text-[11px] text-slate-500">Roadmap</div>
            </div>
            <div>
              <div className="font-display text-base font-bold text-violet-600 tabular-nums">
                {metrics.avgMockScore}%
              </div>
              <div className="text-[11px] text-slate-500">Mock Avg</div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Insights + Recommended Learning Path */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Key Insights */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Lightbulb className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">Key Insights</h3>
                  <p className="text-xs text-slate-500">Live signals from your workspace</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate("/progress")}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                View Details
              </button>
            </div>

            <ul className="space-y-3">
              {insights.map((text, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl bg-blue-50/50 border border-blue-100/70 p-3 text-sm text-slate-700"
                >
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recommended Learning Path */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                  <Map className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Recommended Learning Path
                  </h3>
                  <p className="text-xs text-slate-500">
                    {roadmap.careerGoal} · {roadmap.totalEstimatedDuration}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate("/roadmap")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:from-blue-700 hover:to-violet-700 transition-all cursor-pointer whitespace-nowrap"
              >
                <span>View Roadmap</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-1.5">
                <span>Overall Roadmap Completion</span>
                <span className="tabular-nums font-semibold text-blue-700">
                  {metrics.completedTopics}/{metrics.totalTopics} topics ({metrics.roadmapProgress}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-blue-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
                  style={{ width: `${metrics.roadmapProgress}%` }}
                />
              </div>
            </div>

            {nextRoadmapStep && (
              <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-4">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-blue-700">
                    Active Step 0{nextRoadmapStep.stepNumber} · {nextRoadmapStep.estimatedDuration}
                  </span>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {nextRoadmapStep.topics.filter((t) => t.completed).length}/
                    {nextRoadmapStep.topics.length} done
                  </span>
                </div>
                <div className="font-display text-sm font-bold text-slate-900">
                  {nextRoadmapStep.title}
                </div>
                <p className="text-xs text-slate-600 mt-1">{nextRoadmapStep.description}</p>
                <div className="mt-3 pt-3 border-t border-blue-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-600 truncate">
                    Project: {nextRoadmapStep.projectRecommendation}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate("/roadmap")}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 shrink-0 cursor-pointer"
                  >
                    Resume →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bottom 4 Summary Cards: Skill Gap, Mock Test Performance, Interview Prep, Career Paths */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {/* Skill Gap Analysis */}
        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Layers className="h-4.5 w-4.5" />
              </div>
              <button
                type="button"
                onClick={() =>
                  navigate(latestAnalysis ? `/analyze/results/${latestAnalysis.id}` : "/portfolio")
                }
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                View Details
              </button>
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">Skill Gap Analysis</h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-3">
              {latestAnalysis
                ? `For ${latestAnalysis.jobTitle}`
                : `Aligned to ${profile.careerGoal}`}
            </p>

            <div className="space-y-2 text-xs">
              <div>
                <span className="font-semibold text-emerald-700">Matched: </span>
                <span className="text-slate-600">
                  {matchedPreview.length > 0 ? matchedPreview.join(", ") : "Add skills to match"}
                </span>
              </div>
              <div>
                <span className="font-semibold text-amber-700">Focus Gaps: </span>
                <span className="text-slate-600">
                  {missingPreview.length > 0 ? missingPreview.join(", ") : "All core skills covered"}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/analyze")}
            className="mt-4 w-full rounded-xl border border-blue-200 bg-blue-50/60 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100/70 transition-colors cursor-pointer"
          >
            Decode Job Description
          </button>
        </div>

        {/* Mock Test Performance */}
        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <TrendingUp className="h-4.5 w-4.5" />
              </div>
              <button
                type="button"
                onClick={() => navigate("/mock-tests")}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                View Details
              </button>
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">Mock Test Performance</h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-3">
              Average score:{" "}
              <span className="font-semibold text-slate-900 tabular-nums">
                {metrics.avgMockScore}%
              </span>
            </p>

            {recentTests.length > 0 ? (
              <div className="space-y-2">
                {recentTests.slice(0, 3).map((t) => (
                  <div key={t.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700 truncate pr-2">{t.topic}</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {t.percentage}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-blue-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                        style={{ width: `${t.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No tests completed yet.</p>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate("/mock-tests")}
            className="mt-4 w-full rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 py-2 text-xs font-semibold text-white hover:from-blue-700 hover:to-violet-700 transition-all cursor-pointer"
          >
            Take a Mock Test
          </button>
        </div>

        {/* Interview Preparation Summary */}
        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="h-9 w-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <MessageSquare className="h-4.5 w-4.5" />
              </div>
              <button
                type="button"
                onClick={() => navigate("/interview")}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                View Details
              </button>
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Interview Preparation
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-3">
              4 AI modes: HR, Technical, Coding & Projects
            </p>

            {interviewReports.length > 0 ? (
              <div className="rounded-xl bg-violet-50/60 border border-violet-100 p-3 text-xs space-y-1">
                <div className="font-semibold text-slate-900">
                  Last: {interviewReports[0].mode}
                </div>
                <div className="text-violet-700 font-semibold tabular-nums">
                  Score: {interviewReports[0].overallScore}% · {interviewReports[0].readinessVerdict}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-600 leading-relaxed">
                Practice one question at a time with instant strengths, weaknesses, and improved answer coaching.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate("/interview")}
            className="mt-4 w-full rounded-xl border border-violet-200 bg-violet-50/60 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-100/70 transition-colors cursor-pointer"
          >
            Start Interview Practice
          </button>
        </div>

        {/* Career Paths Summary */}
        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="h-9 w-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Target className="h-4.5 w-4.5" />
              </div>
              <button
                type="button"
                onClick={() => navigate("/careers")}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                View Details
              </button>
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">Career Paths</h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-3">
              10 curated tech tracks with project blueprints
            </p>

            <div className="space-y-1.5 text-xs text-slate-600">
              {CAREER_PATHS.slice(0, 3).map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => navigate(`/careers/${c.slug}`)}
                  className="w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 bg-slate-50 hover:bg-blue-50 text-left transition-colors cursor-pointer"
                >
                  <span className="font-medium text-slate-800 truncate">{c.title}</span>
                  <span className="text-[11px] text-blue-600 shrink-0">{c.avgTimeline}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/careers")}
            className="mt-4 w-full rounded-xl border border-blue-200 bg-blue-50/60 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100/70 transition-colors cursor-pointer"
          >
            Explore Career Paths
          </button>
        </div>
      </section>
    </div>
  );
}
