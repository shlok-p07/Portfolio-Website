import nuhireLogo from "./assets/logos/nuhire.webp";
import travelersLogo from "./assets/logos/travelers.webp";
import bruinsLogo from "./assets/logos/bruins.webp";
import northeasternLogo from "./assets/logos/northeastern.webp";
import rutgersLogo from "./assets/logos/rutgers.webp";
import sgaLogo from "./assets/logos/sga.webp";
import oasisLogo from "./assets/logos/oasis.webp";
import rainfallLogo from "./assets/logos/rainfall.webp";
import acesLogo from "./assets/logos/aces.webp";
import disruptLogo from "./assets/logos/disrupt.webp";
import nudiningLogo from "./assets/logos/nudining.webp";
import phishawareLogo from "./assets/logos/phishaware.svg";
import leveledgeLogo from "./assets/logos/leveledge.svg";


const PROJECTS_RAW = [
  {
    title: "PhishAware",
    client: "CS 4530 (Fundamentals of Software Engineering)",
    logo: phishawareLogo,
    mark: "PA",
    org: "Khoury College of Computer Sciences",
    start: "2026-07",
    end: "2026-11",
    period: "Jul — Nov 2026",
    overview: "A phishing-awareness platform built for CS 4530 that writes role-specific attacks across six channels and grades each learner on the cues they miss. I led a three-person team, owned the AWS infrastructure and the machine learning, and took it to production. It is the basis of my first-authored WiCyS 2027 poster with Prof. Sarita Singh.",
    highlights: [
      "Ran the full stack in 631 MB of a 2 GB Graviton EC2 instance, provisioned in under three minutes, by defining it as one AWS CDK stack: Docker Compose with Caddy for TLS, secrets in SSM Parameter Store, the model in S3, access through Session Manager with no SSH, and no NAT gateway, which saves about $32 a month.",
      "Placed each new learner at a starting difficulty by predicting their awareness score within ±5 points 85% of the time on 20,000 held-out records (R² 0.94), with a histogram gradient-boosting model served over FastAPI.",
      "Shrank the model 89×, from 293 MB to 3.3 MB, so that it fits the production server, by choosing gradient boosting over a random forest that was also slightly less accurate and whose full search ran out of memory on a 6 GB build machine.",
      "Kept training available through free-tier LLM outages by generating each scenario in a two-stage pipeline, with Groq as the primary provider and Gemini as failover.",
      "Gave organizations single sign-on with Okta, Entra ID, Google Workspace and Auth0 by implementing OIDC with PKCE directly rather than through a third-party SDK.",
      "Kept client and server in agreement across 57 API operations by generating Zod validators and React Query hooks from one OpenAPI specification with Orval.",
    ],
    stack: "Next.js, TypeScript, Python, FastAPI, MongoDB, scikit-learn, Groq, Gemini, OpenAPI, Orval, Zod, React Query, Docker, Caddy, AWS CDK, EC2, SSM, S3",
    demo: "https://phish-aware.tech/",
    github: "https://github.com/shlok-p07/Phish-Aware",
  },
  {
    title: "LevelEdge",
    logo: leveledgeLogo,
    mark: "LE",
    org: "Independent project",
    start: "2026-11",
    end: null,
    period: "Nov 2026 — Present",
    overview: "A market-forecasting and research project I co-maintain that estimates the probability of a price closing above a given level, runs a rule-based ETF portfolio in a paper account, and tests every trading idea against a simple alternative on unseen data after costs. Ideas that fail are published with their numbers. I rebuilt the forecaster as v2 and built the portfolio, the AWS market scan, the forecast ledger and the trust score. It is for research and paper trading only.",
    highlights: [
      "Cut forecast error by 32% (Brier 0.185 to 0.126) on 4,800 held-out forecasts across five tickers, and time per case from 3.7 to 2.0 seconds, by rebuilding the forecaster around one calibrated distribution per target with volatility scaling and Student-t tails. Against a plain Gaussian random walk the gain is 7%, which is the number I defend.",
      "Kept added complexity accountable by shipping the optional XGBoost layer only when it beats the base model on a held-out fold. So far it ties, so it stays off.",
      "Scanned 100 major US stocks and funds after every weekday close in about five minutes, using about 10% of the Lambda free tier, by fanning the forecaster out on AWS through EventBridge Scheduler, SQS, five Lambda workers and DynamoDB.",
      "Made the track record tamper-evident by committing every forecast to a public, hash-chained ledger before its outcome exists, timestamped by an outside authority and verifiable by anyone.",
      "Graded every strategy from 0 to 100 on eight checks for self-deception, including holdout collapse, luck, overfitting, look-ahead and cost fragility, by building a research-integrity engine whose 135 tasks on AWS produce scores identical to a local run.",
      "Held the paper portfolio's worst fall to −24% against −33% for 60/40 (2007–2026), at a cost of 0.7 points of annual return, by pairing a 60/40 core with a trend-following sleeve over 11 ETFs, traded weekly in an Alpaca paper account behind eight pre-trade safety checks.",
      "Published about 20 pre-declared studies with 2020-onward holdouts, failures included: trading against Kalshi's prices lost about 2¢ a contract after fees, and no regime model, VIX signal or news-sentiment signal timed market falls out of sample.",
    ],
    stack: "Python, XGBoost, pandas, NumPy, FastAPI, React, TypeScript, Vite, AWS Lambda, SQS, EventBridge, DynamoDB, Supabase, Alpaca, GitHub Actions, Vercel",
    demo: "https://leveledge.vercel.app/",
    github: "https://github.com/krish1patel/LevelEdge",
  },
  {
    title: "Derivative Hedging via Reinforcement Learning",
    mark: "RL·Δ",
    org: "Independent project",
    start: "2026-01",
    end: "2026-04",
    period: "Jan — Apr 2026",
    overview: "An independent study of whether reinforcement-learning agents can hedge options better than established methods. PPO and SAC agents were trained to hedge a short European call on SPY market data and compared with Black-Scholes delta hedging and the Whalley-Wilmott band. The agents showed no statistically significant advantage, and the Whalley-Wilmott band matched or beat delta hedging's cost with 65–87% fewer trades.",
    highlights: [
      "Showed that neither PPO nor SAC hedged significantly better than delta hedging across 10,800 episodes (six strategies, four market and cost regimes, 450 paired seeds) on 1,205 thirty-day SPY windows from 2021 to 2026; PPO carried 20–32% more P&L volatility in every regime.",
      "Ensured that null results are reported as null results by testing every comparison with a 10,000-resample paired bootstrap and calibrating the benchmark on a held-out block of seeds.",
      "Found that the Whalley-Wilmott band cut trading by 65–87% in every regime; at a 1% transaction cost it lost $0.75 per $100 of notional against $2.22 for delta hedging, at the price of a heavier tail.",
      "Traced the CVaR-trained agent's apparent advantage to market drift with a drift ablation, which showed that it held a +0.27 long position instead of hedging.",
      "Let users train, evaluate and stress-test the agents without writing code by building a five-page Streamlit dashboard.",
    ],
    stack: "Python, PyTorch, Stable-Baselines3, Gymnasium, NumPy, pandas, SciPy, Streamlit",
    demo: "https://reinforcementlearning-terminal.streamlit.app/",
    github: "https://github.com/shlok-p07/Reinforcement-Learning---Derivative-Hedging",
  },
  {
    title: "NU Dining",
    logo: nudiningLogo,
    mark: "NUD",
    org: "NU Oasis",
    start: "2025-09",
    end: null,
    period: "Sep 2025 — Present",
    overview: "A live app for Northeastern's three residential dining halls, with menus, opening hours, dish rankings, meal voting and nutrition tracking. It began as a team project in NU Oasis; I am its lead author and have maintained it alone since the semester ended, including a dark-first redesign and a move from Supabase to Firebase.",
    highlights: [
      "Kept menus and hours for all three halls loading with no scraper running by reading them live from DineOnCampus in the browser, falling back in turn to a scraper cache, the copy saved on the device and a bundled schedule.",
      "Made stale data visible rather than silent by labelling every page with which of those four sources it is showing, and every saved copy with when it was saved.",
      "Limited rankings and votes to one per person per dish, from verified @northeastern.edu accounts only, by enforcing both in Firestore security rules tested against the Firebase emulator.",
      "Cut the recent-votes feed's polling by 75% per open tab by refreshing every two minutes instead of every 30 seconds, and only while the tab is visible.",
      "Made votes, notes and ratings anonymous to other students by storing a random account ID in place of a name, and removed existing names from the live data.",
    ],
    stack: "React, Vite, Tailwind CSS, Firebase, Firestore, Puppeteer, Vercel",
    demo: "https://nu-dining.vercel.app/",
    github: "https://github.com/Oasis-NEU/f25-group-7?files=1",
  },
];

