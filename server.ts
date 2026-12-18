import "dotenv/config";
import express, { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const MODEL_PRIORITY = ["gemini-3.5-flash-lite", "gemini-4-hydrogen"] as const;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add it in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function parseJsonResponse<T>(text: string | undefined, fallbackMsg: string): T {
  if (!text) {
    throw new Error(fallbackMsg);
  }
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/, "")
    .trim();
  return JSON.parse(cleaned) as T;
}

function isRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: number })?.status;
  return status === 429 || msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("Rate limit");
}

function isRetryableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: number })?.status;
  return (
    isRateLimitError(err) ||
    status === 503 ||
    status === 502 ||
    status === 504 ||
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("high demand")
  );
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes("API_KEY_INVALID") || msg.includes("403") || msg.includes("PERMISSION_DENIED")) {
    return {
      status: 403,
      message: "Gemini API key permission issue. Please check GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (isRateLimitError(err)) {
    return {
      status: 429,
      message: "Gemini API rate limit reached across available models. Please wait a moment and try again.",
    };
  }
  if (isRetryableError(err)) {
    return {
      status: 503,
      message: "Gemini service is temporarily busy. Please click again in a few seconds.",
    };
  }
  return {
    status: 500,
    message: msg || "Failed to process request with Gemini API.",
  };
}

