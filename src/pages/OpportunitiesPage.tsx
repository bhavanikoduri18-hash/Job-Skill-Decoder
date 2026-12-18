import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  FileSearch,
  GraduationCap,
  MapPin,
  Search,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { FRESHERS_OPPORTUNITIES, OpportunityItem } from "../data/opportunities";

type OpportunityFilter =
  | "All"
  | "Internship"
  | "Full-Time Fresher"
  | "Remote"
  | "Saved"
  | "Applied";

export function OpportunitiesPage() {
  const navigate = useNavigate();
  const {
    skills,
    savedOpportunityIds,
    appliedOpportunityIds,
    toggleSaveOpportunity,
    toggleApplyOpportunity,
  } = useApp();

  const [filter, setFilter] = useState<OpportunityFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOpp, setSelectedOpp] = useState<OpportunityItem | null>(
    FRESHERS_OPPORTUNITIES[0]
  );

  const portfolioLower = skills.map((s) => s.name.toLowerCase());

  const computeMatch = (opp: OpportunityItem) => {
    const matched = opp.requiredSkills.filter((req) =>
      portfolioLower.some((p) => p.includes(req.toLowerCase()) || req.toLowerCase().includes(p))
    );
    const pct =
      opp.requiredSkills.length > 0
        ? Math.round((matched.length / opp.requiredSkills.length) * 100)
        : 0;
    return { matchedCount: matched.length, pct, matchedSet: new Set(matched) };
  };

  const filteredOpportunities = useMemo(() => {
    return FRESHERS_OPPORTUNITIES.filter((opp) => {
      const matchesFilter =
        filter === "All"
          ? true
          : filter === "Remote"
            ? opp.workMode === "Remote"
            : filter === "Saved"
              ? savedOpportunityIds.includes(opp.id)
              : filter === "Applied"
                ? appliedOpportunityIds.includes(opp.id)
                : opp.type === filter;

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        opp.title.toLowerCase().includes(q) ||
        opp.company.toLowerCase().includes(q) ||
        opp.location.toLowerCase().includes(q) ||
        opp.careerTrack.toLowerCase().includes(q) ||
        opp.requiredSkills.some((s) => s.toLowerCase().includes(q));

      return matchesFilter && matchesSearch;
    });
  }, [filter, searchQuery, savedOpportunityIds, appliedOpportunityIds]);

  const handleDecodeOpportunity = (opp: OpportunityItem) => {
    navigate("/analyze", {
      state: {
        jobTitle: opp.title,
        companyName: opp.company,
        jobDescription: opp.description,
      },
    });
  };

  const filterTabs: Array<{ id: OpportunityFilter; label: string }> = [
    { id: "All", label: `All (${FRESHERS_OPPORTUNITIES.length})` },
    {
      id: "Internship",
      label: `Internships for Freshers (${
        FRESHERS_OPPORTUNITIES.filter((o) => o.type === "Internship").length
      })`,
    },
    {
      id: "Full-Time Fresher",
      label: `Fresher Jobs (${
        FRESHERS_OPPORTUNITIES.filter((o) => o.type === "Full-Time Fresher").length
      })`,
    },
    { id: "Remote", label: "Remote" },
    { id: "Saved", label: `Saved (${savedOpportunityIds.length})` },
    { id: "Applied", label: `Applied (${appliedOpportunityIds.length})` },
  ];

  return (
    <div className="space-y-6">
      {/* Top Search & Filter Bar */}
      <section className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Internships for Freshers &amp; Entry-Level Jobs
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Matched against your Skill Portfolio. Click &quot;Decode Role &amp; Gaps&quot; on any listing to analyze requirements with Gemini.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search role, company, city, or skill..."
              className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? "bg-blue-600 text-white"
                  : "bg-[#F4F8FF] text-slate-600 hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Split List & Details View */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Listings Column */}
        <div className="xl:col-span-7 space-y-4">
          {filteredOpportunities.length === 0 ? (
            <div className="rounded-2xl bg-white border border-blue-100 p-10 text-center shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
              <h3 className="font-display text-base font-bold text-slate-900">
                No Matching Opportunities
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Try switching filters or clearing your search query.
              </p>
            </div>
          ) : (
            filteredOpportunities.map((opp) => {
              const { pct, matchedCount } = computeMatch(opp);
              const isSelected = selectedOpp?.id === opp.id;
              const isSaved = savedOpportunityIds.includes(opp.id);
              const isApplied = appliedOpportunityIds.includes(opp.id);

              return (
                <div
                  key={opp.id}
                  onClick={() => setSelectedOpp(opp)}
                  className={`rounded-2xl bg-white border p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] transition-all cursor-pointer ${
                    isSelected
                      ? "border-blue-500 ring-2 ring-blue-500/15"
                      : "border-blue-100 hover:border-blue-300"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold mb-1">
                        <span
                          className={
                            opp.type === "Internship" ? "text-violet-700" : "text-blue-700"
                          }
                        >
                          {opp.type}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-600">{opp.workMode}</span>
                        {isApplied && (
                          <>
                            <span className="text-slate-300">·</span>
                            <span className="text-emerald-700">Applied</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                        {opp.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mt-1">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                          <Building2 className="h-3.5 w-3.5 text-blue-600" />
                          {opp.company}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {opp.location}
                        </span>
                        <span className="font-semibold text-emerald-700 tabular-nums">
                          {opp.compensation}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-display text-lg font-bold text-blue-700 tabular-nums">
                        {pct}%
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {matchedCount}/{opp.requiredSkills.length} skills match
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-blue-50 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 truncate">
                      Skills: {opp.requiredSkills.join(", ")}
                    </span>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSaveOpportunity(opp.id);
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-semibold transition-colors cursor-pointer ${
                          isSaved
                            ? "border-blue-300 bg-blue-50 text-blue-700"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        <span>{isSaved ? "Saved" : "Save"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDecodeOpportunity(opp);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-1.5 font-semibold text-white cursor-pointer"
                      >
                        <FileSearch className="h-3.5 w-3.5" />
                        <span>Decode Role</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Opportunity Detail Panel */}
        <div className="xl:col-span-5 xl:sticky xl:top-24">
          {selectedOpp && (
            <div className="rounded-2xl bg-white border border-blue-100 p-6 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-blue-600 mb-1">
                  <span>
                    {selectedOpp.type} · {selectedOpp.careerTrack}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 font-normal tabular-nums">
                    <Clock className="h-3 w-3" />
                    Posted {selectedOpp.postedDate}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {selectedOpp.title}
                </h3>
                <div className="text-sm font-medium text-slate-700 mt-1">
                  {selectedOpp.company} · {selectedOpp.location} ({selectedOpp.workMode})
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-3">
                  <div className="text-slate-500 font-semibold">Stipend / CTC</div>
                  <div className="text-sm font-bold text-emerald-700 mt-0.5 tabular-nums">
                    {selectedOpp.compensation}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-3">
                  <div className="text-slate-500 font-semibold">Duration / Experience</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {selectedOpp.durationOrExp}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-blue-50/60 border border-blue-100 p-3.5 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-blue-900 mb-1">
                  <GraduationCap className="h-4 w-4 text-blue-600" />
                  <span>Eligibility</span>
                </div>
                <p className="text-slate-700">{selectedOpp.eligibility}</p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Required Skills Check
                </h4>
                <div className="space-y-1.5">
                  {(() => {
                    const { matchedSet } = computeMatch(selectedOpp);
                    return selectedOpp.requiredSkills.map((sk) => {
                      const hasSkill = matchedSet.has(sk);
                      return (
                        <div
                          key={sk}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                            hasSkill
                              ? "border-emerald-200 bg-emerald-50/50 text-emerald-900"
                              : "border-blue-100 bg-[#F8FAFF] text-slate-800"
                          }`}
                        >
                          <span className="font-medium">{sk}</span>
                          <span className={hasSkill ? "font-semibold text-emerald-700" : "text-amber-700 font-medium"}>
                            {hasSkill ? "Matched" : "Gap"}
                          </span>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Role Details
                </h4>
                <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed max-h-48 overflow-y-auto pr-1">
                  {selectedOpp.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2 border-t border-blue-50">
                <button
                  type="button"
                  onClick={() => toggleApplyOpportunity(selectedOpp.id)}
                  className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                    appliedOpportunityIds.includes(selectedOpp.id)
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-gradient-to-r from-blue-600 to-violet-600 text-white hover:from-blue-700 hover:to-violet-700"
                  }`}
                >
                  {appliedOpportunityIds.includes(selectedOpp.id) ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Marked as Applied</span>
                    </>
                  ) : (
                    <>
                      <Briefcase className="h-4 w-4" />
                      <span>Apply / Track Application</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleDecodeOpportunity(selectedOpp)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                >
                  <FileSearch className="h-4 w-4" />
                  <span>Decode Role &amp; Gaps</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
