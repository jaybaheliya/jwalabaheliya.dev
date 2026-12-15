import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { EXPERIENCE, PERFORMANCE_METRICS, PROFILE, SELECTED_CLIENTS } from "./resume-data";

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length <= maxChars) {
      cur = (cur + " " + w).trim();
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export async function downloadResumePdf() {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const marginX = 44;
  const dark = rgb(0.09, 0.11, 0.16);
  const muted = rgb(0.36, 0.4, 0.48);
  const accent = rgb(0.75, 0.5, 0.08);
  const ruleColor = rgb(0.86, 0.88, 0.91);

  let y = 796;

  const drawRule = () => {
    page.drawLine({
      start: { x: marginX, y },
      end: { x: 595.28 - marginX, y },
      thickness: 0.7,
      color: ruleColor,
    });
    y -= 12;
  };

  const drawHeading = (label: string) => {
    y -= 6;
    page.drawText(label.toUpperCase(), {
      x: marginX,
      y,
      size: 9,
      font: fontBold,
      color: accent,
    });
    y -= 6;
    drawRule();
  };

  // Header
  page.drawText(PROFILE.name, { x: marginX, y, size: 22, font: fontBold, color: dark });
  y -= 16;
  page.drawText(`${PROFILE.title}  |  10 Yrs UI/JS/SCSS · 2 Yrs React & Next.js`, {
    x: marginX,
    y,
    size: 10.5,
    font: fontBold,
    color: muted,
  });
  y -= 14;
  page.drawText(
    `${PROFILE.location}  |  ${PROFILE.email}  |  ${PROFILE.phone}  |  jwalabaheliya-dev.vercel.app`,
    { x: marginX, y, size: 8.5, font: fontRegular, color: muted },
  );
  y -= 12;
  page.drawText(`LinkedIn: ${PROFILE.linkedin}  |  GitHub: ${PROFILE.github}`, {
    x: marginX,
    y,
    size: 8.5,
    font: fontRegular,
    color: muted,
  });
  y -= 12;

  // Summary
  drawHeading("Professional Summary");
  for (const line of wrapText(PROFILE.summary, 96)) {
    page.drawText(line, { x: marginX, y, size: 9.5, font: fontRegular, color: dark });
    y -= 13;
  }

  // Core Skills
  drawHeading("Core Technical Stack & AI Workflow");
  const skillLines = [
    "Frontend & UI: HTML5, CSS3, SCSS, JavaScript ES6+, TypeScript, React.js, Next.js, Tailwind CSS, Material UI, shadcn/ui, Zustand",
    "Animation & Creative: GSAP, Lottie, SVG & CSS Animations, Three.js / React Three Fiber (Portfolio Creative Engineering)",
    "Performance & Craft: Core Web Vitals, Lighthouse 90+, WCAG Accessibility, Figma-to-Code, Cross-Browser QA, Shopify Liquid",
    "AI-Assisted Engineering: Claude, ChatGPT, GitHub Copilot, Figma MCP Server",
  ];
  for (const row of skillLines) {
    for (const line of wrapText(row, 98)) {
      page.drawText(line, { x: marginX, y, size: 9, font: fontRegular, color: dark });
      y -= 12;
    }
  }

  // Performance Highlights
  drawHeading("Measurable Performance Impact");
  const perfLine = PERFORMANCE_METRICS.map((m) => `${m.metric} ${m.label}`).join("   |   ");
  page.drawText(perfLine, { x: marginX, y, size: 9, font: fontBold, color: dark });
  y -= 14;

  // Experience
  drawHeading("Professional Experience");
  for (const exp of EXPERIENCE) {
    page.drawText(`${exp.role} — ${exp.company}`, {
      x: marginX,
      y,
      size: 10.5,
      font: fontBold,
      color: dark,
    });
    page.drawText(exp.period, {
      x: 430,
      y,
      size: 9,
      font: fontRegular,
      color: muted,
    });
    y -= 13;
    for (const h of exp.highlights) {
      const wrapped = wrapText(h, 94);
      wrapped.forEach((line, idx) => {
        page.drawText(idx === 0 ? `• ${line}` : `  ${line}`, {
          x: marginX + 4,
          y,
          size: 8.8,
          font: fontRegular,
          color: dark,
        });
        y -= 11.5;
      });
    }
    y -= 5;
  }

  // Selected Clients
  drawHeading("Selected Enterprise Clients");
  const clientText = SELECTED_CLIENTS.map((c) => c.name).join("  •  ");
  for (const line of wrapText(clientText, 98)) {
    page.drawText(line, { x: marginX, y, size: 8.8, font: fontRegular, color: dark });
    y -= 12;
  }

  // Education & Recognition
  drawHeading("Education & Recognition");
  page.drawText(
    `${PROFILE.education.degree} — ${PROFILE.education.institution} (${PROFILE.education.year} · ${PROFILE.education.details})`,
    { x: marginX, y, size: 9.2, font: fontRegular, color: dark },
  );
  y -= 13;
  page.drawText(`${PROFILE.award.title} — ${PROFILE.award.subtitle}`, {
    x: marginX,
    y,
    size: 9.2,
    font: fontBold,
    color: dark,
  });

  const bytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Jwala-Baheliya-Senior-Frontend-Developer-Resume.pdf";
  a.click();
  URL.revokeObjectURL(url);
}
