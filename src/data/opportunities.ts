export interface OpportunityItem {
  id: string;
  title: string;
  company: string;
  type: "Internship" | "Full-Time Fresher";
  workMode: "Remote" | "Hybrid" | "On-site";
  location: string;
  compensation: string;
  durationOrExp: string;
  eligibility: string;
  careerTrack: string;
  requiredSkills: string[];
  description: string;
  postedDate: string;
}

export const FRESHERS_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: "opp-1",
    title: "Software Engineering Intern (Summer / Final Year)",
    company: "CloudPulse Labs",
    type: "Internship",
    workMode: "Hybrid",
    location: "Bengaluru, India",
    compensation: "₹35,000 / month",
    durationOrExp: "6 Months Internship (PPO Eligible)",
    eligibility: "B.Tech / B.E / MCA (2026 / 2027 Batch) · 0 Experience",
    careerTrack: "Full Stack Developer",
    requiredSkills: ["React", "TypeScript", "Node.js & Express", "PostgreSQL & SQL", "Git & GitHub"],
    description: `Role: Software Engineering Intern
Company: CloudPulse Labs
Location: Bengaluru (Hybrid)

About the Internship:
Join our Core Product Engineering team for a 6-month internship with Pre-Placement Offer (PPO) opportunity. You will collaborate with senior engineers to build modern web dashboards in React and TypeScript and maintain REST APIs in Node.js and Express.

Responsibilities:
- Develop accessible UI components using React, TypeScript, and Tailwind CSS.
- Write clean backend endpoints with Node.js, Express, and PostgreSQL.
- Participate in code reviews, write unit tests, and ship features via Git workflows.

Requirements:
- Final or pre-final year student pursuing B.Tech / B.E / MCA in Computer Science or related field.
- Solid foundation in JavaScript or TypeScript, React, SQL, and Data Structures & Algorithms.
- Good communication and collaborative problem-solving attitude.`,
    postedDate: "2026-12-16",
  },
  {
    id: "opp-2",
    title: "Frontend Developer Intern",
    company: "PixelCraft Systems",
    type: "Internship",
    workMode: "Remote",
    location: "Remote (India)",
    compensation: "₹25,000 / month",
    durationOrExp: "3–6 Months Internship",
    eligibility: "Freshers & College Students · Portfolio Projects Required",
    careerTrack: "Frontend Developer",
    requiredSkills: ["React", "TypeScript", "HTML & CSS", "Tailwind CSS", "Git & GitHub"],
    description: `Role: Frontend Developer Intern
Company: PixelCraft Systems
Location: Remote

Responsibilities:
- Build responsive, pixel-accurate SaaS interfaces in React and TypeScript.
- Optimize page load speed, accessibility, and state management across views.
- Integrate REST APIs cleanly with error and loading states.

Requirements:
- Strong knowledge of HTML5, CSS3, Tailwind CSS, JavaScript (ES6+), and React.
- Familiarity with Git/GitHub and responsive web design principles.`,
    postedDate: "2026-12-15",
  },
  {
    id: "opp-3",
    title: "Associate Software Developer (Fresher)",
    company: "FinEdge Technologies",
    type: "Full-Time Fresher",
    workMode: "Hybrid",
    location: "Hyderabad, India",
    compensation: "₹7.5 – ₹10 LPA",
    durationOrExp: "0 – 1 Year Experience",
    eligibility: "B.Tech / B.E Graduates (2025 / 2026 Batch) · CSE / IT / ECE",
    careerTrack: "Software Developer",
    requiredSkills: [
      "Data Structures & Algorithms",
      "Python",
      "PostgreSQL & SQL",
      "Node.js & Express",
      "Git & GitHub",
    ],
    description: `Role: Associate Software Developer (Fresher)
Company: FinEdge Technologies
Location: Hyderabad (Hybrid)

About the Role:
We are hiring bright computer science graduates to build scalable payment and ledger APIs.

Requirements:
- Bachelor's degree in Computer Science, IT, or related engineering discipline.
- 0 to 1 year of experience; strong problem-solving skills in Data Structures & Algorithms.
- Proficiency in Java, Python, or JavaScript/TypeScript plus SQL and DBMS fundamentals.
- Understanding of Operating Systems, REST APIs, and Git version control.`,
    postedDate: "2026-12-14",
  },
  {
    id: "opp-4",
    title: "AI / ML Engineering Intern",
    company: "VectorMind AI",
    type: "Internship",
    workMode: "Remote",
    location: "Remote",
    compensation: "₹30,000 / month",
    durationOrExp: "4 Months Internship",
    eligibility: "Freshers / Final Year Students with Python & ML Projects",
    careerTrack: "AI/ML Engineer",
    requiredSkills: ["Python", "Machine Learning Basics", "PyTorch", "SQL", "Git & GitHub"],
    description: `Role: AI / ML Engineering Intern
Company: VectorMind AI
Location: Remote

Responsibilities:
- Assist in building document retrieval (RAG), prompt evaluation scripts, and Python FastAPI endpoints.
- Clean datasets, benchmark model outputs, and track evaluation metrics.

Requirements:
- Strong Python programming skills and familiarity with Machine Learning Basics or PyTorch.
- Understanding of REST APIs, JSON schemas, and Git.`,
    postedDate: "2026-12-17",
  },
  {
    id: "opp-5",
    title: "Junior Data Analyst (Graduate Trainee)",
    company: "MetricFlow Commerce",
    type: "Full-Time Fresher",
    workMode: "On-site",
    location: "Pune, India",
    compensation: "₹5.5 – ₹7.2 LPA",
    durationOrExp: "0 – 1 Year Experience",
    eligibility: "Any Quantitative Graduate (2025 / 2026 Batch)",
    careerTrack: "Data Analyst",
    requiredSkills: ["PostgreSQL & SQL", "Python", "Excel", "Power BI", "Technical Communication"],
    description: `Role: Junior Data Analyst
Company: MetricFlow Commerce
Location: Pune (On-site)

Responsibilities:
- Write SQL queries to track daily funnel conversion, retention cohorts, and order metrics.
- Build interactive Power BI / Tableau dashboards for product and marketing stakeholders.
- Automate recurring KPI reporting using Python and spreadsheets.

Requirements:
- Strong SQL (joins, CTEs, window functions) and Excel proficiency.
- Exposure to Python/Pandas and clear written & verbal communication skills.`,
    postedDate: "2026-12-13",
  },
  {
    id: "opp-6",
    title: "Cloud & DevOps Intern",
    company: "ScaleStack Infra",
    type: "Internship",
    workMode: "Hybrid",
    location: "Chennai, India",
    compensation: "₹28,000 / month",
    durationOrExp: "6 Months Internship",
    eligibility: "Final Year Engineering Students · Linux & Docker Familiarity",
    careerTrack: "DevOps Engineer",
    requiredSkills: ["Docker", "Linux", "Git & GitHub", "Python", "Cloud Platforms"],
    description: `Role: Cloud & DevOps Intern
Company: ScaleStack Infra
Location: Chennai (Hybrid)

Responsibilities:
- Containerize microservices using Docker and maintain GitHub Actions CI/CD workflows.
- Assist in writing Terraform infrastructure templates and monitoring service uptime.

Requirements:
- Hands-on familiarity with Linux CLI, Git, Docker, and basic scripting in Bash or Python.
- Interest in AWS/GCP cloud networking and automated deployments.`,
    postedDate: "2026-12-12",
  },
  {
    id: "opp-7",
    title: "Graduate Full Stack Engineer",
    company: "BrightPath EdTech",
    type: "Full-Time Fresher",
    workMode: "Remote",
    location: "Remote (India)",
    compensation: "₹8 – ₹11 LPA",
    durationOrExp: "0 – 1.5 Years Experience",
    eligibility: "B.Tech / M.Tech / BCA / MCA Freshers with Live Full-Stack Projects",
    careerTrack: "Full Stack Developer",
    requiredSkills: [
      "React",
      "TypeScript",
      "Node.js & Express",
      "PostgreSQL & SQL",
      "Docker",
    ],
    description: `Role: Graduate Full Stack Engineer
Company: BrightPath EdTech
Location: Remote

Responsibilities:
- Own student-facing learning modules in React, TypeScript, and Tailwind CSS.
- Build and optimize APIs in Node.js/Express backed by PostgreSQL.
- Deploy containerized services and monitor application errors.

Requirements:
- Strong fundamentals in React, TypeScript, Node.js, SQL, and Git.
- Bonus: Experience with Docker and automated testing.`,
    postedDate: "2026-12-16",
  },
  {
    id: "opp-8",
    title: "Junior Cybersecurity Analyst (SOC)",
    company: "ShieldNet Security",
    type: "Full-Time Fresher",
    workMode: "On-site",
    location: "Gurugram, India",
    compensation: "₹6 – ₹8.5 LPA",
    durationOrExp: "0 – 1 Year Experience",
    eligibility: "CS / Cybersecurity Graduates · Networking Fundamentals",
    careerTrack: "Cybersecurity Analyst",
    requiredSkills: ["Networking", "Linux", "Python", "OWASP Top 10", "Technical Communication"],
    description: `Role: Junior Cybersecurity Analyst
Company: ShieldNet Security
Location: Gurugram (On-site)

Responsibilities:
- Monitor security alerts, triage SIEM logs, and escalate suspicious network activity.
- Assist in web application vulnerability assessments (OWASP Top 10) and remediation tracking.

Requirements:
- Solid grasp of TCP/IP networking, DNS, HTTP/TLS, and Linux permissions.
- Familiarity with Python or Bash scripting and security concepts.`,
    postedDate: "2026-12-11",
  },
];
