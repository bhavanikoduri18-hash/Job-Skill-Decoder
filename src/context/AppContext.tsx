import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  INITIAL_MOCK_RESULTS,
  INITIAL_PROFILE,
  INITIAL_ROADMAP,
  INITIAL_SKILLS,
} from "../data/careers";
import {
  InterviewReport,
  JobAnalysisRecord,
  LearningRoadmap,
  MockTestResult,
  SkillItem,
  UserProfile,
} from "../types";

interface AppState {
  isAuthenticated: boolean;
  profile: UserProfile;
  skills: SkillItem[];
  jobAnalyses: JobAnalysisRecord[];
  roadmap: LearningRoadmap;
  mockTestResults: MockTestResult[];
  interviewReports: InterviewReport[];
  savedOpportunityIds: string[];
  appliedOpportunityIds: string[];
}

const STORAGE_KEY = "job_skill_decoder_state_v1";

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      return {
        isAuthenticated: parsed.isAuthenticated ?? true,
        profile: parsed.profile ? { ...INITIAL_PROFILE, ...parsed.profile } : INITIAL_PROFILE,
        skills: Array.isArray(parsed.skills) ? parsed.skills : INITIAL_SKILLS,
        jobAnalyses: Array.isArray(parsed.jobAnalyses) ? parsed.jobAnalyses : [],
        roadmap: parsed.roadmap || INITIAL_ROADMAP,
        mockTestResults: Array.isArray(parsed.mockTestResults)
          ? parsed.mockTestResults
          : INITIAL_MOCK_RESULTS,
        interviewReports: Array.isArray(parsed.interviewReports) ? parsed.interviewReports : [],
        savedOpportunityIds: Array.isArray(parsed.savedOpportunityIds)
          ? parsed.savedOpportunityIds
          : [],
        appliedOpportunityIds: Array.isArray(parsed.appliedOpportunityIds)
          ? parsed.appliedOpportunityIds
          : [],
      };
    }
  } catch {
    // Fallback to initial state if storage is unreadable
  }
  return {
    isAuthenticated: true,
    profile: INITIAL_PROFILE,
    skills: INITIAL_SKILLS,
    jobAnalyses: [],
    roadmap: INITIAL_ROADMAP,
    mockTestResults: INITIAL_MOCK_RESULTS,
    interviewReports: [],
    savedOpportunityIds: [],
    appliedOpportunityIds: [],
  };
}

