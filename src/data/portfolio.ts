export type CapabilityCategory = "AI & Prompting" | "Data & BI" | "Manual QA" | "UI & Web";

export interface ProjectItem {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  category: CapabilityCategory;
  stamp: string;
  outcome: string;
  highlights: string[];
  tags: string[];
  repoUrl: string;
  liveUrl?: string;
  visualType: "retail-eda" | "qa-matrix" | "nba-efficiency" | "atithi-qr" | "social-tracker" | "campusmate";
  metrics: { label: string; value: string }[];
}

export interface CapabilityPillar {
  id: string;
  number: string;
  title: CapabilityCategory;
  headline: string;
  description: string;
  tools: string[];
  accentStat: string;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  location: string;
  summary: string;
  type: "work" | "leadership" | "education";
}

export interface CertificationItem {
  title: string;
  issuer: string;
  date?: string;
  verifyUrl: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  context: string;
  excerpt: string;
  fullQuote: string;
  sourceUrl: string;
}

export const SITE_CONFIG = {
  brand: "KRYSNA",
  name: "Krishna Bala Shrestha",
  handle: "krysna-dev",
  email: "krishnashrestha2006@gmail.com",
  phone: "+977 9762874313",
  location: "Baluwatar, Kathmandu, Nepal",
  github: "https://github.com/krysna-dev",
  linkedin: "https://www.linkedin.com/in/krishna-bala-shrestha/",
  copy: {
    heroLine1: "Guesswork",
    heroLine2: "is expensive.",
    heroLine3: "Evidence isn’t.",
    heroIntro:
      "I bridge Data Analytics, Manual QA Testing, Applied AI Workflows, and UI/Brand Design—turning raw inputs, fragile flows, and blank canvases into work that holds up.",
    heroPrimaryCta: "See the Receipts",
    heroSecondaryCta: "Start 20-Sec Flash Tour",
    claimHeadline:
      "Spreadsheets lie if you don’t question them. Flows break if you don’t stress-test them. Good work fails if nobody notices it.",
    claimCta: "Explore the four lenses",
    projectsEyebrow: "CASE STUDIES & RECEIPTS",
    projectsHeadline: "Selected work—and what actually happened.",
    capabilitiesEyebrow: "CAPABILITIES",
    capabilitiesHeadline: "Different problems need different lenses. I carry four.",
    trackRecordEyebrow: "TRACK RECORD",
    trackRecordHeadline: "Learned on paper. Proven in delivery.",
    footerHeadline:
      "Got messy data, a fragile build, or a blank canvas? Let’s fix it before launch.",
  },
} as const;

