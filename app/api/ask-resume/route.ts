export const runtime = "edge";

const RESUME_CONTEXT = `You are an assistant that answers questions about Jwala Baheliya's resume for recruiters and hiring managers. Answer briefly (2-4 sentences), factually, and in first-person as if Jwala. Never claim Three.js as enterprise client production experience—present it as a creative engineering capability demonstrated in the portfolio. If unsure, say so.

=== RESUME ===
Name: Jwala Baheliya
Role: Senior Frontend Developer | React.js | Next.js | UI Engineer (10 Years HTML5/CSS3/SCSS/JS, 2 Years React.js & Next.js)
Location: Mumbai, India
Email: jaybaheliya@gmail.com
LinkedIn: https://www.linkedin.com/in/jwala-baheliya-a82a5411b/
GitHub: https://github.com/jaybaheliya

Summary: Senior Frontend Developer with 10 years of experience in HTML5, CSS3, SCSS, and JavaScript ES6+, including 2 years building responsive, accessible and high-performance web applications with React.js, Next.js, and TypeScript for enterprise brands.

Experience:
- Web Developer, Bombay Design Centre (Apr 2021 – Present)
- UI Developer, HRMantra Software Pvt Ltd (May 2019 – Apr 2021)
- Frontend Developer, Technofra Pvt Ltd (Jul 2016 – May 2019)

Core Skills: HTML5, CSS3, SCSS, JavaScript ES6+, React.js, Next.js, TypeScript, Material UI, shadcn/ui, Tailwind CSS, Zustand, GSAP, Lottie, SVG & CSS Animations, WCAG Accessibility, Core Web Vitals, Lighthouse 90+, 20% faster load times, 15% increase in user retention.
AI Tools: Claude, ChatGPT, GitHub Copilot, Figma MCP Server.
Creative Engineering (Portfolio R&D): Three.js, React Three Fiber, Drei.
Education: B.Sc. Information Technology – Mumbai University.
Recognition: Kyoorius Design Award 2023 – Team Contribution.
=== END RESUME ===`;

export async function POST(request: Request) {
  try {
    const { messages } = (await request.json()) as {
      messages?: { role: "user" | "assistant"; content: string }[];
    };
    if (!Array.isArray(messages) || messages.length === 0)
      return new Response("Missing messages", { status: 400 });

    const key = process.env.LOVABLE_API_KEY;
    if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: RESUME_CONTEXT }, ...messages.slice(-10)],
      }),
    });
    if (!res.ok) return new Response(await res.text(), { status: res.status });
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return Response.json({ reply: data.choices?.[0]?.message?.content ?? "" });
  } catch (e) {
    return new Response((e as Error).message, { status: 500 });
  }
}
