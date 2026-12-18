import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Compass, Loader2, Sparkles } from "lucide-react";
import { useApp } from "../context/AppContext";
import { CAREER_PATHS } from "../data/careers";

interface CareerRecommendation {
  careerTitle: string;
  matchPercentage: number;
  reason: string;
  nextSkillToLearn: string;
}

export function CareerPathsPage() {
  const navigate = useNavigate();
  const { profile, skills } = useApp();

  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);

  const portfolioLower = skills.map((s) => s.name.toLowerCase());

  const handleGetRecommendations = async () => {
    setLoadingRecs(true);
    setRecError(null);
    try {
      const response = await fetch("/api/career-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userSkills: skills.map((s) => ({ name: s.name, level: s.level })),
          currentGoal: profile.careerGoal,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not load AI career recommendations.");
      }
      setRecommendations(data.recommendations || []);
    } catch (err) {
      setRecError(err instanceof Error ? err.message : "Failed to fetch recommendations.");
    } finally {
      setLoadingRecs(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Explore 10 Tech Career Paths
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Click any career card to inspect required skills, technologies, projects, interview topics, and preparation guides.
          </p>
        </div>

        <button
          type="button"
          disabled={loadingRecs}
          onClick={handleGetRecommendations}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:from-blue-700 hover:to-violet-700 disabled:opacity-60 cursor-pointer shrink-0 whitespace-nowrap"
        >
          {loadingRecs ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Matching Skills...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>AI Career Match</span>
            </>
          )}
        </button>
      </section>

      {recError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {recError}
        </div>
      )}

      {/* AI Career Recommendations */}
      {recommendations.length > 0 && (
        <section className="rounded-2xl bg-gradient-to-br from-[#0B1530] to-[#1D4ED8] text-white p-6 shadow-lg">
          <h3 className="font-display text-base font-bold mb-4">
            AI Top Matches for Your Skill Portfolio
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendations.map((rec) => {
              const matchedCareer = CAREER_PATHS.find(
                (c) => c.title.toLowerCase() === rec.careerTitle.toLowerCase()
              );
              return (
                <div
                  key={rec.careerTitle}
                  className="rounded-xl bg-white/10 border border-white/15 p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-display text-sm font-bold">{rec.careerTitle}</span>
                      <span className="font-mono text-sm font-bold text-blue-200 tabular-nums">
                        {rec.matchPercentage}%
                      </span>
                    </div>
                    <p className="text-xs text-blue-100/90 leading-relaxed">{rec.reason}</p>
                    <div className="mt-2 text-[11px] text-blue-200">
                      Next skill: <span className="font-semibold text-white">{rec.nextSkillToLearn}</span>
                    </div>
                  </div>
                  {matchedCareer && (
                    <button
                      type="button"
                      onClick={() => navigate(`/careers/${matchedCareer.slug}`)}
                      className="mt-3 text-xs font-semibold text-white hover:underline text-left cursor-pointer"
                    >
                      Open Career Guide →
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 10 Career Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {CAREER_PATHS.map((career) => {
          const isCurrentGoal = profile.careerGoal.toLowerCase() === career.title.toLowerCase();
          const matchedCount = career.requiredSkills.filter((req) =>
            portfolioLower.some(
              (p) => p.includes(req.toLowerCase()) || req.toLowerCase().includes(p)
            )
          ).length;

          return (
            <button
              key={career.slug}
              type="button"
              onClick={() => navigate(`/careers/${career.slug}`)}
              className={`group rounded-2xl bg-white border p-6 text-left shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] hover:border-blue-400 hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between ${
                isCurrentGoal ? "border-blue-500 ring-2 ring-blue-500/15" : "border-blue-100"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-violet-600 group-hover:text-white transition-colors">
                    <Compass className="h-5 w-5" />
                  </div>
                  <div className="text-xs font-semibold text-blue-700">
                    {isCurrentGoal ? "Active Career Goal" : career.demandLabel}
                  </div>
                </div>

                <h3 className="font-display text-lg font-bold text-slate-900">{career.title}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{career.tagline}</p>

                <div className="mt-4 pt-3 border-t border-blue-50 text-xs text-slate-500">
                  Core stack: {career.importantTechnologies.slice(0, 4).join(" · ")}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-blue-50 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600 tabular-nums">
                  {matchedCount}/{career.requiredSkills.length} skills matched · {career.avgTimeline}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                  <span>Explore</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}
