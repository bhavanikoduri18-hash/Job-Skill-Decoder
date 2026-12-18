import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  ClipboardCheck,
  Clock,
  Code2,
  Loader2,
  MessageSquare,
  Play,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { CAREER_PATHS } from "../data/careers";
import { LearningRoadmap, RoadmapStep, RoadmapTopic } from "../types";

interface TopicGuideData {
  summary: string;
  whyItMatters: string;
  keyConcepts: string[];
  practiceTask: string;
  sampleQuestions: string[];
}

export function LearningRoadmapPage() {
  const navigate = useNavigate();
  const { profile, skills, roadmap, setRoadmap, toggleRoadmapTopic, updateProfile, metrics } =
    useApp();

  const [selectedGoal, setSelectedGoal] = useState(roadmap.careerGoal || profile.careerGoal);
  const [experienceLevel, setExperienceLevel] = useState("Fresher / Final Year Student");
  const [activeStepNum, setActiveStepNum] = useState<number>(
    roadmap.steps.find((s) => s.topics.some((t) => !t.completed))?.stepNumber || 1
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedNotice, setGeneratedNotice] = useState<string | null>(null);

  const [selectedTopicCtx, setSelectedTopicCtx] = useState<{
    step: RoadmapStep;
    topic: RoadmapTopic;
  } | null>(null);
  const [topicGuide, setTopicGuide] = useState<TopicGuideData | null>(null);
  const [loadingTopic, setLoadingTopic] = useState(false);
  const [topicError, setTopicError] = useState<string | null>(null);

  const handleGenerateRoadmap = async () => {
    setLoading(true);
    setError(null);
    setGeneratedNotice(null);

    try {
      const response = await fetch("/api/generate-roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          careerGoal: selectedGoal,
          experienceLevel,
          currentSkills: skills.map((s) => ({
            name: s.name,
            level: s.level,
            status: s.status,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate roadmap.");
      }

      const formatted: LearningRoadmap = {
        id: `rm-${Date.now()}`,
        careerGoal: data.careerGoal || selectedGoal,
        totalEstimatedDuration: data.totalEstimatedDuration || "12 Weeks",
        overview: data.overview || "",
        generatedAt: new Date().toISOString().slice(0, 10),
        steps: (data.steps || []).map(
          (
            st: {
              stepNumber: number;
              title: string;
              estimatedDuration: string;
              description: string;
              topics: string[];
              resources: Array<{ title: string; type: string }>;
              projectRecommendation: string;
              interviewTask: string;
            },
            idx: number
          ) => ({
            stepNumber: st.stepNumber || idx + 1,
            title: st.title,
            estimatedDuration: st.estimatedDuration,
            description: st.description,
            topics: (st.topics || []).map((topicTitle: string, tIdx: number) => ({
              id: `t-${Date.now()}-${idx}-${tIdx}`,
              title: topicTitle,
              completed: false,
            })),
            resources: st.resources || [],
            projectRecommendation: st.projectRecommendation,
            interviewTask: st.interviewTask,
          })
        ),
      };

      setRoadmap(formatted);
      updateProfile({ careerGoal: selectedGoal });
      setActiveStepNum(1);
      setGeneratedNotice(
        `Personalized roadmap for ${formatted.careerGoal} (${formatted.steps.length} phases) is ready below.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate personalized roadmap.");
    } finally {
      setLoading(false);
    }
  };

  const handleStartLearning = (stepNumber: number) => {
    setActiveStepNum(stepNumber);
    const el = document.getElementById(`roadmap-step-${stepNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const handleOpenTopicInfo = async (step: RoadmapStep, topic: RoadmapTopic) => {
    setSelectedTopicCtx({ step, topic });
    setTopicGuide(null);
    setTopicError(null);
    setLoadingTopic(true);

    try {
      const response = await fetch("/api/topic-guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          careerTitle: roadmap.careerGoal,
          topicName: topic.title,
          topicKind: `Step ${step.stepNumber}: ${step.title}`,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to load topic details.");
      }
      setTopicGuide(data as TopicGuideData);
    } catch (err) {
      setTopicError(err instanceof Error ? err.message : "Could not load topic details.");
    } finally {
      setLoadingTopic(false);
    }
  };

  const activeSelectedTopic = selectedTopicCtx
    ? roadmap.steps
        .find((s) => s.stepNumber === selectedTopicCtx.step.stepNumber)
        ?.topics.find((t) => t.id === selectedTopicCtx.topic.id) || selectedTopicCtx.topic
    : null;

  return (
    <div className="space-y-6">
      {/* Career Goal Selector & Roadmap Header */}
      <section className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-4">
            <label htmlFor="goal-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Target Career Goal
            </label>
            <select
              id="goal-select"
              value={selectedGoal}
              onChange={(e) => setSelectedGoal(e.target.value)}
              className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              {CAREER_PATHS.map((c) => (
                <option key={c.slug} value={c.title}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4">
            <label htmlFor="exp-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Preparation Level
            </label>
            <select
              id="exp-select"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              <option value="Beginner / Exploring Foundations">Beginner / Exploring Foundations</option>
              <option value="Fresher / Final Year Student">Fresher / Final Year Student</option>
              <option value="Working Professional (1–3 Years)">Working Professional (1–3 Years)</option>
            </select>
          </div>

          <div className="lg:col-span-4">
            <button
              type="button"
              disabled={loading}
              onClick={handleGenerateRoadmap}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:from-blue-700 hover:to-violet-700 disabled:opacity-60 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Generating Roadmap...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Generate Personalized Roadmap</span>
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {generatedNotice && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{generatedNotice}</span>
          </div>
        )}

        {/* Roadmap Overview & Overall Progress */}
        <div className="mt-6 pt-5 border-t border-blue-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-blue-700 mb-1">
              <span>{roadmap.careerGoal}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                Est. {roadmap.totalEstimatedDuration}
              </span>
              <span>·</span>
              <span>{roadmap.steps.length} Phases</span>
            </div>
            <p className="text-sm text-slate-600">{roadmap.overview}</p>
          </div>

          <div className="w-full md:w-72 shrink-0">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
              <span>Roadmap Progress</span>
              <span className="tabular-nums text-blue-700">
                {metrics.completedTopics}/{metrics.totalTopics} ({metrics.roadmapProgress}%)
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-blue-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
                style={{ width: `${metrics.roadmapProgress}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Numbered Learning Steps */}
      <section className="space-y-5">
        {roadmap.steps.map((step) => {
          const doneCount = step.topics.filter((t) => t.completed).length;
          const totalCount = step.topics.length;
          const stepPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
          const isFocused = activeStepNum === step.stepNumber;

          return (
            <div
              key={step.stepNumber}
              id={`roadmap-step-${step.stepNumber}`}
              className={`rounded-2xl bg-white border p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] transition-all ${
                isFocused ? "border-blue-400 ring-2 ring-blue-500/15" : "border-blue-100"
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-blue-50">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 font-display text-sm font-bold text-white tabular-nums shadow-sm">
                    0{step.stepNumber}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-0.5">
                      <span className="font-semibold text-blue-700">{step.estimatedDuration}</span>
                      <span>·</span>
                      <span className="tabular-nums">
                        {doneCount} of {totalCount} topics completed
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900">{step.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{step.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="w-28">
                    <div className="text-right text-xs font-mono font-semibold text-slate-700 tabular-nums mb-1">
                      {stepPct}%
                    </div>
                    <div className="h-2 rounded-full bg-blue-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
                        style={{ width: `${stepPct}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleStartLearning(step.stepNumber)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white hover:from-blue-700 hover:to-violet-700 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{stepPct === 100 ? "Completed" : "Start Learning"}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5">
                {/* Checkable & Clickable Topics */}
                <div className="lg:col-span-6 space-y-2.5">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Topics Checklist
                    </h4>
                    <span className="text-[11px] text-blue-600 font-medium">
                      Click any topic for details
                    </span>
                  </div>
                  {step.topics.map((topic) => (
                    <div
                      key={topic.id}
                      className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                        topic.completed
                          ? "border-emerald-200 bg-emerald-50/50 text-slate-700"
                          : "border-blue-100 bg-[#F8FAFF] text-slate-800 hover:border-blue-300"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => toggleRoadmapTopic(step.stepNumber, topic.id)}
                          aria-label={`Toggle ${topic.title} completion`}
                          className="shrink-0 cursor-pointer p-0.5 rounded hover:bg-blue-100/60"
                        >
                          {topic.completed ? (
                            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
                          ) : (
                            <Circle className="h-4.5 w-4.5 text-slate-400 hover:text-blue-600" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenTopicInfo(step, topic)}
                          className={`text-left truncate flex-1 cursor-pointer hover:text-blue-700 ${
                            topic.completed ? "line-through text-slate-500" : "font-medium"
                          }`}
                        >
                          {topic.title}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenTopicInfo(step, topic)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 shrink-0 cursor-pointer"
                      >
                        <span>Details</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Resources, Project & Interview Task */}
                <div className="lg:col-span-6 grid grid-cols-1 gap-3">
                  <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 mb-2">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Learning Resources</span>
                    </div>
                    <ul className="space-y-1 text-xs text-slate-700">
                      {step.resources.map((res, rIdx) => (
                        <li key={rIdx} className="flex items-center justify-between gap-2">
                          <span>• {res.title}</span>
                          <span className="text-slate-500 shrink-0">{res.type}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-violet-700 mb-1">
                      <Code2 className="h-3.5 w-3.5" />
                      <span>Recommended Project</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {step.projectRecommendation}
                    </p>
                  </div>

                  <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 mb-1">
                      <MessageSquare className="h-3.5 w-3.5 text-sky-600" />
                      <span>Interview Preparation Task</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{step.interviewTask}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Topic Information Modal */}
      {selectedTopicCtx && activeSelectedTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-white border border-blue-100 p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-blue-50">
              <div>
                <div className="text-xs font-semibold text-blue-600">
                  Step 0{selectedTopicCtx.step.stepNumber} · {selectedTopicCtx.step.title}
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                  {activeSelectedTopic.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTopicCtx(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="Close topic details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {loadingTopic && (
              <div className="py-10 flex flex-col items-center justify-center text-center gap-3">
                <Loader2 className="h-7 w-7 text-blue-600 animate-spin" />
                <p className="text-sm font-medium text-slate-600">
                  Loading study guide for {activeSelectedTopic.title}...
                </p>
              </div>
            )}

            {topicError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{topicError}</span>
              </div>
            )}

            {topicGuide && (
              <div className="space-y-4">
                <div className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-800 mb-1.5">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Topic Explanation</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{topicGuide.summary}</p>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Why It Matters for {roadmap.careerGoal}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {topicGuide.whyItMatters}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Key Concepts to Master
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {topicGuide.keyConcepts.map((concept, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/40 px-3 py-2 text-xs text-slate-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                        <span>{concept}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4">
                  <div className="text-xs font-bold text-violet-800 mb-1">
                    Hands-On Practice Task
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {topicGuide.practiceTask}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Sample Interview Questions
                  </h4>
                  <ul className="space-y-2">
                    {topicGuide.sampleQuestions.map((q, idx) => (
                      <li
                        key={idx}
                        className="rounded-xl border border-blue-100 bg-white px-3.5 py-2.5 text-xs text-slate-800"
                      >
                        <span className="font-mono font-bold text-blue-600 mr-1.5">
                          Q{idx + 1}.
                        </span>
                        {q}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Step Resources Context */}
            <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-4 space-y-2">
              <div className="text-xs font-bold text-slate-800">Step Resources &amp; Project</div>
              <ul className="text-xs text-slate-600 space-y-1">
                {selectedTopicCtx.step.resources.map((r, i) => (
                  <li key={i}>
                    • {r.title} ({r.type})
                  </li>
                ))}
              </ul>
              <div className="text-xs text-slate-700 pt-1">
                <span className="font-semibold">Project:</span>{" "}
                {selectedTopicCtx.step.projectRecommendation}
              </div>
            </div>

            <div className="pt-3 border-t border-blue-50 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  toggleRoadmapTopic(selectedTopicCtx.step.stepNumber, activeSelectedTopic.id)
                }
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                  activeSelectedTopic.completed
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "bg-gradient-to-r from-blue-600 to-violet-600 text-white"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  {activeSelectedTopic.completed ? "Completed (Click to Undo)" : "Mark as Completed"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate("/mock-tests")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                <span>Practice in Mock Test Centre</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