const EXPERIENCE_RAW = [
  {
    role: "Software Engineering Co-op",
    group: "professional",
    org: "Travelers",
    logo: travelersLogo,
    mark: "T",
    start: "2027-01",
    end: "2027-05",
    period: "Jan — May 2027",
    location: "Hartford, CT (Remote)",
    overview: "Incoming Software Engineering Co-op at Travelers. I will join the Hartford, Connecticut team remotely from January to May 2027.",
    points: [],
  },
  {
    role: "Software Engineer",
    group: "professional",
    org: "NU Hire",
    logo: nuhireLogo,
    mark: "NH",
    github: "https://github.com/Oasis-NEU/NUHire",
    start: "2026-09",
    end: null,
    context: "built for Khoury College of Computer Sciences",
    stack: "TypeScript, Next.js, Express, Socket.IO, MySQL, Prisma, Keycloak, Docker, GitHub Actions, dbmate, Gemini",
    period: "Sep 2026 — Present",
    location: "Boston, MA",
    overview: "Software engineer on a ten-person team building NU Hire, a hiring simulation for Khoury College in which student teams screen resumes, evaluate recorded interviews and negotiate an offer while an advisor introduces complications in real time. It pilots in CS 1210 in Spring 2027. I lead the AI resume screener and own the project's release reliability: continuous integration, database migrations, container builds and end-to-end quality assurance.",
    points: [
      "Made it impossible to send a student's raw resume to Gemini by branding redacted text as its own TypeScript type, which only the redaction step can create, so a leak is a compile error rather than a code-review catch; no contact details leaked across eight resume layouts.",
      "Kept one uploaded resume from freezing a live class, since Node runs on a single thread, by anchoring the four regexes that rescanned the text from every character; worst-case time on a 200 KB adversarial file fell from 81 seconds to 26 milliseconds.",
      "Set the direction for resume screening with a decision document the team adopted, after comparing keyword matching, an LLM and HackerRank's hiring agent: deterministic keyword ranking, with Gemini only explaining each score, so an outage never stalls a class. Then built the 0–100 matcher, its results table and repository.",
      "Gave the screener the text of every resume and job description by extracting it from PDFs on upload and backfilling existing records at each API start.",
      "Blocked broken changes from reaching main with a GitHub Actions gate of ten required checks, covering tests, a Docker build portable across x86 and ARM, migrations and a security audit.",
      "Stopped the API from starting against a failed or drifted schema by running dbmate migrations fail-stop before boot and adding a CI check that diffs the Prisma schema against the migrations.",
      "Logged more than 60 issues, including a critical defect that locked students out mid-session, by conducting end-to-end QA of the classroom flow.",
    ],
  },

  {
    role: "Data Science Consultant",
    group: "professional",
    org: "Boston Bruins",
    logo: bruinsLogo,
    mark: "BB",
    start: "2026-09",
    end: null,
    context: "Professional Practicum, DS 4535",
    stack: "Python, PyMC, pandas, scikit-learn, Streamlit, GitHub Actions",
    period: "Sep 2026 — Present",
    location: "Boston, MA",
    overview: "Data science consultant on a five-person team engaged by the Boston Bruins through the DS 4535 professional practicum, modeling where the club's drafted prospects should develop. I lead requirements elicitation with the club's staff and build the modeling pipeline. The engagement is governed by a non-disclosure agreement.",
    points: [
      "Built the Bayesian mixed-effects model in PyMC that the team adopted to place drafted prospects, benchmarked against boosted-tree and logistic baselines on held-out draft classes.",
      "Built a growth model that forecasts a prospect's next season from their development so far.",
      "Shipped a Streamlit dashboard that combines three models into one placement recommendation for every current prospect.",
      "Authored the team's six-stage research plan and the CI-enforced review process that structures delivery to club staff.",
      "Data and findings remain confidential under the club's non-disclosure agreement.",
    ],
  },

  {
    role: "Teaching Assistant",
    group: "professional",
    org: "Program Design and Implementation II",
    logo: northeasternLogo,
    mark: "OOD",
    start: "2026-05",
    end: null,
    context: "Khoury College of Computer Sciences",
    stack: "Java, Gradle, JUnit, Mockito, Flask, SQLite",
    period: "May 2026 — Present",
    location: "Boston, MA",
    overview: "Teaching assistant for Program Design and Implementation II, Khoury College's course in object-oriented design, supporting students in writing Java that is correct, tested and well designed.",
    points: [
      "Lead weekly labs and office hours for more than 50 students across two lab sections, and grade against detailed rubrics with written feedback on SOLID principles, design and correctness.",
      "Built and deployed a QR check-in app in Flask that more than 150 students have used; 91% of students checked themselves in on its first day.",
      "Kept check-ins honest by rotating HMAC-signed QR codes every 30 seconds, enforcing check-in windows on the server clock, locking each email to one phone and sizing rate limits for a full classroom sharing one campus IP.",
      "Guide students in unit testing with JUnit and Mockito through the Gradle wrapper, matching the grading environment.",
    ],
  },

  {
    role: "Teaching Assistant",
    group: "professional",
    org: "Rutgers University",
    logo: rutgersLogo,
    mark: "RU",
    start: "2024-06",
    end: "2025-08",
    stack: "Excel",
    period: "Summers 2024 & 2025",
    location: "New Brunswick, NJ",
    overview: "Teaching assistant in Rutgers University's summer mathematics program for two consecutive summers, responsible for program logistics and student support.",
    points: [
      "Coordinated logistics for more than 100 program participants.",
      "Supported a program-wide 10% improvement in math scores over six to eight weeks.",
    ],
  },
  {
    role: "Lead Software Engineer",
    group: "student",
    org: "Student Government Association",
    logo: sgaLogo,
    mark: "SGA",
    github: "https://github.com/SGAOperations/website-development",
    start: "2026-01",
    end: null,
    context: "Northeastern University",
    stack: "TypeScript, Next.js, React, Puck, Prisma, PostgreSQL, Supabase, Tailwind CSS, axe-core, Vitest",
    period: "Jan 2026 — Present",
    location: "Boston, MA",
    overview: "Lead Software Engineer on Student Government's nine-engineer website team, building the Next.js and Puck content management system that will replace SGA's 139-page Squarespace site, so that officers can publish without writing code. I am the team's top code reviewer and lead its accessibility work.",
    points: [
      "Took axe-core WCAG 2.2 AA violations on the editor from 21 to 0 by building an accessibility layer: named controls, contrast moved onto theme tokens, 24-pixel minimum targets, and keyboard-only block editing announced to screen readers through a live region.",
      "Caught eight photos with no description on SGA's real pages, which axe-core treats as decorative, by writing a pre-publish checker in TypeScript that tests alt text, heading order, link text and contrast computed from the design tokens with WCAG's luminance formula.",
      "Shipped two features that had been stuck in review for more than seven months, path revalidation and document folders, by fixing the defects that blocked them, and repaired the editor's double undo, broken text editing and inaccessible move dialog.",
      "Lead code review as the team's top reviewer, approving and merging work from six engineers.",
      "Assessed a move of the database from Supabase to Neon, costing two paths and six risks for the team's decision.",
    ],
  },

  {
    role: "Lead Software Engineer",
    group: "student",
    org: "Rainfall Learning",
    logo: rainfallLogo,
    mark: "RL",
    start: "2025-12",
    end: "2026-07",
    stack: "React, TypeScript, Yjs, Express, Prisma, PostgreSQL, Docker, Vitest",
    period: "Dec 2025 — Jul 2026",
    location: "Boston, MA",
    overview: "Lead Software Engineer for Rainfall Learning's real-time collaborative IDE, in which a tutor and a student edit the same file simultaneously without losing work. I led user-interface development on a team of more than fifteen engineers.",
    points: [
      "Integrated Yjs CRDT synchronization, which merges concurrent edits without locks and reconciles offline clients when they reconnect.",
      "Built the React and TypeScript interface layer for concurrent editing.",
      "Containerized the build pipelines with Docker and added automated testing with Vitest.",
    ],
  },
  {
    role: "Project-Series Mentor",
    group: "student",
    org: "NU Oasis",
    logo: oasisLogo,
    mark: "OASIS",
    github: "https://github.com/Oasis-NEU/f26-group-8",
    start: "2026-01",
    end: null,
    context: "Northeastern University",
    stack: "React, TypeScript, Node.js, Next.js",
    period: "Jan 2026 — Present",
    location: "Boston, MA",
    overview: "Project-series mentor at NU Oasis, guiding groups of five or more students through the development of their first full-stack web applications, from initial scope to a working product.",
    points: [
      "Help teams break features into tasks, resolve technical blockers and review pull requests.",
      "Teams build with React, TypeScript, Node.js and Next.js.",
    ],
  },
  {
    role: "Quantitative Analyst",
    group: "student",
    org: "Disrupt: The FinTech Initiative",
    logo: disruptLogo,
    mark: "DISRUPT",
    start: "2026-01",
    end: "2026-05",
    stack: "Python, pandas, NumPy",
    context: "Northeastern University",
    period: "Jan — May 2026",
    location: "Boston, MA",
    overview: "Quantitative analyst at Disrupt, Northeastern's FinTech initiative, translating research on statistical arbitrage, factor investing and market microstructure into trading signals and evaluating them through backtesting.",
    points: [
      "Built backtesting pipelines in Python with pandas and NumPy, evaluating signals across more than 10 million historical equity data points.",
      "Developed pairs-trading, mean-reversion and momentum strategies, deployed on $50,000 of simulated capital.",
    ],
  },
  {
    role: "Peer Programmer",
    group: "student",
    org: "NU ACES",
    logo: acesLogo,
    mark: "ACES",
    start: "2026-09",
    end: null,
    context: "Alliance of Civically Engaged Students",
    stack: "Event Planning, Facilitation, Civic Engagement, Leadership",
    period: "Sep 2026 — Present",
    location: "Boston, MA",
    overview: "Peer programmer on the NU ACES leadership team, organizing community-building, civic-engagement and service programming for first-year and upper-class students.",
    points: [
      "Plan, develop and facilitate events for program participants.",
      "Shape social programming around the four pillars of service, civic learning, civic action and alliance building.",
      "Support incoming students as they begin weekly service with Boston community partners.",
    ],
  },
];

