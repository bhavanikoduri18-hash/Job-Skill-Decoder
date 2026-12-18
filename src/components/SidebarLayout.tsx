import React, { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Briefcase,
  Building2,
  ClipboardCheck,
  Compass,
  FileSearch,
  Home,
  Layers,
  LogOut,
  Map,
  Menu,
  MessageSquare,
  TrendingUp,
  User,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", to: "/", icon: Home },
  { label: "Analyze Job", to: "/analyze", icon: FileSearch },
  { label: "My Skill Portfolio", to: "/portfolio", icon: Layers },
  { label: "Learning Roadmap", to: "/roadmap", icon: Map },
  { label: "Learning Progress", to: "/progress", icon: TrendingUp },
  { label: "Mock Test Centre", to: "/mock-tests", icon: ClipboardCheck },
  { label: "Interview Preparation", to: "/interview", icon: MessageSquare },
  { label: "Career Paths", to: "/careers", icon: Compass },
  { label: "Internships & Jobs", to: "/opportunities", icon: Building2 },
  { label: "My Profile", to: "/profile", icon: User },
];

const PAGE_TITLES: Array<{ match: string; title: string; subtitle: string }> = [
  { match: "/analyze/results", title: "Job Analysis Results", subtitle: "Decoded skills, gaps, and readiness breakdown" },
  { match: "/analyze", title: "Analyze Job", subtitle: "Paste any job description to decode required skills with AI" },
  { match: "/portfolio", title: "My Skill Portfolio", subtitle: "Manage your technical & soft skill inventory" },
  { match: "/roadmap", title: "Learning Roadmap", subtitle: "Step-by-step personalized career progression" },
  { match: "/progress", title: "Learning Progress", subtitle: "Track milestones, scores, and skill mastery over time" },
  { match: "/mock-tests", title: "Mock Test Centre", subtitle: "Timed topic assessments with instant explanations" },
  { match: "/interview", title: "Interview Preparation", subtitle: "Interactive AI interviewer with live evaluation" },
  { match: "/careers/", title: "Career Blueprint", subtitle: "Role roadmap, projects, and interview preparation" },
  { match: "/careers", title: "Career Paths", subtitle: "Explore high-growth software & data roles" },
  { match: "/opportunities", title: "Internships & Job Opportunities", subtitle: "Curated internships for freshers and entry-level tech openings" },
  { match: "/profile", title: "My Profile", subtitle: "Academic profile, career goal, and achievements" },
  { match: "/", title: "Dashboard", subtitle: "Your job readiness overview and next actions" },
];

export function SidebarLayout({ children }: { children: React.ReactNode }) {
  const { profile, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pageMeta =
    PAGE_TITLES.find((p) =>
      p.match === "/" ? location.pathname === "/" : location.pathname.startsWith(p.match)
    ) || PAGE_TITLES[PAGE_TITLES.length - 1];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0B1530] text-slate-100 select-none">
      {/* Brand Logo & Tagline */}
      <div className="px-5 py-6 border-b border-white/10">
        <button
          type="button"
          onClick={() => {
            navigate("/");
            setMobileOpen(false);
          }}
          className="flex items-center gap-3 text-left w-full group focus:outline-none"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-600/30">
            <Briefcase className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap">
              Job Skill Decoder
            </div>
            <div className="text-xs text-blue-300/90 truncate">Decode roles. Master skills.</div>
          </div>
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.to === "/"
              ? location.pathname === "/"
              : location.pathname === item.to || location.pathname.startsWith(item.to + "/");

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                isActive
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/35"
                  : "text-slate-300 hover:bg-white/8 hover:text-white"
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-white" : "text-blue-300/80"}`} />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Sidebar Bottom Logout */}
      <div className="p-3 border-t border-white/10">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:bg-rose-500/15 hover:text-rose-200 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0 text-rose-300/80" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F8FF]">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen z-30 shadow-xl shadow-slate-900/10">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-3 rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-blue-100 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl border border-blue-100 bg-blue-50/70 p-2 text-slate-700 hover:bg-blue-100 transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
                {pageMeta.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 truncate">{pageMeta.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/analyze")}
              className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:from-blue-700 hover:to-violet-700 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileSearch className="h-3.5 w-3.5" />
              <span>Decode New Job</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="flex items-center gap-2.5 rounded-xl border border-blue-100 bg-blue-50/50 px-2.5 py-1.5 hover:bg-blue-50 transition-colors cursor-pointer"
            >
              <img
                src={profile.photoUrl}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-lg object-cover border border-blue-200"
              />
              <div className="hidden md:block text-left">
                <div className="text-xs font-semibold text-slate-900 leading-tight whitespace-nowrap">
                  {profile.name}
                </div>
                <div className="text-[11px] text-blue-600 leading-tight whitespace-nowrap">
                  {profile.careerGoal}
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
