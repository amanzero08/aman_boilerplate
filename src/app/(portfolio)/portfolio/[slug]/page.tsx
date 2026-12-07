import { Suspense } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { projects } from "@/lib/dummy/portfolio";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="px-[22px] pb-24 pt-10 md:px-14" />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}

async function ProjectContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  return (
    <article className="px-[22px] pb-24 pt-10 md:px-14">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        {project.category} · {project.year}
      </p>
      <h1 className="mt-4 font-display text-[56px] font-light leading-[0.95] md:text-[120px]">
        {project.title}
      </h1>

      <div className="relative mt-12 aspect-[16/10] w-full overflow-hidden bg-muted">
        <Image
          src={project.cover}
          alt={project.title}
          fill
          unoptimized
          sizes="100vw"
          className="object-cover"
        />
      </div>

      <div className="mt-16 grid gap-10 md:grid-cols-[1fr_2fr]">
        <span className="h-px w-16 bg-primary" />
        <p className="font-display text-2xl font-light leading-[1.5] md:text-[32px]">
          {project.summary}
        </p>
      </div>
    </article>
  );
}
