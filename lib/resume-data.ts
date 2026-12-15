export const PROFILE = {
  name: "Jwala Baheliya",
  shortName: "Jwala",
  title: "Senior Frontend Developer | React.js | Next.js | UI Engineer",
  yearsExperience: 10,
  experienceLabel: "10 Years",
  location: "Mumbai, India",
  availability: "Open to Senior Frontend, React, Next.js & UI Engineer roles",
  email: "jaybaheliya@gmail.com",
  phone: "(+91) 90296 52067",
  phoneHref: "tel:+919029652067",
  portfolio: "https://jwalabaheliya-dev.vercel.app/",
  linkedin: "https://www.linkedin.com/in/jwala-baheliya-a82a5411b/",
  github: "https://github.com/jaybaheliya",
  summary:
    "Senior Frontend Developer with 10 years of experience in HTML5, CSS3, SCSS, and JavaScript ES6+ — including 2 years building responsive, accessible, high-performance applications with React.js, Next.js, and TypeScript for enterprise brands.",
  education: {
    degree: "B.Sc. Information Technology",
    institution: "Mumbai University",
    year: "2015",
    details: "Grade A · CGPA 6.07",
  },
  award: {
    title: "Kyoorius Design Award 2023",
    subtitle: "Team Contribution · Bombay Design Centre",
    description:
      "Recognized for collaborative design and frontend engineering craftsmanship on enterprise digital experiences shipped at Bombay Design Centre.",
  },
} as const;

export const CORE_TECHNOLOGIES = [
  { name: "React.js", category: "Frameworks", level: "2 Yrs Production", detail: "2 years building component architectures, hooks & reusable enterprise UI" },
  { name: "Next.js", category: "Frameworks", level: "2 Yrs Production", detail: "2 years shipping App Router, SSR/SSG, SEO & route performance" },
  { name: "TypeScript", category: "Languages", level: "Modern Stack", detail: "Strict type contracts, scalable UI APIs & zero-runtime-guesswork" },
  { name: "JavaScript ES6+", category: "Languages", level: "10 Yrs Mastery", detail: "10 years of async orchestration, DOM mastery & clean modular patterns" },
  { name: "HTML5", category: "Markup & Style", level: "10 Yrs Mastery", detail: "10 years of semantic structure, WCAG landmarks & cross-client email markup" },
  { name: "CSS3 & SCSS", category: "Markup & Style", level: "10 Yrs Mastery", detail: "10 years of responsive grids, fluid layouts, BEM & maintainable stylesheets" },
  { name: "Tailwind CSS", category: "UI Systems", level: "Core Production", detail: "Utility-first design tokens, custom themes & responsive systems" },
  { name: "Material UI", category: "UI Systems", level: "Core Production", detail: "Enterprise component theming, accessible data interfaces" },
  { name: "shadcn/ui", category: "UI Systems", level: "Core Production", detail: "Composable Radix primitives with full styling ownership" },
  { name: "Zustand", category: "State", level: "Core Production", detail: "Lightweight, predictable client state without boilerplate" },
  { name: "GSAP", category: "Motion", level: "Production & Creative", detail: "ScrollTrigger timelines, choreographed reveals & smooth motion" },
  { name: "Lottie", category: "Motion", level: "Production & Creative", detail: "Vector motion playback for crisp UI feedback & storytelling" },
  { name: "SVG & CSS Animations", category: "Motion", level: "10 Yrs Mastery", detail: "60fps GPU-composited micro-interactions & vector choreography" },
  { name: "Three.js / R3F", category: "Creative Lab", level: "Portfolio R&D", detail: "Interactive WebGL scenes & shaders demonstrated in this portfolio" },
] as const;

export const SKILL_GROUPS: { title: string; badge: string; items: string[] }[] = [
  {
    title: "Core Frontend & UI Systems",
    badge: "Production",
    items: [
      "React.js",
      "Next.js",
      "TypeScript",
      "JavaScript ES6+",
      "HTML5",
      "CSS3",
      "SCSS / Sass",
      "Tailwind CSS",
      "Material UI",
      "shadcn/ui",
      "Zustand",
      "Bootstrap",
      "Shopify Liquid",
    ],
  },
  {
    title: "Motion, Graphics & Creative Coding",
    badge: "Interactive",
    items: [
      "GSAP (ScrollTrigger)",
      "Lottie",
      "SVG & CSS Animations",
      "Micro-interactions",
      "Three.js (Portfolio R&D)",
      "React Three Fiber (Portfolio R&D)",
      "Drei (Portfolio R&D)",
    ],
  },
  {
    title: "Performance, Quality & Architecture",
    badge: "Engineering",
    items: [
      "Core Web Vitals (LCP, CLS, INP)",
      "Lighthouse 90+ Optimization",
      "WCAG Accessibility",
      "Component Architecture",
      "Responsive Web Design",
      "Cross-Browser QA",
      "RESTful APIs",
      "BEM Methodology",
    ],
  },
  {
    title: "Design Handoff & Tooling",
    badge: "Workflow",
    items: [
      "Figma",
      "Adobe XD",
      "Adobe Photoshop",
      "Adobe Illustrator",
      "Design Systems",
      "Git & GitHub",
      "Vite & Webpack",
      "Chrome DevTools",
    ],
  },
];

