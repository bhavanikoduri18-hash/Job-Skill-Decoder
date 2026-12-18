import React, { useMemo, useState } from "react";
import { Edit2, Plus, Search, Trash2, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { SKILL_CATEGORIES } from "../data/careers";
import { SkillCategory, SkillItem, SkillProficiency, SkillStatus } from "../types";

const PROFICIENCY_LEVELS: SkillProficiency[] = ["Beginner", "Intermediate", "Advanced", "Expert"];
const LEARNING_STATUSES: SkillStatus[] = ["Not Started", "Learning", "Practicing", "Mastered"];

const LEVEL_PERCENT: Record<SkillProficiency, number> = {
  Beginner: 25,
  Intermediate: 55,
  Advanced: 80,
  Expert: 100,
};

export function SkillPortfolioPage() {
  const { skills, addSkill, updateSkill, removeSkill } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);

  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState<SkillCategory>("Programming");
  const [formLevel, setFormLevel] = useState<SkillProficiency>("Intermediate");
  const [formStatus, setFormStatus] = useState<SkillStatus>("Learning");

  const filteredSkills = useMemo(() => {
    return skills.filter((s) => {
      const matchesCategory = selectedCategory === "All" || s.category === selectedCategory;
      const matchesSearch =
        !searchQuery.trim() ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [skills, selectedCategory, searchQuery]);

  const openAddModal = () => {
    setEditingSkill(null);
    setFormName("");
    setFormCategory(
      selectedCategory !== "All" ? (selectedCategory as SkillCategory) : "Programming"
    );
    setFormLevel("Intermediate");
    setFormStatus("Learning");
    setModalOpen(true);
  };

  const openEditModal = (skill: SkillItem) => {
    setEditingSkill(skill);
    setFormName(skill.name);
    setFormCategory(skill.category);
    setFormLevel(skill.level);
    setFormStatus(skill.status);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    if (editingSkill) {
      updateSkill(editingSkill.id, {
        name: formName.trim(),
        category: formCategory,
        level: formLevel,
        status: formStatus,
      });
    } else {
      addSkill({
        name: formName.trim(),
        category: formCategory,
        level: formLevel,
        status: formStatus,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Search & Add Bar */}
      <section className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills by name or category..."
              className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none transition-colors"
            />
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {filteredSkills.length} of {skills.length} skills
            </span>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:from-blue-700 hover:to-violet-700 transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Add Skill</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === "All"
                ? "bg-blue-600 text-white"
                : "bg-[#F4F8FF] text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            All Categories ({skills.length})
          </button>
          {SKILL_CATEGORIES.map((cat) => {
            const count = skills.filter((s) => s.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white"
                    : "bg-[#F4F8FF] text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {/* Skills Grid */}
      {filteredSkills.length === 0 ? (
        <div className="rounded-2xl bg-white border border-blue-100 p-12 text-center shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)]">
          <h3 className="font-display text-lg font-bold text-slate-900">No Matching Skills</h3>
          <p className="text-sm text-slate-500 mt-1 mb-5">
            Add your technical or soft skills to track proficiency and power accurate job gap analysis.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Your First Skill</span>
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredSkills.map((skill) => {
            const pct = LEVEL_PERCENT[skill.level];
            return (
              <div
                key={skill.id}
                className="rounded-2xl bg-white border border-blue-100 p-5 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.08)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-blue-600 truncate">
                        {skill.category}
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900 truncate mt-0.5">
                        {skill.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(skill)}
                        aria-label={`Edit ${skill.name}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSkill(skill.id)}
                        aria-label={`Remove ${skill.name}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Proficiency Progress */}
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-500">Proficiency: {skill.level}</span>
                      <span className="font-mono font-semibold text-slate-800 tabular-nums">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-blue-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-blue-50 flex items-center justify-between text-xs">
                  <span
                    className={`font-semibold ${
                      skill.status === "Mastered"
                        ? "text-emerald-700"
                        : skill.status === "Practicing"
                          ? "text-blue-700"
                          : skill.status === "Learning"
                            ? "text-violet-700"
                            : "text-slate-500"
                    }`}
                  >
                    Status: {skill.status}
                  </span>
                  <span className="text-slate-400 tabular-nums">Updated {skill.updatedAt}</span>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-blue-100 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editingSkill ? "Edit Skill" : "Add New Skill"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label htmlFor="skill-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Skill Name
                </label>
                <input
                  id="skill-name"
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. React, Docker, System Design"
                  className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="skill-cat" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Category
                </label>
                <select
                  id="skill-cat"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as SkillCategory)}
                  className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="skill-level" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Proficiency Level
                  </label>
                  <select
                    id="skill-level"
                    value={formLevel}
                    onChange={(e) => setFormLevel(e.target.value as SkillProficiency)}
                    className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  >
                    {PROFICIENCY_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="skill-status" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Learning Status
                  </label>
                  <select
                    id="skill-status"
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as SkillStatus)}
                    className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  >
                    {LEARNING_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2 text-xs font-semibold text-white hover:from-blue-700 hover:to-violet-700 cursor-pointer"
                >
                  {editingSkill ? "Save Changes" : "Add Skill"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