const RESEARCH_RAW = [
  {
    title: "Multimodal Machine Learning for Parkinson's Detection",
    visual: "auroc",
    summary: "A multimodal machine-learning pipeline that combines voice, finger-tapping and gait recordings from phones to detect Parkinson's disease, which I am now writing up as a paper.",
    role: "Undergraduate Researcher",
    group: "Intelligent Automation (IoT) Research Group, Northeastern University",
    advisor: "Prof. Sarita Singh",
    start: "2026-07",
    end: null,
    period: "July 2026 — Present",
    work: [
      "Removed a 25.7-year age gap between patients and controls, which a model could learn in place of the disease, by 1:1 age-matching 850 mPower subjects; the gap fell to 0.5 years.",
      "Built a leakage-free evaluation, with cross-validation grouped by subject, a locked test set and DeLong significance tests, then benchmarked more than eight models and six fusion strategies, from early fusion to gated and attention networks over a stacking meta-learner.",
      "Raised held-out AUROC from 0.720 to 0.774 by stacking voice, tapping and gait (p = 0.080, so the gain is suggestive rather than significant at the conventional threshold).",
      "Caught a signal-processing bug that doubled measured tremor frequency with a synthetic known-frequency test, before it reached the analysis.",
      "Now writing the study up as a paper and extending the multimodal approach.",
    ],
    stack: "Python, PyTorch, librosa, Praat, scikit-learn, NumPy, pandas",
  },

  {
    title: "Artificial Intelligence Coding Tools in Computer Science Education",
    visual: "study",
    venue: "Co-author · SIGCSE TS 2027",
    summary: "A study comparing four AI coding assistants with human programmers on generation, debugging and refactoring tasks in computer science education.",
    role: "Undergraduate Researcher",
    group: "Intelligent Automation (IoT) Research Group, Northeastern University",
    advisor: "Prof. Sarita Singh",
    start: "2026-07",
    end: "2026-09",
    period: "July — September 2026",
    work: [
      "Designed a differential human-baseline versus AI protocol benchmarking four coding assistants across four language paradigms on generation, debugging and refactoring.",
      "Framed the study with an integrated TPACK, SAMR, TAM and Bloom model.",
    ],
    stack: "Claude Code, GitHub Copilot, Cursor, ChatGPT, Python, Java, Prolog, TypeScript, LaTeX",
  },
  {
    title: "Fighting AI-Generated Phishing with AI-Generated Training: Adaptive, Role-Specific Simulation with Calibration Scoring",
    visual: "loop",
    venue: "First author · WiCyS 2027",
    summary: "A study of adaptive, AI-generated phishing training built on the PhishAware platform, which directs practice toward each learner's weaknesses and identifies learners who are confidently incorrect.",
    role: "Undergraduate Researcher",
    group: "Northeastern University",
    advisor: "Prof. Sarita Singh",
    start: "2026-09",
    end: "2026-12",
    period: "Fall 2026",
    work: [
      "Scenarios span six channels: email, SMS, voice, QR codes, social media and web pages.",
      "Deterministic application logic constrains every scenario to a fixed taxonomy of eight gradeable red-flag cues.",
      "Learners classify each message, identify the cues behind their decision and report their confidence, which feeds a calibration score.",
      "An adaptive model steers practice toward each learner's weakest attack types and persuasion tactics, and missed cues return through spaced repetition. Personalized targeting is gated by opt-in consent.",
      "In a formative evaluation, five student participants rated the clarity of the red-flag explanations 5.2 out of 6; their feedback drove four design revisions.",
    ],
    stack: "TypeScript, Next.js, FastAPI, MongoDB, Groq, Gemini",
  },
];

