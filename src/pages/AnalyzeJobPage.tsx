import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eraser,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { JobAnalysisResult } from "../types";

const SAMPLE_JD = `Role: Associate Full Stack Software Engineer
Company: CloudPulse Labs

About the Role:
We are looking for a Full Stack Software Engineer to join our Product Engineering team. You will build responsive web interfaces in React and TypeScript, develop reliable REST APIs using Node.js and Express, and work with PostgreSQL databases deployed on AWS.

Responsibilities:
- Design and ship clean, accessible frontend components using React, TypeScript, and Tailwind CSS.
- Build scalable backend endpoints with Node.js, Express, and PostgreSQL.
- Write unit and integration tests and collaborate through Git pull requests and code reviews.
- Containerize services using Docker and troubleshoot production performance issues.

Requirements:
- Bachelor's degree in Computer Science or equivalent practical experience.
- 0 to 2 years of experience building web applications.
- Strong foundation in JavaScript/TypeScript, SQL, REST APIs, and Data Structures.
- Clear written communication and collaborative problem-solving mindset.`;

export function AnalyzeJobPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { skills, jobAnalyses, saveJobAnalysis } = useApp();

  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const state = location.state as {
      jobTitle?: string;
      companyName?: string;
      jobDescription?: string;
    } | null;
    if (state?.jobDescription) {
      setJobTitle(state.jobTitle || "");
      setCompanyName(state.companyName || "");
      setJobDescription(state.jobDescription);
    }
  }, [location.state]);

  const handleLoadSample = () => {
    setJobTitle("Associate Full Stack Software Engineer");
    setCompanyName("CloudPulse Labs");
    setJobDescription(SAMPLE_JD);
    setError(null);
  };

  const handleClear = () => {
    setJobTitle("");
    setCompanyName("");
    setJobDescription("");
    setError(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (jobDescription.trim().length < 20) {
      setError("Please paste a job description (at least 20 characters) to analyze.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: jobTitle.trim() || "Target Role",
          companyName: companyName.trim() || "Not specified",
          jobDescription: jobDescription.trim(),
          userSkills: skills.map((s) => ({ name: s.name, level: s.level, status: s.status })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze job description.");
      }

      const recordId = `job-${Date.now()}`;
      saveJobAnalysis({
        id: recordId,
        jobTitle: jobTitle.trim() || "Decoded Role",
        companyName: companyName.trim() || "Not specified",
        jobDescription: jobDescription.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
        result: data as JobAnalysisResult,
      });

      navigate(`/analyze/results/${recordId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to analyze job description.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Main Input Card */}
        <form
          onSubmit={handleAnalyze}
          className="xl:col-span-7 rounded-2xl bg-white border border-blue-100 p-6 sm:p-7 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Decode Job Requirements
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Paste a real job posting to extract factual skills and measure your readiness.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLoadSample}
              className="rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              Load Sample JD
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="job-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Job Title
              </label>
              <input
                id="job-title"
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Full Stack Developer"
                className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label htmlFor="company-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Company Name
              </label>
              <input
                id="company-name"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Stripe / Acme Tech"
                className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="job-desc" className="block text-xs font-semibold text-slate-700">
                Job Description
              </label>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {jobDescription.length.toLocaleString()} characters
              </span>
            </div>
            <textarea
              id="job-desc"
              rows={11}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the full job description, responsibilities, qualifications, and preferred tools here..."
              className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] p-4 text-sm text-slate-900 leading-relaxed focus:border-blue-500 focus:bg-white focus:outline-none transition-colors resize-y"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 hover:from-blue-700 hover:to-violet-700 disabled:opacity-60 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analyzing with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Analyze with Gemini</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Eraser className="h-4 w-4" />
              <span>Clear</span>
            </button>
          </div>
        </form>

        {/* Right What You'll Get & Saved Analyses */}
        <div className="xl:col-span-5 space-y-6">
          <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
            <h3 className="font-display text-base font-bold text-slate-900 mb-3">
              What you&apos;ll get
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              {[
                "Plain-English explanation of the role and daily expectations",
                "Verified technical skills, soft skills & required tools (marked 'Not specified' if omitted)",
                "Instant Skill Gap Analysis compared against your Skill Portfolio",
                "Job Readiness Score & prioritized learning sequence",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Recent Job Analyses */}
          {jobAnalyses.length > 0 && (
            <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Saved Job Analyses
                </h3>
                <span className="text-xs text-slate-500 tabular-nums">
                  {jobAnalyses.length} saved
                </span>
              </div>
              <div className="space-y-2.5">
                {jobAnalyses.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(`/analyze/results/${item.id}`)}
                    className="w-full flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-3 text-left hover:border-blue-300 hover:bg-blue-50/70 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {item.jobTitle}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                        <span className="truncate">{item.companyName}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="h-3 w-3" />
                          {item.createdAt}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-display text-sm font-bold text-blue-600 tabular-nums">
                        {item.result.readinessScore}%
                      </span>
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </div>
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
