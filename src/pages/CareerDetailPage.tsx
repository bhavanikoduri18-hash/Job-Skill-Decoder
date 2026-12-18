import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Code2,
  GraduationCap,
  Layers,
  Loader2,
  Map,
  MessageSquare,
  Plus,
  Target,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { CAREER_PATHS } from "../data/careers";

interface TopicGuideData {
  summary: string;
  whyItMatters: string;
  keyConcepts: string[];
  practiceTask: string;
  sampleQuestions: string[];
}

interface SelectedTopicState {
  name: string;
  kind: string;
  detailHint?: string;
}

export function CareerDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { profile, skills, addSkill, updateProfile } = useApp();

  const career = CAREER_PATHS.find((c) => c.slug === slug) || CAREER_PATHS[0];
  const portfolioLower = skills.map((s) => s.name.toLowerCase());
  const isGoal = profile.careerGoal.toLowerCase() === career.title.toLowerCase();

  const [selectedTopic, setSelectedTopic] = useState<SelectedTopicState | null>(null);
  const [topicGuide, setTopicGuide] = useState<TopicGuideData | null>(null);
  const [loadingTopic, setLoadingTopic] = useState(false);
  const [topicError, setTopicError] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null);

  const handleSetGoal = () => {
    updateProfile({ careerGoal: career.title });
  };

  const handleOpenTopic = async (name: string, kind: string, detailHint?: string) => {
    setSelectedTopic({ name, kind, detailHint });
    setTopicGuide(null);
    setTopicError(null);
    setAddedFeedback(null);
    setLoadingTopic(true);

    try {
      const response = await fetch("/api/topic-guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          careerTitle: career.title,
          topicName: name,
          topicKind: kind,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to load topic details.");
      }
      setTopicGuide(data as TopicGuideData);
    } catch (err) {
      setTopicError(err instanceof Error ? err.message : "Could not load topic guide.");
    } finally {
      setLoadingTopic(false);
    }
  };

  const handleAddSkillFromTopic = (skillName: string) => {
    if (!portfolioLower.includes(skillName.toLowerCase())) {
      addSkill({
        name: skillName,
        category: "Programming",
        level: "Beginner",
        status: "Learning",
      });
      setAddedFeedback(`Added "${skillName}" to your Skill Portfolio.`);
    } else {
      setAddedFeedback(`"${skillName}" is already in your Skill Portfolio.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/careers")}
          className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Career Paths</span>
        </button>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleSetGoal}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              isGoal
                ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                : "border border-blue-200 bg-white text-blue-700 hover:bg-blue-50"
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            <span>{isGoal ? "Active Career Goal" : "Set as Career Goal"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              updateProfile({ careerGoal: career.title });
              navigate("/roadmap");
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Map className="h-3.5 w-3.5" />
            <span>Build Roadmap for Role</span>
          </button>
        </div>
      </div>

      {/* Role Explanation Hero */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0B1530] to-[#1D4ED8] text-white p-6 sm:p-8 shadow-lg">
        <div className="text-xs font-medium text-blue-200 mb-1.5">
          {career.demandLabel} · Typical Preparation: {career.avgTimeline} · Click any subtopic below to inspect study guide
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold">{career.title}</h2>
        <p className="text-sm sm:text-base text-blue-100/95 mt-3 max-w-3xl leading-relaxed">
          {career.roleExplanation}
        </p>
      </section>

      {/* Required Skills & Important Technologies */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 text-blue-600" />
              <h3 className="font-display text-base font-bold text-slate-900">Required Skills</h3>
            </div>
            <span className="text-[11px] text-slate-500">Click any skill to view guide</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {career.requiredSkills.map((skill) => {
              const matched = portfolioLower.some(
                (p) => p.includes(skill.toLowerCase()) || skill.toLowerCase().includes(p)
              );
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => handleOpenTopic(skill, "Required Skill")}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs text-left transition-all cursor-pointer ${
                    matched
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-900 hover:border-emerald-400"
                      : "border-blue-100 bg-[#F8FAFF] text-slate-800 hover:border-blue-400 hover:bg-blue-50/60"
                  }`}
                >
                  <span className="font-semibold truncate">{skill}</span>
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <span className={matched ? "font-semibold text-emerald-700" : "text-blue-600 font-medium"}>
                      {matched ? "Matched" : "Learn"}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Code2 className="h-4.5 w-4.5 text-violet-600" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Important Technologies
              </h3>
            </div>
            <span className="text-[11px] text-slate-500">Click to explore</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {career.importantTechnologies.map((tech) => (
              <button
                key={tech}
                type="button"
                onClick={() => handleOpenTopic(tech, "Technology / Tool")}
                className="flex items-center justify-between rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:border-blue-400 hover:bg-blue-50/60 transition-all cursor-pointer text-left"
              >
                <span className="truncate">{tech}</span>
                <ChevronRight className="h-3.5 w-3.5 text-blue-500 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Recommended Learning Order */}
      <section className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            Recommended Learning Order
          </h3>
          <span className="text-xs text-slate-500">Click any phase for detailed breakdown</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {career.learningOrder.map((item, idx) => (
            <button
              key={item.step}
              type="button"
              onClick={() => handleOpenTopic(item.step, "Learning Phase", item.detail)}
              className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-4 flex flex-col text-left hover:border-blue-400 hover:bg-blue-50/60 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between w-full mb-3">
                <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-white font-mono text-xs font-bold flex items-center justify-center tabular-nums">
                  0{idx + 1}
                </div>
                <ChevronRight className="h-4 w-4 text-blue-500" />
              </div>
              <div className="font-display text-sm font-bold text-slate-900">{item.step}</div>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.detail}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Projects & Interview Topics */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <h3 className="font-display text-base font-bold text-slate-900 mb-3">
            Beginner Projects
          </h3>
          <div className="space-y-2.5">
            {career.beginnerProjects.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleOpenTopic(p, "Beginner Project Idea")}
                className="w-full flex items-start justify-between gap-2.5 rounded-xl border border-blue-100 bg-[#F8FAFF] p-3 text-left text-xs text-slate-700 hover:border-blue-400 hover:bg-blue-50/60 transition-all cursor-pointer"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <span className="font-medium text-slate-800">{p}</span>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <h3 className="font-display text-base font-bold text-slate-900 mb-3">
            Advanced Projects
          </h3>
          <div className="space-y-2.5">
            {career.advancedProjects.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleOpenTopic(p, "Advanced Project Idea")}
                className="w-full flex items-start justify-between gap-2.5 rounded-xl border border-blue-100 bg-[#F8FAFF] p-3 text-left text-xs text-slate-700 hover:border-blue-400 hover:bg-blue-50/60 transition-all cursor-pointer"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-violet-600 shrink-0 mt-0.5" />
                  <span className="font-medium text-slate-800">{p}</span>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare className="h-4.5 w-4.5 text-sky-600" />
            <h3 className="font-display text-base font-bold text-slate-900">Interview Topics</h3>
          </div>
          <div className="space-y-2.5">
            {career.interviewTopics.map((t, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleOpenTopic(t, "Interview Topic")}
                className="w-full flex items-start justify-between gap-2.5 rounded-xl border border-blue-100 bg-[#F8FAFF] p-3 text-left text-xs text-slate-700 hover:border-blue-400 hover:bg-blue-50/60 transition-all cursor-pointer"
              >
                <div className="flex items-start gap-2">
                  <span className="font-mono text-xs font-bold text-blue-600 mt-0.5">0{i + 1}</span>
                  <span className="font-medium text-slate-800">{t}</span>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Fresher vs Experienced Preparation */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="flex items-center gap-2 mb-3">
            <GraduationCap className="h-5 w-5 text-blue-600" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Fresher Preparation Guide
            </h3>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {career.fresherPreparation.map((tip, i) => (
              <li key={i} className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-3">
                {tip}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="flex items-center gap-2 mb-3">
            <Briefcase className="h-5 w-5 text-violet-600" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Experienced Professional Preparation
            </h3>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {career.experiencedPreparation.map((tip, i) => (
              <li key={i} className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-3">
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Interactive Subtopic Detail Modal */}
      {selectedTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-white border border-blue-100 p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-blue-50">
              <div>
                <div className="text-xs font-semibold text-blue-600">
                  {career.title} · {selectedTopic.kind}
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                  {selectedTopic.name}
                </h3>
                {selectedTopic.detailHint && (
                  <p className="text-xs text-slate-500 mt-1">{selectedTopic.detailHint}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedTopic(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="Close topic guide"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {loadingTopic && (
              <div className="py-10 flex flex-col items-center justify-center text-center gap-3">
                <Loader2 className="h-7 w-7 text-blue-600 animate-spin" />
                <p className="text-sm font-medium text-slate-600">
                  Loading detailed study guide for {selectedTopic.name}...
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
                    <span>Overview</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{topicGuide.summary}</p>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Why It Matters for {career.title}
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
                    Hands-On Practice Exercise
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

            {addedFeedback && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-medium text-emerald-800">
                {addedFeedback}
              </div>
            )}

            <div className="pt-3 border-t border-blue-50 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleAddSkillFromTopic(selectedTopic.name)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add to Skill Portfolio</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate("/mock-tests")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  <span>Mock Test Centre</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/interview")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>Practice Interview</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