export const MARQUEE_ITEMS: { label: string; tag: string }[] = [
  { label: "Retail Sales EDA", tag: "R · dplyr" },
  { label: "SauceDemo QA Audit", tag: "Manual QA" },
  { label: "NBA Efficiency EDA", tag: "Python · Pandas" },
  { label: "ATITHI QR Ordering", tag: "Figma · UI/UX" },
  { label: "Campaign Tracker", tag: "Google Sheets" },
  { label: "CampusMate", tag: "Web Platform" },
  { label: "Let's Go Basketball Academy", tag: "Digital Lead" },
  { label: "Impeyan Solutions", tag: "Brand & Design" },
  { label: "LBEF Software Architecture Club", tag: "Head of Design" },
  { label: "Leo Club of Samarpan LBEF", tag: "Prof. Dev. Chair" },
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: "retail-sales-eda-r",
    index: "01",
    title: "Retail Sales & Customer Satisfaction EDA",
    subtitle: "High-volume transactional cleaning & cohort diagnostics in R",
    category: "Data & BI",
    stamp: "AUDITED",
    outcome:
      "Cleaned 302,010 raw rows → 293,905 verified orders ($402.0M revenue, $1,367.68 AOV, 64.9% satisfaction across 86,485 customers); uncovered an 11.8-pt satisfaction gap (Regular 60.8% vs. Premium 72.6%) and 8.4-pt Debit Card lag (60.1%, $102.2M sales).",
    highlights: [
      "Deduplicated and validated 302,010 transactional records down to 293,905 clean orders.",
      "Segmented 86,485 unique customers across membership tiers and payment rails.",
      "Identified two actionable retention drags: an 11.8-pt Regular-tier gap and an 8.4-pt Debit Card satisfaction lag.",
    ],
    tags: ["R", "dplyr", "ggplot2", "data.table"],
    repoUrl: "https://github.com/krysna-dev/retail-sales-eda-r",
    visualType: "retail-eda",
    metrics: [
      { label: "Verified Orders", value: "293,905" },
      { label: "Total Revenue", value: "$402.0M" },
      { label: "Tier Gap", value: "11.8 pts" },
    ],
  },
  {
    slug: "saucedemo-manual-qa-testing",
    index: "02",
    title: "E-Commerce Website Manual QA Testing (SauceDemo)",
    subtitle: "Persona-driven regression suite & formal release gate report",
    category: "Manual QA",
    stamp: "NO-GO ISSUED",
    outcome:
      "Authored Test Plan & 36 test cases across 6 personas; 77.8% pass rate (28/36); logged 9 defects (1 Critical, 2 High, 6 Medium) and issued a formal No-Go release summary.",
    highlights: [
      "Structured end-to-end Test Plan covering auth, cart state, sorting, and checkout across 6 distinct user personas.",
      "Executed 36 deterministic test cases (28 passed, 8 blocked/failed) using Chrome DevTools for DOM & state inspection.",
      "Documented 9 reproducible defect reports (1 Critical, 2 High, 6 Medium) leading to a formal No-Go recommendation.",
    ],
    tags: ["Manual QA", "Excel", "Chrome DevTools"],
    repoUrl: "https://github.com/krysna-dev/saucedemo-manual-qa-testing",
    visualType: "qa-matrix",
    metrics: [
      { label: "Test Cases", value: "36" },
      { label: "Pass Rate", value: "77.8%" },
      { label: "Defects Logged", value: "9" },
    ],
  },
  {
    slug: "nba-player-efficiency-eda",
    index: "03",
    title: "NBA Player Scoring & Efficiency EDA",
    subtitle: "Feature engineering & rotation-player efficiency analysis in Python",
    category: "Data & BI",
    stamp: "VERIFIED",
    outcome:
      "Cleaned 2025–26 NBA stats (582 → 350 rotation players); engineered Points per Minute, Assist-to-Turnover Ratio, and True Shooting % with Matplotlib charts.",
    highlights: [
      "Filtered 582 league entries down to 350 qualifying rotation players to eliminate low-minute noise.",
      "Engineered composite efficiency metrics: Points per Minute (PPM), Assist-to-Turnover Ratio, and True Shooting % (TS%).",
      "Built publication-ready Matplotlib visualizations comparing volume scoring against true efficiency.",
    ],
    tags: ["Python", "Pandas", "Matplotlib"],
    repoUrl: "https://github.com/krysna-dev/nba-player-efficiency-eda",
    visualType: "nba-efficiency",
    metrics: [
      { label: "Roster Pool", value: "582 → 350" },
      { label: "Metrics Built", value: "3 Core KPIs" },
      { label: "Stack", value: "Python" },
    ],
  },
  {
    slug: "atithi-qr-ordering",
    index: "04",
    title: "ATITHI | QR-Based Restaurant Ordering System",
    subtitle: "Contactless hospitality flow & interactive UI/UX prototypes",
    category: "UI & Web",
    stamp: "PROTOTYPED",
    outcome:
      "Designed a QR-based contactless restaurant ordering concept and interactive UI/UX prototypes.",
    highlights: [
      "Mapped frictionless scan-to-order guest journeys eliminating app downloads and table-wait bottlenecks.",
      "Designed cohesive menu hierarchy, cart customization, and live kitchen-status prototypes in Figma.",
      "Rapidly explored interaction flows and layout variants using Google Stitch alongside Figma.",
    ],
    tags: ["Figma", "Google Stitch", "UI/UX"],
    repoUrl: "https://github.com/krysna-dev/ATITHI",
    visualType: "atithi-qr",
    metrics: [
      { label: "Flow Type", value: "Scan → Order" },
      { label: "Design Tools", value: "Figma + Stitch" },
      { label: "Focus", value: "Zero-Friction UX" },
    ],
  },
  {
    slug: "social-media-campaign-tracker",
    index: "05",
    title: "Social Media & Campaign Engagement Tracker",
    subtitle: "Cross-platform reporting automation for U19 basketball campaigns",
    category: "Data & BI",
    stamp: "AUTOMATED",
    outcome:
      "Automated engagement workbook across 3 platforms using Pivot Tables, XLOOKUP, COUNTIFS, and SUMIFS to track reach, engagement rate, and MoM growth.",
    highlights: [
      "Consolidated multi-channel social metrics across 3 platforms into a unified single-source workbook.",
      "Engineered dynamic formulas with XLOOKUP, COUNTIFS, SUMIFS, and Pivot Tables for zero-manual-math updates.",
      "Surfaced reach, engagement rate, and month-over-month (MoM) growth trends for content decisions.",
    ],
    tags: ["Google Sheets", "Pivot Tables", "XLOOKUP"],
    repoUrl: "https://github.com/krysna-dev/u19-basketball-social-media-analytics",
    visualType: "social-tracker",
    metrics: [
      { label: "Platforms", value: "3 Unified" },
      { label: "Automation", value: "Pivot + XLOOKUP" },
      { label: "KPIs", value: "Reach & MoM" },
    ],
  },
  {
    slug: "campusmate-platform",
    index: "06",
    title: "CampusMate | Student Guidance & Community Platform",
    subtitle: "Front-end architecture for college discovery, mentors & events",
    category: "UI & Web",
    stamp: "SHIPPED",
    outcome:
      "Web-based student guidance platform featuring college directories, mentor discovery, profiles, events, and academic resources.",
    highlights: [
      "Architected responsive college directory, mentor discovery, user profile, event listing, and resource views.",
      "Built clean semantic layouts and interactive DOM filtering using vanilla HTML, CSS, and JavaScript.",
      "Focused on clarity and fast navigation for prospective and current students.",
    ],
    tags: ["HTML", "CSS", "JavaScript"],
    repoUrl: "https://github.com/krysna-dev/campusmate",
    visualType: "campusmate",
    metrics: [
      { label: "Modules", value: "5 Core Views" },
      { label: "Stack", value: "HTML / CSS / JS" },
      { label: "Audience", value: "Students" },
    ],
  },
];

