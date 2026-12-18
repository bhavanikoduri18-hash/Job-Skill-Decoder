import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Layers,
  Map,
  Plus,
  Wrench,
} from "lucide-react";
import { CircularProgress } from "../components/CircularProgress";
import { useApp } from "../context/AppContext";

export function AnalysisResultsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { jobAnalyses, skills, addSkill } = useApp();
  const [addedSkills, setAddedSkills] = useState<string[]>([]);

  const record =
    jobAnalyses.find((j) => j.id === id) || (jobAnalyses.length > 0 ? jobAnalyses[0] : null);

  if (!record) {
    return (
      <div className="rounded-2xl bg-white border border-blue-100 p-10 text-center max-w-xl mx-auto shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
        <h2 className="font-display text-xl font-bold text-slate-900">No Job Analysis Found</h2>
        <p className="text-sm text-slate-500 mt-2 mb-6">
          Paste a job description in Analyze Job to generate a detailed skill breakdown and readiness score.
        </p>
        <button
          type="button"
          onClick={() => navigate("/analyze")}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          <span>Go to Analyze Job</span>
        </button>
      </div>
    );
  }

  const { result } = record;
  const existingNames = new Set(skills.map((s) => s.name.toLowerCase()));

  const handleQuickAddSkill = (skillName: string) => {
    if (skillName === "Not specified") return;
    if (!existingNames.has(skillName.toLowerCase()) && !addedSkills.includes(skillName)) {
      addSkill({
        name: skillName,
        category: "Programming",
        level: "Beginner",
        status: "Learning",
      });
      setAddedSkills((prev) => [...prev, skillName]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/analyze")}
          className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Analyze Job</span>
        </button>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate("/roadmap")}
            className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
          >
            <Map className="h-3.5 w-3.5" />
            <span>Open Learning Roadmap</span>
          </button>
          <button
            type="button"
            onClick={() => navigate("/mock-tests")}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white hover:from-blue-700 hover:to-violet-700 transition-all cursor-pointer"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            <span>Practice Mock Tests</span>
          </button>
        </div>
      </div>

      {/* Role Summary + Readiness Score */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-blue-600 mb-1">
              {record.companyName} · Analyzed {record.createdAt}
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900">{record.jobTitle}</h2>
            <div className="mt-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Simple Job Role Explanation
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">{result.roleExplanation}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-5 border-t border-blue-50">
            <div className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
                <GraduationCap className="h-4 w-4 text-blue-600" />
                <span>Required Qualifications</span>
              </div>
              <p className="text-sm text-slate-800">{result.requiredQualifications}</p>
            </div>

            <div className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
                <Layers className="h-4 w-4 text-violet-600" />
                <span>Experience Requirements</span>
              </div>
              <p className="text-sm text-slate-800">{result.experienceRequirements}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col items-center justify-center text-center">
          <h3 className="font-display text-base font-bold text-slate-900 mb-1">
            Job Readiness Score
          </h3>
          <p className="text-xs text-slate-500 mb-4">Based on your current skill portfolio</p>
          <CircularProgress
            value={result.readinessScore}
            size={160}
            strokeWidth={13}
            label="Role Match"
          />
          <div className="mt-4 grid grid-cols-2 gap-4 w-full pt-4 border-t border-blue-50 text-xs">
            <div>
              <div className="font-display text-lg font-bold text-emerald-600 tabular-nums">
                {result.matchedSkills.filter((s) => s !== "Not specified").length}
              </div>
              <div className="text-slate-500">Matched Skills</div>
            </div>
            <div>
              <div className="font-display text-lg font-bold text-amber-600 tabular-nums">
                {result.missingSkills.filter((s) => s !== "Not specified").length}
              </div>
              <div className="text-slate-500">Missing Gaps</div>
            </div>
          </div>
        </div>
      </section>

      {/* Extracted Skills Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <h3 className="font-display text-sm font-bold text-slate-900 mb-3">Technical Skills</h3>
          <ul className="space-y-2 text-sm text-slate-700">
            {result.technicalSkills.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <h3 className="font-display text-sm font-bold text-slate-900 mb-3">Soft Skills</h3>
          <ul className="space-y-2 text-sm text-slate-700">
            {result.softSkills.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-violet-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
            Tools & Technologies
          </h3>
          <ul className="space-y-2 text-sm text-slate-700">
            {result.toolsAndTechnologies.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Wrench className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <h3 className="font-display text-sm font-bold text-slate-900 mb-3">Important Skills</h3>
          <ul className="space-y-2 text-sm text-slate-700">
            {result.importantSkills.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono text-xs font-semibold text-blue-600 mt-0.5 tabular-nums">
                  0{idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Skill Gap Analysis & Recommended Learning Order */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] space-y-5">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">Skill Gap Analysis</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Compare extracted role requirements against your Skill Portfolio.
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-50/60 border border-emerald-200/70 p-4">
              <div className="text-xs font-bold text-emerald-800 mb-2">
                Matched Skills ({result.matchedSkills.length})
              </div>
              <div className="text-sm text-slate-700 space-y-1">
                {result.matchedSkills.length > 0 ? (
                  result.matchedSkills.map((s, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>{s}</span>
                    </div>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">No direct matches yet.</span>
                )}
              </div>
            </div>

            {result.partialSkills.length > 0 && result.partialSkills[0] !== "Not specified" && (
              <div className="rounded-xl bg-blue-50/60 border border-blue-200/70 p-4">
                <div className="text-xs font-bold text-blue-800 mb-2">
                  Developing / Partial Match
                </div>
                <div className="text-sm text-slate-700 space-y-1">
                  {result.partialSkills.map((s, i) => (
                    <div key={i}>• {s}</div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl bg-amber-50/60 border border-amber-200/80 p-4">
              <div className="text-xs font-bold text-amber-800 mb-2">
                Missing / Priority Gaps
              </div>
              <div className="space-y-2">
                {result.missingSkills.length > 0 ? (
                  result.missingSkills.map((s, i) => {
                    const alreadyInPortfolio =
                      existingNames.has(s.toLowerCase()) || addedSkills.includes(s);
                    return (
                      <div key={i} className="flex items-center justify-between gap-2 text-sm">
                        <div className="flex items-center gap-2 text-slate-800">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                          <span>{s}</span>
                        </div>
                        {s !== "Not specified" && (
                          <button
                            type="button"
                            disabled={alreadyInPortfolio}
                            onClick={() => handleQuickAddSkill(s)}
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50 cursor-pointer shrink-0"
                          >
                            <Plus className="h-3 w-3" />
                            <span>{alreadyInPortfolio ? "In Portfolio" : "Add to Portfolio"}</span>
                          </button>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <span className="text-xs text-slate-500">None identified.</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Recommended Learning Order
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-5">
            Sequenced plan to close gaps before applying.
          </p>

          <div className="space-y-3.5">
            {result.recommendedLearningOrder.map((step) => (
              <div
                key={step.step}
                className="flex items-start gap-3.5 rounded-xl border border-blue-100 bg-[#F8FAFF] p-4"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-xs font-bold text-white tabular-nums">
                  {step.step}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-display text-sm font-bold text-slate-900">
                      {step.topic}
                    </div>
                    <span className="text-xs font-medium text-blue-700 tabular-nums">
                      {step.estimatedTime}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{step.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
