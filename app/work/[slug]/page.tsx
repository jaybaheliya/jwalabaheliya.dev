import { notFound } from "next/navigation";
import CaseStudyPage from "./_source";
import { getProject } from "@/lib/projects";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  return <CaseStudyPage project={project} />;
}
