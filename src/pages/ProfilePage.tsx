import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  ChevronRight,
  Edit3,
  GraduationCap,
  Layers,
  RotateCcw,
  Save,
  Upload,
  X,
} from "lucide-react";
import { CircularProgress } from "../components/CircularProgress";
import { useApp } from "../context/AppContext";
import { CAREER_PATHS, INITIAL_PROFILE } from "../data/careers";

function buildMonogramAvatar(name: string, bgStart: string, bgEnd: string): string {
  const initials = (name || "JS")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bgStart}"/><stop offset="100%" stop-color="${bgEnd}"/></linearGradient></defs><rect width="200" height="200" rx="32" fill="url(#g)"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="system-ui,sans-serif" font-size="72" font-weight="700">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable"));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => reject(new Error("Could not load selected image"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function ProfilePage() {
  const navigate = useNavigate();
  const { profile, updateProfile, skills, jobAnalyses, mockTestResults, interviewReports, metrics } =
    useApp();

  const [editing, setEditing] = useState(false);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [customPhotoUrl, setCustomPhotoUrl] = useState("");
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedAchievementId, setSelectedAchievementId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...profile });

  const showSavedToast = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(null), 3000);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(form);
    setEditing(false);
    showSavedToast("Profile updated and saved successfully.");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      updateProfile({ photoUrl: dataUrl });
      setForm((prev) => ({ ...prev, photoUrl: dataUrl }));
      setPhotoModalOpen(false);
      showSavedToast("Profile photo updated.");
    } catch {
      setPhotoError("Please select a valid PNG, JPG, or WEBP image file.");
    } finally {
      e.target.value = "";
    }
  };

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPhotoUrl.trim()) return;
    updateProfile({ photoUrl: customPhotoUrl.trim() });
    setForm((prev) => ({ ...prev, photoUrl: customPhotoUrl.trim() }));
    setCustomPhotoUrl("");
    setPhotoModalOpen(false);
    showSavedToast("Profile photo updated.");
  };

  const presetAvatars = [
    { label: "Default Photo", url: INITIAL_PROFILE.photoUrl },
    { label: "Royal Blue", url: buildMonogramAvatar(profile.name, "#2563EB", "#1E40AF") },
    { label: "Violet Indigo", url: buildMonogramAvatar(profile.name, "#4F46E5", "#7C3AED") },
    { label: "Deep Navy", url: buildMonogramAvatar(profile.name, "#0B1530", "#1D4ED8") },
  ];

  const masteredSkills = skills.filter((s) => s.status === "Mastered");

  const achievements = [
    {
      id: "ach-portfolio",
      title: "Portfolio Builder",
      detail: "Logged 5+ technical skills in portfolio",
      unlocked: skills.length >= 5,
      current: Math.min(skills.length, 5),
      target: 5,
      unit: "skills logged",
      howToEarn:
        "Add at least 5 technical or soft skills across categories in My Skill Portfolio to power accurate job readiness matching.",
      evidence: skills.slice(0, 5).map((s) => `${s.name} (${s.level})`),
      actionRoute: "/portfolio",
      actionLabel: "Open My Skill Portfolio",
    },
    {
      id: "ach-decoder",
      title: "Role Decoder",
      detail: "Analyzed at least 1 real job description",
      unlocked: jobAnalyses.length >= 1,
      current: Math.min(jobAnalyses.length, 1),
      target: 1,
      unit: "job analyzed",
      howToEarn:
        "Paste a job posting in Analyze Job (or decode a listing from Internships & Jobs) to uncover skill gaps and readiness.",
      evidence: jobAnalyses.slice(0, 4).map((j) => `${j.jobTitle} at ${j.companyName} (${j.result.readinessScore}%)`),
      actionRoute: "/analyze",
      actionLabel: "Analyze a Job",
    },
    {
      id: "ach-mock",
      title: "Assessment Challenger",
      detail: "Completed 2+ timed mock tests",
      unlocked: mockTestResults.length >= 2,
      current: Math.min(mockTestResults.length, 2),
      target: 2,
      unit: "mock tests completed",
      howToEarn:
        "Complete at least 2 timed assessments in the Mock Test Centre across DSA, SQL, Web Development, or Aptitude.",
      evidence: mockTestResults.slice(0, 4).map((m) => `${m.topic} (${m.percentage}%)`),
      actionRoute: "/mock-tests",
      actionLabel: "Go to Mock Test Centre",
    },
    {
      id: "ach-roadmap",
      title: "Roadmap Achiever",
      detail: "Completed 3+ learning roadmap topics",
      unlocked: metrics.completedTopics >= 3,
      current: Math.min(metrics.completedTopics, 3),
      target: 3,
      unit: "topics completed",
      howToEarn:
        "Mark at least 3 learning roadmap topics as completed while progressing toward your target career goal.",
      evidence: [`${metrics.completedTopics} of ${metrics.totalTopics} total roadmap topics completed (${metrics.roadmapProgress}%)`],
      actionRoute: "/roadmap",
      actionLabel: "Open Learning Roadmap",
    },
    {
      id: "ach-interview",
      title: "Interview Ready",
      detail: "Completed an AI Interview Coaching session",
      unlocked: interviewReports.length >= 1,
      current: Math.min(interviewReports.length, 1),
      target: 1,
      unit: "interview report earned",
      howToEarn:
        "Complete at least 1 practice interview (HR, Technical, Coding, or Project Explanation) and generate your performance report.",
      evidence: interviewReports.slice(0, 4).map((r) => `${r.mode} (${r.overallScore}%)`),
      actionRoute: "/interview",
      actionLabel: "Start Interview Practice",
    },
    {
      id: "ach-master",
      title: "Skill Master",
      detail: "Reached Mastered status on 2+ skills",
      unlocked: masteredSkills.length >= 2,
      current: Math.min(masteredSkills.length, 2),
      target: 2,
      unit: "skills mastered",
      howToEarn:
        "Update 2 or more skills in My Skill Portfolio to Mastered status as you build projects and pass mock tests.",
      evidence: masteredSkills.slice(0, 5).map((s) => `${s.name} (${s.category})`),
      actionRoute: "/portfolio",
      actionLabel: "Update Skills in Portfolio",
    },
  ];

  const selectedAchievement =
    achievements.find((a) => a.id === selectedAchievementId) || null;

  return (
    <div className="space-y-6">
      {savedNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Profile Header & Education */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-blue-50">
            <div className="flex items-center gap-4">
              <div className="relative group shrink-0">
                <img
                  src={profile.photoUrl}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 rounded-2xl object-cover border-2 border-blue-200 shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setPhotoModalOpen(true)}
                  aria-label="Change profile picture"
                  className="absolute -bottom-2 -right-2 h-8 w-8 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md flex items-center justify-center hover:from-blue-700 hover:to-violet-700 transition-all cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">{profile.name}</h2>
                <div className="text-sm text-slate-500">{profile.email}</div>
                <div className="flex flex-wrap items-center gap-3 mt-1.5">
                  <span className="text-xs font-semibold text-blue-600">
                    Target Career Goal: {profile.careerGoal}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPhotoModalOpen(true)}
                    className="text-xs font-semibold text-violet-600 hover:underline cursor-pointer"
                  >
                    Change Photo
                  </button>
                </div>
              </div>
            </div>

            {!editing ? (
              <button
                type="button"
                onClick={() => {
                  setForm({ ...profile });
                  setEditing(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
            )}
          </div>

          {!editing ? (
            <div className="pt-5 space-y-5">
              <p className="text-sm text-slate-700 leading-relaxed">{profile.bio}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-3.5">
                  <div className="text-[11px] font-semibold text-slate-500">College</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">{profile.college}</div>
                </div>
                <div className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-3.5">
                  <div className="text-[11px] font-semibold text-slate-500">Degree</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">{profile.degree}</div>
                </div>
                <div className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-3.5">
                  <div className="text-[11px] font-semibold text-slate-500">Branch</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">{profile.branch}</div>
                </div>
                <div className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-3.5">
                  <div className="text-[11px] font-semibold text-slate-500">Year of Study</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {profile.yearOfStudy}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="pt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">College</label>
                  <input
                    type="text"
                    value={form.college}
                    onChange={(e) => setForm({ ...form, college: e.target.value })}
                    className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Degree</label>
                  <input
                    type="text"
                    value={form.degree}
                    onChange={(e) => setForm({ ...form, degree: e.target.value })}
                    className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Branch</label>
                  <input
                    type="text"
                    value={form.branch}
                    onChange={(e) => setForm({ ...form, branch: e.target.value })}
                    className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Year of Study
                  </label>
                  <input
                    type="text"
                    value={form.yearOfStudy}
                    onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}
                    className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Career Goal
                </label>
                <select
                  value={form.careerGoal}
                  onChange={(e) => setForm({ ...form, careerGoal: e.target.value })}
                  className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                >
                  {CAREER_PATHS.map((c) => (
                    <option key={c.slug} value={c.title}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Bio</label>
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] p-3 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Profile</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Skill Match & Readiness Overview */}
        <div className="xl:col-span-4 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col items-center justify-between text-center">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Skill Match & Readiness
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Overall readiness across modules</p>
          </div>
          <div className="my-4">
            <CircularProgress
              value={metrics.readinessScore}
              size={148}
              strokeWidth={12}
              label="Match Score"
            />
          </div>
          <div className="w-full grid grid-cols-3 gap-2 pt-4 border-t border-blue-50 text-xs">
            <div>
              <div className="font-display text-base font-bold text-blue-700 tabular-nums">
                {metrics.avgMockScore}%
              </div>
              <div className="text-slate-500">Mock Avg</div>
            </div>
            <div>
              <div className="font-display text-base font-bold text-violet-700 tabular-nums">
                {metrics.avgInterviewScore}%
              </div>
              <div className="text-slate-500">Interview</div>
            </div>
            <div>
              <div className="font-display text-base font-bold text-emerald-700 tabular-nums">
                {metrics.roadmapProgress}%
              </div>
              <div className="text-slate-500">Roadmap</div>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Skills & Achievements */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 text-blue-600" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Technical Skills ({skills.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => navigate("/portfolio")}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              Manage Portfolio →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {skills.slice(0, 8).map((skill) => (
              <div
                key={skill.id}
                className="flex items-center justify-between rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2.5 text-xs"
              >
                <span className="font-semibold text-slate-800 truncate">{skill.name}</span>
                <span className="text-blue-600 font-medium shrink-0">{skill.level}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Award className="h-4.5 w-4.5 text-violet-600" />
              <h3 className="font-display text-base font-bold text-slate-900">Achievements</h3>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              {achievements.filter((a) => a.unlocked).length}/{achievements.length} unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {achievements.map((ach) => (
              <button
                key={ach.id}
                type="button"
                onClick={() => setSelectedAchievementId(ach.id)}
                className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  ach.unlocked
                    ? "border-blue-200 bg-blue-50/50 hover:border-blue-400 hover:bg-blue-50"
                    : "border-slate-200 bg-slate-50/70 hover:border-blue-300 hover:bg-blue-50/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold text-slate-900">
                    {ach.title}
                  </span>
                  <GraduationCap
                    className={`h-4 w-4 ${ach.unlocked ? "text-blue-600" : "text-slate-400"}`}
                  />
                </div>
                <p className="text-[11px] text-slate-600 mt-1">{ach.detail}</p>
                <div className="flex items-center justify-between text-[11px] font-semibold mt-2 text-blue-700">
                  <span>{ach.unlocked ? "Unlocked" : `${ach.current}/${ach.target} completed`}</span>
                  <ChevronRight className="h-3.5 w-3.5 text-blue-500" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Achievement Detail Modal */}
      {selectedAchievement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-blue-100 p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`h-11 w-11 rounded-xl flex items-center justify-center ${
                    selectedAchievement.unlocked
                      ? "bg-gradient-to-br from-blue-600 to-violet-600 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-blue-600">
                    {selectedAchievement.unlocked ? "Achievement Unlocked" : "In Progress"}
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {selectedAchievement.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAchievementId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="Close achievement details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                <span>Milestone Progress</span>
                <span className="font-mono text-blue-700 tabular-nums">
                  {selectedAchievement.current}/{selectedAchievement.target}{" "}
                  {selectedAchievement.unit}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-blue-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
                  style={{
                    width: `${Math.round(
                      (selectedAchievement.current / selectedAchievement.target) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-4 text-xs text-slate-700 leading-relaxed">
              <div className="font-bold text-slate-900 mb-1">How to Earn</div>
              <p>{selectedAchievement.howToEarn}</p>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-700 mb-2">
                Qualifying Activity
              </div>
              {selectedAchievement.evidence.length > 0 ? (
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {selectedAchievement.evidence.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2 rounded-lg border border-blue-100 bg-white px-3 py-2"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">
                  No qualifying activity recorded yet — click below to get started.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-blue-50">
              <button
                type="button"
                onClick={() => setSelectedAchievementId(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const route = selectedAchievement.actionRoute;
                  setSelectedAchievementId(null);
                  navigate(route);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <span>{selectedAchievement.actionLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Profile Photo Modal */}
      {photoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-blue-100 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Change Profile Photo
              </h3>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="Close photo dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Upload from computer */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-xs font-semibold text-white hover:from-blue-700 hover:to-violet-700 cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>Upload Photo from Device</span>
              </button>
              {photoError && <p className="text-xs text-rose-600 mt-1.5">{photoError}</p>}
            </div>

            {/* Quick Presets */}
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2">
                Or choose an avatar style
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {presetAvatars.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      updateProfile({ photoUrl: preset.url });
                      setForm((prev) => ({ ...prev, photoUrl: preset.url }));
                      setPhotoModalOpen(false);
                      showSavedToast("Profile photo updated.");
                    }}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-blue-100 p-2 hover:border-blue-400 hover:bg-blue-50/50 transition-colors cursor-pointer"
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <span className="text-[10px] font-medium text-slate-600 truncate w-full text-center">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom URL */}
            <form onSubmit={handleApplyUrl} className="space-y-2 pt-2 border-t border-blue-50">
              <label className="block text-xs font-semibold text-slate-700">
                Or paste an image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={customPhotoUrl}
                  onChange={(e) => setCustomPhotoUrl(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="flex-1 rounded-xl border border-blue-100 bg-[#F8FAFF] px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </form>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  updateProfile({ photoUrl: INITIAL_PROFILE.photoUrl });
                  setForm((prev) => ({ ...prev, photoUrl: INITIAL_PROFILE.photoUrl }));
                  setPhotoModalOpen(false);
                  showSavedToast("Profile photo reset to default.");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset to default</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
