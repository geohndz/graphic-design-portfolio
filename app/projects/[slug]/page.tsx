import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CaseStudyPanel } from "@/components/CaseStudyPanel";
import { findProject, projects } from "@/lib/projects";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: `${project.title} — Portfolio`,
    description: project.caseStudy.intro,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) notFound();
  return <CaseStudyPanel project={project} />;
}
