"use client";

import Link from "next/link";
import { ArrowLeft, Calendar, Tools, User } from "@carbon/icons-react";
import { bio, findCategory, type Project } from "@/lib/projects";

type Props = {
  project: Project;
};

/**
 * The left panel that appears when a project is open (mat shell reveals ~25%
 * width). Contains the writeup; gallery lives on the mat side.
 */
export function CaseStudyPanel({ project }: Props) {
  const category = findCategory(project.category);
  const mailtoLink = bio.links.find((l) => l.href.startsWith("mailto:"));

  return (
    <aside className="relative z-30 flex h-full w-full flex-col overflow-y-auto bg-white">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-200 bg-white/95 px-6 py-4 backdrop-blur">
        <Link
          href="/"
          aria-label="Back to mat"
          className="grid h-9 w-9 place-items-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-100"
        >
          <ArrowLeft size={18} />
        </Link>
        {category ? (
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-zinc-800"
            style={{
              backgroundColor: `color-mix(in srgb, ${category.accent} 14%, white)`,
              boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${category.accent} 38%, transparent)`,
            }}
          >
            <category.icon size={12} style={{ color: category.accent }} />
            {category.label}
          </span>
        ) : null}
      </div>

      <div className="flex-1 px-6 py-8">
        <h1 className="text-2xl font-semibold leading-tight text-zinc-900">
          {project.title}
        </h1>

        <dl className="mt-5 grid grid-cols-1 gap-3 border-y border-dashed border-zinc-200 py-4 text-[13px]">
          <div className="flex items-start gap-2">
            <Calendar size={14} className="mt-0.5 text-zinc-400" />
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                Year
              </dt>
              <dd className="text-zinc-700">{project.year}</dd>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <User size={14} className="mt-0.5 shrink-0 text-zinc-400" />
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                Role
              </dt>
              <dd className="text-zinc-700">{project.caseStudy.role}</dd>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Tools size={14} className="mt-0.5 shrink-0 text-zinc-400" />
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                Tools
              </dt>
              <dd className="text-zinc-700">
                {project.caseStudy.tools.join(", ")}
              </dd>
            </div>
          </div>
        </dl>

        <p className="mt-6 text-[15px] leading-relaxed text-zinc-700">
          {project.caseStudy.intro}
        </p>

        {project.caseStudy.sections.map((section, i) => (
          <section key={i} className="mt-8">
            {section.heading ? (
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-zinc-900">
                {section.heading}
              </h2>
            ) : null}
            <p className="text-[14px] leading-relaxed whitespace-pre-wrap text-zinc-700">
              {section.body}
            </p>
          </section>
        ))}
      </div>

      <div className="border-t border-zinc-200 bg-zinc-50/60 px-6 py-5 text-[12px] text-zinc-500">
        <p>
          Want to talk about a project like this? <br />
          {mailtoLink ? (
            <a className="text-zinc-900 underline" href={mailtoLink.href}>
              {mailtoLink.href.replace("mailto:", "")}
            </a>
          ) : (
            <span className="text-zinc-900">Add a mailto link in `lib/projects.ts`.</span>
          )}
        </p>
      </div>
    </aside>
  );
}
