export type SkillCategory =
  | "Programming"
  | "Web Development"
  | "Database"
  | "Cloud and DevOps"
  | "AI and Data Science"
  | "Core Computer Science"
  | "Developer Tools"
  | "Soft Skills";

export type SkillProficiency = "Beginner" | "Intermediate" | "Advanced" | "Expert";

export type SkillStatus = "Not Started" | "Learning" | "Practicing" | "Mastered";

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  level: SkillProficiency;
  status: SkillStatus;
  updatedAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  photoUrl: string;
  college: string;
  degree: string;
  branch: string;
  yearOfStudy: string;
  careerGoal: string;
  bio: string;
}

export interface LearningOrderStep {
  step: number;
  topic: string;
  reason: string;
  estimatedTime: string;
}

export interface JobAnalysisResult {
  roleExplanation: string;
  technicalSkills: string[];
  softSkills: string[];
  requiredQualifications: string;
  experienceRequirements: string;
  toolsAndTechnologies: string[];
  importantSkills: string[];
  matchedSkills: string[];
  missingSkills: string[];
  partialSkills: string[];
  readinessScore: number;
  recommendedLearningOrder: LearningOrderStep[];
}

export interface JobAnalysisRecord {
  id: string;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  createdAt: string;
  result: JobAnalysisResult;
}

export interface RoadmapTopic {
  id: string;
  title: string;
  completed: boolean;
}

export interface RoadmapResource {
  title: string;
  type: string;
}

export interface RoadmapStep {
  stepNumber: number;
  title: string;
  estimatedDuration: string;
  description: string;
  topics: RoadmapTopic[];
  resources: RoadmapResource[];
  projectRecommendation: string;
  interviewTask: string;
}

export interface LearningRoadmap {
  id: string;
  careerGoal: string;
  totalEstimatedDuration: string;
  overview: string;
  generatedAt: string;
  steps: RoadmapStep[];
}

export type MockTestTopic =
  | "Aptitude"
  | "Reasoning"
  | "Verbal Ability"
  | "Programming"
  | "DSA"
  | "DBMS"
  | "Operating Systems"
  | "Computer Networks"
  | "SQL"
  | "Web Development"
  | "AI/ML";

export type MockTestDifficulty = "Beginner" | "Intermediate" | "Advanced";

export interface MockTestQuestion {
  id: string;
  type: "mcq" | "coding";
  subtopic: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  starterCode: string;
  sampleSolution: string;
  explanation: string;
}

export interface QuestionResultItem {
  question: MockTestQuestion;
  userMcqIndex: number | null;
  userCodeAnswer: string;
  isCorrect: boolean;
  score: number;
  feedback?: string;
}

export interface SubtopicPerformance {
  subtopic: string;
  correct: number;
  total: number;
  percentage: number;
}

export interface MockTestResult {
  id: string;
  title: string;
  topic: MockTestTopic;
  difficulty: MockTestDifficulty;
  durationMinutes: number;
  timeTakenSeconds: number;
  score: number;
  totalQuestions: number;
  percentage: number;
  completedAt: string;
  subtopicPerformance: SubtopicPerformance[];
  weakTopics: string[];
  details: QuestionResultItem[];
}

export type InterviewMode =
  | "HR Interview"
  | "Technical Interview"
  | "Coding Interview"
  | "Project Explanation Interview";

export interface InterviewTurn {
  questionNumber: number;
  questionCategory: string;
  question: string;
  answer: string;
  score: number;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
  improvedAnswer: string;
}

export interface InterviewReport {
  id: string;
  mode: InterviewMode;
  targetRole: string;
  completedAt: string;
  overallScore: number;
  readinessVerdict: string;
  communicationScore: number;
  technicalAccuracyScore: number;
  problemSolvingScore: number;
  executiveSummary: string;
  topStrengths: string[];
  priorityImprovements: string[];
  actionPlan: string[];
  turns: InterviewTurn[];
}

export interface CareerPathInfo {
  slug: string;
  title: string;
  tagline: string;
  demandLabel: string;
  avgTimeline: string;
  roleExplanation: string;
  requiredSkills: string[];
  importantTechnologies: string[];
  learningOrder: Array<{ step: string; detail: string }>;
  beginnerProjects: string[];
  advancedProjects: string[];
  interviewTopics: string[];
  fresherPreparation: string[];
  experiencedPreparation: string[];
}