export const TOOLKIT = [
  {
    label: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "Java", "SQL", "C++", "HTML/CSS", "MATLAB"],
  },
  {
    label: "Backend",
    items: ["Node.js", "Express", "FastAPI", "Flask", "Socket.IO", "Keycloak"],
  },
  {
    label: "Frontend",
    items: ["React", "Next.js", "Tailwind CSS", "Vite", "Streamlit"],
  },
  {
    label: "ML & data",
    items: ["PyTorch", "scikit-learn", "XGBoost", "PyMC", "Stable-Baselines3", "NumPy", "pandas", "SciPy"],
  },
  {
    label: "Databases",
    items: ["PostgreSQL", "MySQL", "MongoDB", "DynamoDB", "SQLite", "Firebase", "Supabase", "Prisma"],
  },
  {
    label: "Cloud",
    items: ["AWS Lambda", "SQS", "EventBridge", "EC2", "S3", "AWS CDK", "Vercel"],
  },
  {
    label: "DevOps & testing",
    items: ["Docker", "GitHub Actions", "Caddy", "Git", "Vitest", "Puppeteer", "axe-core"],
  },
  {
    label: "AI & workflow",
    items: ["Claude Code", "GitHub Copilot", "Groq", "Gemini", "Linear", "Jira", "Figma"],
  },
];