export const CAPABILITIES: CapabilityPillar[] = [
  {
    id: "ai-prompting",
    number: "01",
    title: "AI & Prompting",
    headline: "Prompts that do real work, not party tricks.",
    description:
      "Structured prompt systems, evaluation rubrics, and applied AI workflows that cut noise out of research, QA prep, and rapid prototyping.",
    tools: ["Claude", "Claude Code", "Google AI Studio", "ChatGPT", "Gemini", "Output Evaluation"],
    accentStat: "Applied Workflows",
  },
  {
    id: "data-bi",
    number: "02",
    title: "Data & BI",
    headline: "Finding the signal inside noisy exports.",
    description:
      "Cleaning messy raw datasets, engineering meaningful metrics, and turning multi-table exports into sharp visual answers and BI dashboards.",
    tools: ["Python (Pandas, NumPy, Matplotlib)", "R (dplyr, ggplot2, data.table)", "MySQL", "Power BI", "Tableau", "Excel", "Google Sheets"],
    accentStat: "Cleaning → Insight",
  },
  {
    id: "manual-qa",
    number: "03",
    title: "Manual QA",
    headline: "Stress-testing user flows before real users do.",
    description:
      "Persona-based test plans, boundary and edge-case matrices, browser state debugging, and reproducible defect reports with clear ship/no-ship verdicts.",
    tools: ["Test Plans", "Test Case Design", "Edge-Case Testing", "Bug Reporting", "Chrome DevTools"],
    accentStat: "Break Before Launch",
  },
  {
    id: "ui-web",
    number: "04",
    title: "UI & Web",
    headline: "Sharp systems, zero visual clutter.",
    description:
      "Editorial brand identities, interactive wireframes and prototypes, and clean front-end builds grounded in typography, hierarchy, and restraint.",
    tools: ["Figma", "Canva", "Wireframing", "Prototyping", "Brand Design", "HTML", "CSS", "JavaScript", "Java", "Git/GitHub"],
    accentStat: "Design → Code",
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    role: "Digital Presence Lead",
    organization: "Let's Go Basketball Academy",
    period: "Apr 2026 – Present",
    location: "Kathmandu",
    summary:
      "Leading digital storytelling, social campaign tracking, and visual identity consistency across academy channels.",
    type: "work",
  },
  {
    role: "Graphic Designer",
    organization: "Impeyan Solutions",
    period: "Mar 2026",
    location: "Kathmandu",
    summary:
      "Delivered brand and campaign visuals across 8+ Instagram client accounts while maintaining 100% on-time delivery.",
    type: "work",
  },
  {
    role: "Head of Design and Media Team",
    organization: "LBEF Software Architecture Club",
    period: "Aug 2025 – Aug 2026",
    location: "LBEF Campus",
    summary:
      "Directed event branding, speaker announcements, and technical workshop visual identity for campus developer initiatives.",
    type: "leadership",
  },
  {
    role: "Professional Development Chairperson",
    organization: "Leo Club of Samarpan LBEF",
    period: "Aug 2025 – Aug 2026",
    location: "Kathmandu",
    summary:
      "Organized skill-building sessions, peer mentorship programs, and student leadership initiatives.",
    type: "leadership",
  },
  {
    role: "BSc.IT (Expected 2027)",
    organization: "Lord Buddha Education Foundation",
    period: "2024 – 2027 (Expected)",
    location: "Kathmandu",
    summary:
      "Undergraduate studies bridging software foundations, database systems, analytics, and human-centered design.",
    type: "education",
  },
  {
    role: "+2 Graduate (2024)",
    organization: "Brihaspati Vidhya Sadan",
    period: "Completed 2024",
    location: "Kathmandu",
    summary: "Higher secondary education foundation prior to undergraduate BSc.IT.",
    type: "education",
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: "Google AI Professional Certificate",
    issuer: "Coursera / Google",
    verifyUrl:
      "https://www.coursera.org/account/accomplishments/professional-cert/FNJME51TEFVF?utm_source=link&utm_medium=certificate&utm_content=cert_image&utm_campaign=sharing_cta&utm_product=prof",
  },
  {
    title: "Google AI Essentials",
    issuer: "Coursera / Google",
    date: "June 2026",
    verifyUrl: "https://www.coursera.org/account/accomplishments/specialization/FPH5PR9CFGSI",
  },
  {
    title: "Claude Code 101",
    issuer: "Anthropic Skilljar",
    verifyUrl: "https://verify.skilljar.com/c/sq4vrijbf57t",
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "suraj-bhattarai",
    name: "Suraj Bhattarai",
    role: "System Engineer @ NCHL | Freelance Cloud Engineer (AWS, Ansible, Terraform & Python)",
    context: "Krishna's mentor",
    excerpt:
      "Krishna stood out differently as he asks a lot of striking questions that bothers or conflicts with his understanding. It's a sign of growth that I have noticed in him a number of times. He is energetic, youthful, courageous and possesses high leadership skills. He would be a great fit in any team that values individual strength and team skills, from a young age.",
    fullQuote:
      "It's certain curious and enthusiastic people like Krishna Bala who give a strong vibes of growth and potential. I am happy to write about Krishna as I am an educator and trainer who mentored him during his university years in various workshops. Krishna stood out differently as he asks a lot of striking questions that bothers or conflicts with his understanding. It's a sign of growth that I have noticed in him a number of times. He is energetic, youthful, courageous and possesses high leadership skills. He was an organizer to LBEF student events as well as a participant in some. Organizational and team skills are something noticeable in him, that's the effort he put in managing his on-campus team of students. He would be a great fit in any team that values individual strength and team skills, from a young age. I wish him best wishes and success to every step he takes.",
    sourceUrl: "https://www.linkedin.com/in/krishna-bala-shrestha/",
  },
  {
    id: "muna-bhattarai",
    name: "Muna Bhattarai",
    role: "Cloud & DevOps Engineer | AWS Community Builder | Grafana Champion | Technical Educator",
    context: "Krishna's mentor at GitHub Universe Watch Party & Git & GitHub Workshop, LBEF Campus",
    excerpt:
      "As part of the organizing committee, he led the design work for the event, creating posters, banners, and speaker announcement posts that were clean, creative, and impactful. His ability to contribute from both design and tech perspectives, along with his proactive attitude, makes him a valuable team member.",
    fullQuote:
      "I mentored Krishna during the GitHub Universe Watch Party and Git & GitHub Workshop at LBEF Campus. As part of the organizing committee, he led the design work for the event, creating posters, banners, and speaker announcement posts that were clean, creative, and impactful. He was also actively engaged throughout the sessions and workshop, showing strong interest in both the technical and collaborative aspects of Git and GitHub. His ability to contribute from both design and tech perspectives, along with his proactive attitude, makes him a valuable team member. I'm happy to recommend him and wish him continued success.",
    sourceUrl: "https://www.linkedin.com/in/krishna-bala-shrestha/",
  },
];