interface AppContextValue extends AppState {
  login: (name?: string, email?: string) => void;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  addSkill: (skill: Omit<SkillItem, "id" | "updatedAt">) => void;
  updateSkill: (id: string, updates: Partial<Omit<SkillItem, "id">>) => void;
  removeSkill: (id: string) => void;
  saveJobAnalysis: (record: JobAnalysisRecord) => void;
  setRoadmap: (roadmap: LearningRoadmap) => void;
  toggleRoadmapTopic: (stepNumber: number, topicId: string) => void;
  addMockTestResult: (result: MockTestResult) => void;
  addInterviewReport: (report: InterviewReport) => void;
  toggleSaveOpportunity: (id: string) => void;
  toggleApplyOpportunity: (id: string) => void;
  metrics: {
    readinessScore: number;
    roadmapProgress: number;
    completedTopics: number;
    totalTopics: number;
    avgMockScore: number;
    avgInterviewScore: number;
    masteredSkillsCount: number;
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const login = (name?: string, email?: string) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      profile: {
        ...prev.profile,
        name: name?.trim() ? name.trim() : prev.profile.name,
        email: email?.trim() ? email.trim() : prev.profile.email,
      },
    }));
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }));
  };

  const addSkill = (skill: Omit<SkillItem, "id" | "updatedAt">) => {
    const newItem: SkillItem = {
      ...skill,
      id: `sk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      skills: [newItem, ...prev.skills],
    }));
  };

  const updateSkill = (id: string, updates: Partial<Omit<SkillItem, "id">>) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) =>
        s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString().slice(0, 10) } : s
      ),
    }));
  };

  const removeSkill = (id: string) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.id !== id),
    }));
  };

  const saveJobAnalysis = (record: JobAnalysisRecord) => {
    setState((prev) => ({
      ...prev,
      jobAnalyses: [record, ...prev.jobAnalyses.filter((j) => j.id !== record.id)].slice(0, 20),
    }));
  };

  const setRoadmap = (roadmap: LearningRoadmap) => {
    setState((prev) => ({ ...prev, roadmap }));
  };

  const toggleRoadmapTopic = (stepNumber: number, topicId: string) => {
    setState((prev) => ({
      ...prev,
      roadmap: {
        ...prev.roadmap,
        steps: prev.roadmap.steps.map((step) =>
          step.stepNumber === stepNumber
            ? {
                ...step,
                topics: step.topics.map((topic) =>
                  topic.id === topicId ? { ...topic, completed: !topic.completed } : topic
                ),
              }
            : step
        ),
      },
    }));
  };

  const addMockTestResult = (result: MockTestResult) => {
    setState((prev) => ({
      ...prev,
      mockTestResults: [result, ...prev.mockTestResults].slice(0, 30),
    }));
  };

  const addInterviewReport = (report: InterviewReport) => {
    setState((prev) => ({
      ...prev,
      interviewReports: [report, ...prev.interviewReports].slice(0, 20),
    }));
  };

  const toggleSaveOpportunity = (id: string) => {
    setState((prev) => {
      const exists = prev.savedOpportunityIds.includes(id);
      return {
        ...prev,
        savedOpportunityIds: exists
          ? prev.savedOpportunityIds.filter((item) => item !== id)
          : [id, ...prev.savedOpportunityIds],
      };
    });
  };

  const toggleApplyOpportunity = (id: string) => {
    setState((prev) => {
      const exists = prev.appliedOpportunityIds.includes(id);
      return {
        ...prev,
        appliedOpportunityIds: exists
          ? prev.appliedOpportunityIds.filter((item) => item !== id)
          : [id, ...prev.appliedOpportunityIds],
      };
    });
  };

  const metrics = useMemo(() => {
    const allTopics = state.roadmap.steps.flatMap((s) => s.topics);
    const completedTopics = allTopics.filter((t) => t.completed).length;
    const totalTopics = allTopics.length;
    const roadmapProgress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

    const avgMockScore =
      state.mockTestResults.length > 0
        ? Math.round(
            state.mockTestResults.reduce((acc, r) => acc + r.percentage, 0) /
              state.mockTestResults.length
          )
        : 0;

    const avgInterviewScore =
      state.interviewReports.length > 0
        ? Math.round(
            state.interviewReports.reduce((acc, r) => acc + r.overallScore, 0) /
              state.interviewReports.length
          )
        : 76;

    const masteredSkillsCount = state.skills.filter(
      (s) => s.status === "Mastered" || s.level === "Advanced" || s.level === "Expert"
    ).length;

    const skillScore = Math.min(100, Math.round((state.skills.length / 12) * 75 + masteredSkillsCount * 4));
    const latestJobScore =
      state.jobAnalyses.length > 0 ? state.jobAnalyses[0].result.readinessScore : null;

    const readinessScore =
      latestJobScore !== null
        ? Math.round(latestJobScore * 0.4 + skillScore * 0.25 + roadmapProgress * 0.2 + avgMockScore * 0.15)
        : Math.round(skillScore * 0.4 + roadmapProgress * 0.3 + avgMockScore * 0.3);

    return {
      readinessScore: Math.min(100, Math.max(12, readinessScore)),
      roadmapProgress,
      completedTopics,
      totalTopics,
      avgMockScore,
      avgInterviewScore,
      masteredSkillsCount,
    };
  }, [state.skills, state.roadmap, state.mockTestResults, state.interviewReports, state.jobAnalyses]);

  return (
    <AppContext.Provider
      value={{
        ...state,
        login,
        logout,
        updateProfile,
        addSkill,
        updateSkill,
        removeSkill,
        saveJobAnalysis,
        setRoadmap,
        toggleRoadmapTopic,
        addMockTestResult,
        addInterviewReport,
        toggleSaveOpportunity,
        toggleApplyOpportunity,
        metrics,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