export type ExperienceItem = {
  role: string;
  company: string;
  period: string;
  duration: string;
  location: string;
  highlights: string[];
  stack: string[];
};

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: "Web Developer",
    company: "Bombay Design Centre",
    period: "April 2021 – Present",
    duration: "5+ yrs",
    location: "Mumbai, India",
    highlights: [
      "Translated Figma and Adobe XD designs into pixel-accurate, responsive web applications and marketing platforms for 15+ premier enterprise brands including Rustomjee, Godrej, Kotak Investment Banking, Tata Chemicals, Shapoorji Pallonji, VIP Bags, RMZ, Yes Bank, and AU Bank.",
      "Engineered modern web interfaces using React.js, Next.js, TypeScript, and Tailwind CSS; optimized website performance resulting in 20% faster load times, consistent Lighthouse scores of 90+, and a 15% increase in user retention.",
      "Developed responsive HTML email marketing campaigns for Kotak reaching 100K+ users with cross-client inbox fidelity; collaborated closely with UI/UX designers and backend teams.",
    ],
    stack: ["React.js", "Next.js", "TypeScript", "Tailwind CSS", "SCSS", "GSAP", "Shopify Liquid"],
  },
  {
    role: "UI Developer",
    company: "HRMantra Software Pvt Ltd",
    period: "May 2019 – April 2021",
    duration: "2 yrs",
    location: "Mumbai, India",
    highlights: [
      "Led UI development and frontend design for HRMantra's enterprise SaaS HR & payroll software serving 250K+ active employees, delivering intuitive multi-module workflows that reduced task completion time by 25%.",
      "Developed and maintained dynamic, accessible web interfaces using HTML5, CSS3, and JavaScript with a focus on cross-browser stability and reusable component patterns.",
    ],
    stack: ["HTML5", "CSS3", "JavaScript", "Responsive UI", "WCAG", "Cross-Browser QA"],
  },
  {
    role: "Frontend Developer",
    company: "Technofra Pvt Ltd",
    period: "July 2016 – May 2019",
    duration: "3 yrs",
    location: "Mumbai, India",
    highlights: [
      "Designed and deployed visually compelling, responsive user interfaces across 20+ consumer and business web applications, elevating mobile responsiveness and user engagement.",
      "Built scalable frontend features using HTML, CSS, JavaScript, and ASP.NET, reducing page asset weight by 30% while ensuring cross-browser consistency and reliability.",
    ],
    stack: ["HTML5", "CSS3", "JavaScript", "ASP.NET", "Responsive Design", "Asset Optimization"],
  },
];

export const PERFORMANCE_METRICS = [
  {
    metric: "20%",
    label: "Faster Load Times",
    context: "Measured across enterprise brand platforms via asset budgets, lazy loading, and bundle optimization.",
    pillar: "Speed & Payload",
  },
  {
    metric: "90+",
    label: "Lighthouse Scores",
    context: "Consistently achieved across marketing & enterprise web builds through semantic markup and Core Web Vitals tuning.",
    pillar: "Core Web Vitals",
  },
  {
    metric: "15%",
    label: "User Retention Lift",
    context: "Driven by responsive UX polish, smoother interactive journeys, and reliable cross-device rendering.",
    pillar: "Engagement",
  },
  {
    metric: "WCAG",
    label: "Accessibility & Vitals",
    context: "Keyboard navigation, contrast discipline, semantic landmarks, and LCP / CLS / INP optimization.",
    pillar: "A11y Standards",
  },
] as const;

export const AI_WORKFLOW_TOOLS = [
  {
    name: "Claude",
    role: "Architecture & Refactoring Partner",
    description:
      "Used to reason through complex component hierarchies, TypeScript type narrowing, accessibility edge cases, and clean code reviews before shipping.",
    tag: "Reasoning & Code",
  },
  {
    name: "ChatGPT",
    role: "Rapid Prototyping & Edge-Case Exploration",
    description:
      "Accelerates regex/data transformations, cross-browser CSS fallback verification, and quick technical brainstorming during tight sprints.",
    tag: "Velocity",
  },
  {
    name: "GitHub Copilot",
    role: "In-Editor Flow & Boilerplate Acceleration",
    description:
      "Speeds up repetitive React component scaffolding, Tailwind utility composition, and unit-level helper patterns inside the IDE.",
    tag: "IDE Pairing",
  },
  {
    name: "Figma MCP Server",
    role: "Design-to-Code Token Fidelity",
    description:
      "Bridges Figma design specs directly into structured tokens, spacing rules, and React/Tailwind components for faithful handoff.",
    tag: "Design-to-Code",
  },
] as const;

export const SELECTED_CLIENTS = [
  { name: "Godrej", url: "https://www.godrej.com/" },
  { name: "Kotak Investment Banking", url: "https://investmentbank.kotak.com/" },
  { name: "Tata Chemicals", url: "https://www.tatachemicals.com/" },
  { name: "Shapoorji Pallonji", url: "https://www.shapoorjirealestate.com/" },
  { name: "Rustomjee", url: "https://www.rustomjee.com/" },
  { name: "VIP Bags", url: "https://vipbags.com/" },
  { name: "RMZ", url: "https://www.rmz.com/" },
  { name: "Yes Bank", url: "https://www.yesbank.in/" },
  { name: "AU Bank", url: "https://www.aubank.in/" },
  { name: "Joyville Homes", url: "https://www.joyvillehomes.com/" },
  { name: "Kokuyo Camlin", url: "https://www.kokuyocamlin.com/" },
  { name: "Mezete", url: "https://www.mezete.com/" },
  { name: "Kasih Food", url: "https://www.kasihfood.com/" },
  { name: "Viceroy Properties", url: "https://www.viceroyproperties.in/" },
  { name: "Bharat Connect", url: "https://www.bharat-connect.com/" },
  { name: "Delhi Redz", url: "https://www.delhiredz.com/" },
  { name: "Employee Vibes", url: "https://www.employeevibes.com/" },
  { name: "Bits Design School", url: "https://www.bitsdesign.edu.in/" },
  { name: "Asign Art", url: "https://www.asign.art/" },
] as const;