async function runStructuredInteraction<T>(params: {
  input: string;
  system_instruction: string;
  schema: Record<string, unknown>;
  fallbackError: string;
}): Promise<T> {
  const ai = getAiClient();
  let lastError: unknown;

  for (const model of MODEL_PRIORITY) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const interaction = await ai.interactions.create({
          model,
          input: params.input,
          system_instruction: params.system_instruction,
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: params.schema,
          },
        });
        return parseJsonResponse<T>(interaction.output_text, params.fallbackError);
      } catch (err) {
        lastError = err;
        if (isRetryableError(err)) {
          if (attempt < 2) {
            await new Promise((r) => setTimeout(r, 900 * (attempt + 1)));
            continue;
          }
          break;
        }
        throw err;
      }
    }
  }

  throw lastError;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // 1. Analyze Job Description
  app.post("/api/analyze-job", async (req: Request, res: Response) => {
    try {
      const { jobTitle, companyName, jobDescription, userSkills } = req.body as {
        jobTitle?: string;
        companyName?: string;
        jobDescription?: string;
        userSkills?: Array<{ name: string; level: string; status: string }>;
      };

      if (!jobDescription || jobDescription.trim().length < 20) {
        res.status(400).json({
          error: "Please provide a detailed job description (at least 20 characters).",
        });
        return;
      }

      const prompt = `Analyze the following job posting strictly based on the text provided.
CRITICAL RULE: Only identify information that is explicitly supported by or directly stated in the job description. If any category (such as requiredQualifications, experienceRequirements, softSkills, toolsAndTechnologies, etc.) is missing or not mentioned in the job description, return "Not specified" for string fields or ["Not specified"] for string array fields. Never invent requirements that are absent from the text.

Job Title: ${jobTitle?.trim() || "Not specified"}
Company Name: ${companyName?.trim() || "Not specified"}
Job Description:
"""
${jobDescription.trim()}
"""

Candidate's Current Skill Portfolio:
${userSkills && userSkills.length > 0 ? userSkills.map((s) => `- ${s.name} (${s.level}, ${s.status})`).join("\n") : "No skills logged yet."}

Compare the extracted job requirements against the candidate's current skill portfolio to compute:
- matchedSkills: skills the candidate already possesses that align with the JD
- missingSkills: skills required or important in the JD that the candidate has not logged or hasn't learned yet
- partialSkills: skills where the candidate has a beginner/learning level or adjacent skill
- readinessScore: integer 0-100 reflecting realistic fit based on matched vs total important requirements
- recommendedLearningOrder: ordered steps to close the gaps for this specific role.`;

      const parsed = await runStructuredInteraction({
        input: prompt,
        system_instruction:
          "You are an expert technical career analyst. Strictly extract factual details from job postings without hallucinating absent requirements. Return valid JSON matching the requested schema.",
        fallbackError: "Empty response from Gemini while analyzing job.",
        schema: {
          type: "object",
          properties: {
            roleExplanation: { type: "string" },
            technicalSkills: { type: "array", items: { type: "string" } },
            softSkills: { type: "array", items: { type: "string" } },
            requiredQualifications: { type: "string" },
            experienceRequirements: { type: "string" },
            toolsAndTechnologies: { type: "array", items: { type: "string" } },
            importantSkills: { type: "array", items: { type: "string" } },
            matchedSkills: { type: "array", items: { type: "string" } },
            missingSkills: { type: "array", items: { type: "string" } },
            partialSkills: { type: "array", items: { type: "string" } },
            readinessScore: { type: "integer" },
            recommendedLearningOrder: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  step: { type: "integer" },
                  topic: { type: "string" },
                  reason: { type: "string" },
                  estimatedTime: { type: "string" },
                },
                required: ["step", "topic", "reason", "estimatedTime"],
              },
            },
          },
          required: [
            "roleExplanation",
            "technicalSkills",
            "softSkills",
            "requiredQualifications",
            "experienceRequirements",
            "toolsAndTechnologies",
            "importantSkills",
            "matchedSkills",
            "missingSkills",
            "partialSkills",
            "readinessScore",
            "recommendedLearningOrder",
          ],
        },
      });

      res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 2. Generate Personalized Learning Roadmap
  app.post("/api/generate-roadmap", async (req: Request, res: Response) => {
    try {
      const { careerGoal, currentSkills, experienceLevel } = req.body as {
        careerGoal?: string;
        currentSkills?: Array<{ name: string; level: string; status: string }>;
        experienceLevel?: string;
      };

      if (!careerGoal) {
        res.status(400).json({ error: "Career goal is required." });
        return;
      }

      const prompt = `Build a personalized, structured learning roadmap for someone targeting the role: "${careerGoal}".
Experience level: ${experienceLevel || "Fresher / Early Career"}.
Current skills:
${currentSkills && currentSkills.length > 0 ? currentSkills.map((s) => `- ${s.name} (${s.level}, ${s.status})`).join("\n") : "Starting from fundamentals"}

Create 5 sequential, practical steps. Each step must include:
- stepNumber (1..5)
- title
- estimatedDuration (e.g., "2 Weeks", "3 Weeks")
- description
- topics: 3 to 4 specific checkable sub-topics
- resources: 2 specific learning resource titles/types
- projectRecommendation: a concrete hands-on mini-project for this step
- interviewTask: a specific interview prep task for this step`;

      const parsed = await runStructuredInteraction({
        input: prompt,
        system_instruction:
          "You are a senior engineering mentor creating practical, industry-aligned learning roadmaps.",
        fallbackError: "Empty response from Gemini while generating roadmap.",
        schema: {
          type: "object",
          properties: {
            careerGoal: { type: "string" },
            totalEstimatedDuration: { type: "string" },
            overview: { type: "string" },
            steps: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  stepNumber: { type: "integer" },
                  title: { type: "string" },
                  estimatedDuration: { type: "string" },
                  description: { type: "string" },
                  topics: { type: "array", items: { type: "string" } },
                  resources: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        title: { type: "string" },
                        type: { type: "string" },
                      },
                      required: ["title", "type"],
                    },
                  },
                  projectRecommendation: { type: "string" },
                  interviewTask: { type: "string" },
                },
                required: [
                  "stepNumber",
                  "title",
                  "estimatedDuration",
                  "description",
                  "topics",
                  "resources",
                  "projectRecommendation",
                  "interviewTask",
                ],
              },
            },
          },
          required: ["careerGoal", "totalEstimatedDuration", "overview", "steps"],
        },
      });

      res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 3. Generate Mock Test Questions
  app.post("/api/generate-mock-test", async (req: Request, res: Response) => {
    try {
      const { topic, difficulty, durationMinutes } = req.body as {
        topic?: string;
        difficulty?: string;
        durationMinutes?: number;
      };

      if (!topic || !difficulty) {
        res.status(400).json({ error: "Topic and difficulty are required." });
        return;
      }

      const questionCount = durationMinutes === 30 ? 10 : durationMinutes === 20 ? 8 : 6;

      const prompt = `Generate a mock assessment for:
- Subject/Topic: ${topic}
- Difficulty: ${difficulty}
- Question count: ${questionCount} questions total.
Include a realistic mix: mostly Multiple Choice Questions (type: "mcq") with 4 distinct options, AND 1 or 2 practical Coding / Problem-Solving Questions (type: "coding") where appropriate (for Aptitude/Reasoning/Verbal Ability, all questions can be "mcq", while for Programming/DSA/DBMS/OS/CN/SQL/Web Development/AI-ML include 1-2 "coding" questions with starterCode and a clear expected solution).

For EVERY question provide:
- id (q1, q2, ...)
- type ("mcq" or "coding")
- subtopic (specific subtopic name inside ${topic})
- question (clear question text)
- options (array of 4 strings for "mcq"; empty array [] for "coding")
- correctOptionIndex (0-3 for "mcq"; -1 for "coding")
- starterCode (code snippet or SQL template for "coding"; empty string "" for "mcq")
- sampleSolution (clean reference solution/code for "coding" or brief answer key for "mcq")
- explanation (clear educational explanation of why the answer is correct)`;

      const parsed = await runStructuredInteraction({
        input: prompt,
        system_instruction:
          "You are a technical assessment author creating crisp, accurate interview & placement mock test questions.",
        fallbackError: "Empty response from Gemini while generating mock test.",
        schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  type: { type: "string", enum: ["mcq", "coding"] },
                  subtopic: { type: "string" },
                  question: { type: "string" },
                  options: { type: "array", items: { type: "string" } },
                  correctOptionIndex: { type: "integer" },
                  starterCode: { type: "string" },
                  sampleSolution: { type: "string" },
                  explanation: { type: "string" },
                },
                required: [
                  "id",
                  "type",
                  "subtopic",
                  "question",
                  "options",
                  "correctOptionIndex",
                  "starterCode",
                  "sampleSolution",
                  "explanation",
                ],
              },
            },
          },
          required: ["title", "questions"],
        },
      });

      res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 4. Evaluate Coding Answers in Mock Test
  app.post("/api/evaluate-mock-test", async (req: Request, res: Response) => {
    try {
      const { codingSubmissions } = req.body as {
        codingSubmissions?: Array<{
          id: string;
          question: string;
          sampleSolution: string;
          userAnswer: string;
        }>;
      };

      if (!codingSubmissions || codingSubmissions.length === 0) {
        res.json({ evaluations: [] });
        return;
      }

      const prompt = `Evaluate these candidate coding/problem-solving answers objectively. Score each from 0 to 100 and mark isCorrect true if score >= 60. Provide concise 1-2 sentence feedback.

Submissions:
${codingSubmissions
  .map(
    (s, i) =>
      `[${i + 1}] ID: ${s.id}
Question: ${s.question}
Reference Solution: ${s.sampleSolution}
Candidate Answer: ${s.userAnswer || "(No answer submitted)"}`
  )
  .join("\n\n")}`;

      const parsed = await runStructuredInteraction({
        input: prompt,
        system_instruction: "You are a fair technical grader.",
        fallbackError: "Empty response from Gemini while evaluating test.",
        schema: {
          type: "object",
          properties: {
            evaluations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  score: { type: "integer" },
                  isCorrect: { type: "boolean" },
                  feedback: { type: "string" },
                },
                required: ["id", "score", "isCorrect", "feedback"],
              },
            },
          },
          required: ["evaluations"],
        },
      });

      res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 5. Interview Start
  app.post("/api/interview/start", async (req: Request, res: Response) => {
    try {
      const { mode, targetRole, focusTopic } = req.body as {
        mode?: string;
        targetRole?: string;
        focusTopic?: string;
      };

      const prompt = `Start a realistic ${mode || "Technical Interview"} session.
Target Role: ${targetRole || "Software Developer"}
Focus Area / Project Context: ${focusTopic || "General software engineering fundamentals"}

Ask ONLY ONE clear, engaging opening interview question appropriate for ${mode}. Do not include multiple questions at once.`;

      const parsed = await runStructuredInteraction({
        input: prompt,
        system_instruction:
          "You are an experienced technical and behavioral interviewer at a top software company. Ask one crisp question at a time.",
        fallbackError: "Empty response from Gemini when starting interview.",
        schema: {
          type: "object",
          properties: {
            greeting: { type: "string" },
            question: { type: "string" },
            questionCategory: { type: "string" },
            tip: { type: "string" },
          },
          required: ["greeting", "question", "questionCategory", "tip"],
        },
      });

      res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 6. Interview Turn
  app.post("/api/interview/turn", async (req: Request, res: Response) => {
    try {
      const { mode, targetRole, currentQuestion, userAnswer, history, questionNumber, totalQuestions } =
        req.body as {
          mode?: string;
          targetRole?: string;
          currentQuestion?: string;
          userAnswer?: string;
          history?: Array<{ question: string; answer: string; score: number }>;
          questionNumber?: number;
          totalQuestions?: number;
        };

      if (!currentQuestion || !userAnswer?.trim()) {
        res.status(400).json({ error: "Please provide an answer before submitting." });
        return;
      }

      const qNum = questionNumber || 1;
      const totalQ = totalQuestions || 5;
      const isFinalTurn = qNum >= totalQ;

      const prompt = `Mode: ${mode || "Technical Interview"}
Target Role: ${targetRole || "Software Developer"}
Question ${qNum} of ${totalQ}: "${currentQuestion}"
Candidate's Answer: "${userAnswer.trim()}"

Prior turns summary:
${history && history.length > 0 ? history.map((h, i) => `Q${i + 1}: ${h.question} (Score: ${h.score}/100)`).join("\n") : "None"}

Evaluate the candidate's answer thoroughly:
1. score (0-100)
2. feedback (constructive evaluation paragraph)
3. strengths (2-3 specific strengths)
4. weaknesses (1-3 specific weaknesses or gaps)
5. improvedAnswer (a strong, concrete model answer the candidate can learn from)
6. followUpQuestion: ${isFinalTurn ? 'Return empty string "" since this was the final question.' : "Ask ONE targeted follow-up or next-stage question that builds naturally on their answer or tests the next core competency."}
7. followUpCategory: topic label for the next question (or "Completed" if final turn).`;

      const parsed = await runStructuredInteraction({
        input: prompt,
        system_instruction:
          "You are an insightful, encouraging yet rigorous interviewer. Evaluate answers honestly and give actionable improved examples.",
        fallbackError: "Empty response from Gemini when evaluating interview answer.",
        schema: {
          type: "object",
          properties: {
            score: { type: "integer" },
            feedback: { type: "string" },
            strengths: { type: "array", items: { type: "string" } },
            weaknesses: { type: "array", items: { type: "string" } },
            improvedAnswer: { type: "string" },
            followUpQuestion: { type: "string" },
            followUpCategory: { type: "string" },
          },
          required: [
            "score",
            "feedback",
            "strengths",
            "weaknesses",
            "improvedAnswer",
            "followUpQuestion",
            "followUpCategory",
          ],
        },
      });

      res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 7. Final Interview Performance Report
  app.post("/api/interview/report", async (req: Request, res: Response) => {
    try {
      const { mode, targetRole, turns } = req.body as {
        mode?: string;
        targetRole?: string;
        turns?: Array<{
          question: string;
          answer: string;
          score: number;
          strengths: string[];
          weaknesses: string[];
        }>;
      };

      if (!turns || turns.length === 0) {
        res.status(400).json({ error: "No interview turns to summarize." });
        return;
      }

      const prompt = `Generate a final interview performance report for a ${mode} for the role of ${targetRole}.
Turns completed:
${turns
  .map(
    (t, i) => `Q${i + 1}: ${t.question}
Answer: ${t.answer}
Turn Score: ${t.score}/100
Strengths: ${t.strengths.join("; ")}
Weaknesses: ${t.weaknesses.join("; ")}`
  )
  .join("\n\n")}

Provide:
- overallScore (0-100)
- readinessVerdict
- communicationScore (0-100)
- technicalAccuracyScore (0-100)
- problemSolvingScore (0-100)
- executiveSummary (2-3 crisp sentences)
- topStrengths (3 bullet points)
- priorityImprovements (3 bullet points)
- actionPlan (3 concrete next steps)`;

      const parsed = await runStructuredInteraction({
        input: prompt,
        system_instruction: "You are a hiring committee lead writing a structured candidate debrief report.",
        fallbackError: "Empty response from Gemini when generating final interview report.",
        schema: {
          type: "object",
          properties: {
            overallScore: { type: "integer" },
            readinessVerdict: { type: "string" },
            communicationScore: { type: "integer" },
            technicalAccuracyScore: { type: "integer" },
            problemSolvingScore: { type: "integer" },
            executiveSummary: { type: "string" },
            topStrengths: { type: "array", items: { type: "string" } },
            priorityImprovements: { type: "array", items: { type: "string" } },
            actionPlan: { type: "array", items: { type: "string" } },
          },
          required: [
            "overallScore",
            "readinessVerdict",
            "communicationScore",
            "technicalAccuracyScore",
            "problemSolvingScore",
            "executiveSummary",
            "topStrengths",
            "priorityImprovements",
            "actionPlan",
          ],
        },
      });

      res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 8. Career Recommendations
  app.post("/api/career-recommendations", async (req: Request, res: Response) => {
    try {
      const { userSkills, currentGoal } = req.body as {
        userSkills?: Array<{ name: string; level: string }>;
        currentGoal?: string;
      };

      const prompt = `Given these candidate skills and current goal ("${currentGoal || "Software Developer"}"), recommend the top 3 best-matching tech career paths from: Software Developer, Full Stack Developer, Frontend Developer, Backend Developer, Data Scientist, AI/ML Engineer, Cloud Engineer, Cybersecurity Analyst, Data Analyst, DevOps Engineer.
Candidate skills: ${userSkills && userSkills.length > 0 ? userSkills.map((s) => `${s.name} (${s.level})`).join(", ") : "None specified"}`;

      const parsed = await runStructuredInteraction({
        input: prompt,
        system_instruction: "You are a career advisor matching skills to software roles.",
        fallbackError: "Empty response from Gemini for career recommendations.",
        schema: {
          type: "object",
          properties: {
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  careerTitle: { type: "string" },
                  matchPercentage: { type: "integer" },
                  reason: { type: "string" },
                  nextSkillToLearn: { type: "string" },
                },
                required: ["careerTitle", "matchPercentage", "reason", "nextSkillToLearn"],
              },
            },
          },
          required: ["recommendations"],
        },
      });

      res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 9. Career Subtopic Deep-Dive Guide
  app.post("/api/topic-guide", async (req: Request, res: Response) => {
    try {
      const { careerTitle, topicName, topicKind } = req.body as {
        careerTitle?: string;
        topicName?: string;
        topicKind?: string;
      };

      if (!topicName) {
        res.status(400).json({ error: "Topic name is required." });
        return;
      }

      const prompt = `Provide a focused, practical study guide for "${topicName}" (${topicKind || "Core Skill"}) in the context of becoming a ${careerTitle || "Software Developer"}.
Include:
- summary: crisp 2-3 sentence explanation of what it is and how it works
- whyItMatters: 1-2 sentences on why hiring teams test this for ${careerTitle || "this role"}
- keyConcepts: 4 essential concepts or milestones to master
- practiceTask: 1 concrete hands-on mini exercise to build mastery
- sampleQuestions: 2 realistic interview questions on this exact topic.`;

      const parsed = await runStructuredInteraction({
        input: prompt,
        system_instruction:
          "You are a senior technical mentor explaining engineering topics clearly and practically.",
        fallbackError: "Empty response from Gemini for topic guide.",
        schema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            whyItMatters: { type: "string" },
            keyConcepts: { type: "array", items: { type: "string" } },
            practiceTask: { type: "string" },
            sampleQuestions: { type: "array", items: { type: "string" } },
          },
          required: ["summary", "whyItMatters", "keyConcepts", "practiceTask", "sampleQuestions"],
        },
      });

      res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Vite or Static serving
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build not found");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Job Skill Decoder server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
