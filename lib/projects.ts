export type Project = {
  slug: string;
  tag: string;
  sector: string;
  title: string;
  accentHex: string;
  problem: string;
  solution: string;
  stack: string[];
  links: { live: string; secondary?: string; secondaryLabel?: string };
  role: string;
  year: string;
  outcomes: string[];
  architectureFocus: string[];
};

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const RAW: Omit<Project, "slug">[] = [
  {
    tag: "Real Estate · Flagship",
    sector: "Luxury Residential",
    title: "Rustomjee",
    accentHex: "#e5a93c",
    problem:
      "Corporate platform and campaign ecosystem for one of Mumbai's premier real-estate developers — required translating high-craft editorial layouts into fast, responsive marketing pages.",
    solution:
      "Built responsive, pixel-accurate pages from Figma and Adobe XD using semantic HTML5, SCSS, JavaScript, React, and Next.js patterns with gallery optimization and SEO fundamentals.",
    stack: ["React.js", "Next.js", "HTML5", "SCSS", "JavaScript"],
    links: { live: "https://www.rustomjee.com/" },
    role: "Web Developer · Bombay Design Centre",
    year: "2022 – Present",
    outcomes: [
      "Pixel-accurate frontend delivery across flagship corporate pages, property showcases, and campaign micro-sites",
      "Improved Core Web Vitals, asset budgets, and page responsiveness on key marketing pages",
      "Reusable gallery and enquiry components adopted across brand properties",
    ],
    architectureFocus: ["Component Reusability", "Core Web Vitals", "Responsive Galleries"],
  },
  {
    tag: "BFSI · Institutional",
    sector: "Investment Banking",
    title: "Kotak Investment Banking",
    accentHex: "#ef4444",
    problem:
      "Institutional-grade web presence for Kotak's investment banking division — dense editorial content, strict BFSI brand governance, and cross-client HTML email campaigns.",
    solution:
      "Engineered responsive frontend templates and shipped cross-client HTML emailers tested across Outlook, Gmail, and Apple Mail.",
    stack: ["HTML5", "SCSS", "JavaScript", "HTML Emailers"],
    links: { live: "https://investmentbank.kotak.com/" },
    role: "Web Developer · Bombay Design Centre",
    year: "2022 – 2024",
    outcomes: [
      "Shipped the responsive institutional site under strict BFSI design compliance",
      "Built HTML email marketing campaigns reaching 100K+ users with high inbox fidelity",
      "Zero visual regressions across quarterly compliance and browser reviews",
    ],
    architectureFocus: ["BFSI Brand Fidelity", "Cross-Client Email HTML", "Accessibility"],
  },
  {
    tag: "Conglomerate · Enterprise",
    sector: "Multi-Business Brand",
    title: "Godrej",
    accentHex: "#10b981",
    problem:
      "Corporate digital presence for one of India's largest conglomerates — unifying diverse product lines and audiences under one cohesive brand system.",
    solution:
      "Contributed semantic, accessible frontend markup and fluid responsive layouts across corporate brand pages with lazy media loading.",
    stack: ["HTML5", "SCSS", "JavaScript", "jQuery"],
    links: { live: "https://www.godrej.com/" },
    role: "Web Developer · Bombay Design Centre",
    year: "2021 – 2023",
    outcomes: [
      "Delivered semantic, WCAG-aligned markup across group-level brand pages",
      "Improved mobile responsiveness through fluid grids and deferred media loading",
      "Maintained shared UI patterns reused across sister brand teams",
    ],
    architectureFocus: ["Semantic HTML5", "WCAG Accessibility", "Shared UI Patterns"],
  },
  {
    tag: "Real Estate · Enterprise",
    sector: "Residential & Commercial",
    title: "Shapoorji Pallonji Real Estate",
    accentHex: "#38bdf8",
    problem:
      "Flagship digital experience for Shapoorji Pallonji Real Estate and sibling brand Joyville Homes — rich property showcases paired with reliable lead-capture flows.",
    solution:
      "Built responsive React and SCSS pages from design specs, implemented structured enquiry flows, and verified cross-browser stability.",
    stack: ["React.js", "HTML5", "SCSS", "JavaScript"],
    links: {
      live: "https://www.shapoorjirealestate.com/",
      secondary: "https://www.joyvillehomes.com/",
      secondaryLabel: "Joyville Homes",
    },
    role: "Web Developer · Bombay Design Centre",
    year: "2022",
    outcomes: [
      "Clearer CTA hierarchy and responsive enquiry flows across property detail pages",
      "Cross-browser QA cleared across modern and legacy enterprise browsers",
      "Modular layout patterns extended to launch the Joyville Homes sibling platform",
    ],
    architectureFocus: ["Lead-Capture UX", "Cross-Browser QA", "Modular Sections"],
  },
  {
    tag: "Retail · E-Commerce",
    sector: "Consumer D2C",
    title: "VIP Bags",
    accentHex: "#f59e0b",
    problem:
      "High-traffic D2C e-commerce storefront on Shopify — needed cleaner collection/PDP templates, responsive polish, and maintainable theme sections.",
    solution:
      "Customizing the Shopify Liquid theme architecture, standardizing design tokens, and refining product detail and mobile browsing layouts.",
    stack: ["Shopify", "Liquid", "SCSS", "JavaScript"],
    links: { live: "https://vipbags.com/" },
    role: "Web Developer · Bombay Design Centre",
    year: "2025 – Present",
    outcomes: [
      "Streamlined PDP and collection templates for faster mobile product discovery",
      "Refactored Liquid sections into reusable, merchandiser-friendly blocks",
      "Standardized spacing and typography tokens across storefront views",
    ],
    architectureFocus: ["Shopify Liquid Architecture", "Mobile PDP UX", "Design Tokens"],
  },
  {
    tag: "Enterprise · Chemicals & Infra",
    sector: "Tata Chemicals & RMZ",
    title: "Tata Chemicals & RMZ",
    accentHex: "#a855f7",
    problem:
      "Enterprise corporate platforms for global industrial and commercial real-estate leaders requiring crisp editorial hierarchy, fast load performance, and responsive precision.",
    solution:
      "Delivered responsive, performance-tuned frontend builds from Figma designs with clean SCSS/Tailwind styling and smooth micro-interactions.",
    stack: ["React.js", "Next.js", "TypeScript", "Tailwind CSS", "SCSS"],
    links: {
      live: "https://www.tatachemicals.com/",
      secondary: "https://www.rmz.com/",
      secondaryLabel: "RMZ Corp",
    },
    role: "Web Developer · Bombay Design Centre",
    year: "2023 – 2025",
    outcomes: [
      "Delivered enterprise-grade responsive layouts across desktop and mobile viewports",
      "Improved Core Web Vitals stability, semantic SEO structure, and mobile responsiveness",
      "Built accessible navigation and content modules for global audiences",
    ],
    architectureFocus: ["Enterprise Design Fidelity", "Core Web Vitals", "Responsive Systems"],
  },
];

export const PROJECTS: Project[] = RAW.map((p) => ({ ...p, slug: slugify(p.title) }));
export const getProject = (slug: string) => PROJECTS.find((p) => p.slug === slug);
