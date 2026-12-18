import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Briefcase, CheckCircle2, ShieldCheck } from "lucide-react";
import { useApp } from "../context/AppContext";

export function LoginPage() {
  const { profile, login } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(name, email);
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B1530] via-[#12224B] to-[#1E3A8A] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden bg-white shadow-2xl border border-blue-200/40">
        {/* Left Navy Brand Panel */}
        <div className="bg-[#0B1530] text-white p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-600/30">
                <Briefcase className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="font-display text-lg font-bold tracking-tight">Job Skill Decoder</div>
                <div className="text-xs text-blue-300">Decode roles. Master skills.</div>
              </div>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold leading-snug mb-4">
              Turn Any Job Description Into Your Career Blueprint
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed mb-8">
              Analyze real role requirements, track your technical skill portfolio, practice timed mock tests, and rehearse with an adaptive AI interviewer.
            </p>

            <div className="space-y-3.5 text-sm text-slate-200">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0" />
                <span>AI-powered Job Description & Skill Gap Decoder</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0" />
                <span>Personalized Roadmaps & Topic Progress Tracking</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0" />
                <span>Timed Mock Tests & 4-Mode AI Interview Coach</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-2 text-xs text-blue-200/80">
            <ShieldCheck className="h-4 w-4 text-blue-400 shrink-0" />
            <span>Your portfolio, test scores, and roadmaps save automatically in your browser.</span>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="p-8 sm:p-10 flex flex-col justify-center bg-white">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-slate-900">Sign in to Workspace</h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your details to open your Job Skill Decoder dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                id="login-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full rounded-xl border border-blue-100 bg-blue-50/30 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full rounded-xl border border-blue-100 bg-blue-50/30 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 hover:from-blue-700 hover:to-violet-700 transition-all cursor-pointer mt-2"
            >
              <span>Enter Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