export const PROFILE = {
  name: "Shlok Patel",
  role: "CS and FinTech Student at Northeastern University",
  location: "Boston, MA",

  degree: "B.S. Computer Science and Business Administration, concentration in Financial Technology",
  school: "Khoury College of Computer Sciences and D'Amore-McKim School of Business",
  gpa: "3.7 / 4.0",
  graduation: "May 2029",
  availability: "June to September 2027",
  honors: "Dean's List (Fall 2025, Spring 2026), Northeastern Honors College",
  societies: "Disrupt (Northeastern FinTech Club), Student Government Association, NU ACES, NU Oasis",
  coursework: {
    "Computer science": [
      "Algorithms and Data",
      "Fundamentals of Software Engineering",
      "Program Design and Implementation 1 and 2 (OOD)",
      "Databases",
      "Computer Systems",
      "Discrete Structures",
      "Projects in Robotics",
    ],
    "Business and finance": [
      "Corporate Finance",
      "Financial Management",
      "Financial Accounting and Reporting",
      "Business Statistics",
      "Information Systems and Digital Technology",
    ],
  },
  certifications: "Bloomberg Market Concepts, Bloomberg Finance Fundamentals, Bloomberg Spreadsheet Analysis, AKUNA Options 101, CFI Financial Analysis and Modeling, AmplifyMe Finance Accelerator, Citi Markets Quantitative Analysis (MQA) Job Simulation (Forage), WSP Microsoft Excel",

  intro:
    "I build full-stack software and cloud infrastructure, and do machine learning research on multimodal sensor data. I join Travelers as a software engineering co-op in January 2027.",
  about: [
    "Most of what I do is ordinary software engineering — building things end to end and trying to make them hold up once other people use them.",
    "The rest is data work: building machine learning pipelines and then being careful about how they get measured — leakage-free splits, bootstrap tests for significance, known-answer tests behind the signal processing, and reporting a result even when it comes out negative.",
    "Outside of coursework I volunteer around Boston, play chess, hike, and do graphic design in Illustrator and Photoshop.",
  ],
};

export const CONTACT = [
  { label: "Email", value: "patel.s15@northeastern.edu", href: "mailto:patel.s15@northeastern.edu" },
  { label: "LinkedIn", value: "@-shlokpatel", href: "https://www.linkedin.com/in/-shlokpatel" },
  { label: "GitHub", value: "@shlok-p07", href: "https://github.com/shlok-p07" },
  // The resume carries client figures under NDA, so it is sent on request
  // rather than hosted publicly.
  {
    label: "Resume",
    value: "On request",
    href: `mailto:patel.s15@northeastern.edu?subject=${encodeURIComponent("Resume request")}&body=${encodeURIComponent("Hi Shlok,\n\nCould you send me a copy of your resume?\n\nThanks,\n")}`,
  },
];

/* Every dated list reads newest first: by start month, then ongoing
   entries ahead of finished ones that started the same month. */
const newestFirst = (a, b) => {
  if (a.start !== b.start) return a.start < b.start ? 1 : -1;
  if (!a.end && b.end) return -1;
  if (a.end && !b.end) return 1;
  return 0;
};

export const EXPERIENCE = [...EXPERIENCE_RAW].sort(newestFirst);
export const PROJECTS = [...PROJECTS_RAW].sort(newestFirst);
export const RESEARCH = [...RESEARCH_RAW].sort(newestFirst);
