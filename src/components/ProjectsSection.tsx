import { ArrowRight, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import type { ProjectItem } from '../types/cms';

interface ProjectsSectionProps {
  kicker: string;
  heading: string;
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}

function ProjectThumbnail({
  variant,
  imageUrl,
  title,
}: {
  variant: ProjectItem['previewVariant'];
  imageUrl: string;
  title: string;
}) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={title}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
      />
    );
  }

  if (variant === 'analytics') {
    return (
      <div className="h-full w-full bg-[#0E131D] p-3 flex flex-col gap-2.5 select-none">
        <div className="flex items-center justify-between border-b border-white/8 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-600" />
            <span className="h-2 w-2 rounded-full bg-slate-600" />
            <span className="h-2 w-2 rounded-full bg-slate-600" />
          </div>
          <div className="h-2 w-20 rounded bg-white/10" />
        </div>
        <div className="grid grid-cols-12 gap-2 flex-1">
          <div className="col-span-3 rounded-lg bg-[#141A26] p-2 space-y-1.5">
            <div className="h-2 w-full rounded bg-amber-500/40" />
            <div className="h-1.5 w-4/5 rounded bg-white/10" />
            <div className="h-1.5 w-3/5 rounded bg-white/10" />
            <div className="h-1.5 w-4/5 rounded bg-white/10" />
          </div>
          <div className="col-span-9 flex flex-col gap-2">
            <div className="grid grid-cols-3 gap-1.5">
              <div className="rounded bg-[#141A26] p-1.5">
                <div className="h-1.5 w-8 rounded bg-slate-500/50" />
                <div className="mt-1 h-2.5 w-12 rounded bg-sky-400/70" />
              </div>
              <div className="rounded bg-[#141A26] p-1.5">
                <div className="h-1.5 w-8 rounded bg-slate-500/50" />
                <div className="mt-1 h-2.5 w-10 rounded bg-amber-400/70" />
              </div>
              <div className="rounded bg-[#141A26] p-1.5">
                <div className="h-1.5 w-8 rounded bg-slate-500/50" />
                <div className="mt-1 h-2.5 w-11 rounded bg-emerald-400/70" />
              </div>
            </div>
            <div className="flex-1 rounded bg-[#141A26] p-2 flex items-end gap-1.5">
              {[38, 62, 48, 76, 58, 86, 72, 92].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t bg-gradient-to-t from-sky-500/60 to-sky-400/90"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'ecommerce') {
    return (
      <div className="h-full w-full bg-[#F8FAFC] p-3 flex flex-col gap-2.5 select-none text-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div className="h-2.5 w-16 rounded bg-slate-900" />
          <div className="flex gap-2">
            <div className="h-2 w-8 rounded bg-slate-300" />
            <div className="h-2 w-8 rounded bg-slate-300" />
            <div className="h-2 w-6 rounded bg-amber-500" />
          </div>
        </div>
        <div className="rounded-lg bg-slate-100 p-2.5 flex items-center justify-between">
          <div className="space-y-1">
            <div className="h-2.5 w-28 rounded bg-slate-800" />
            <div className="h-1.5 w-20 rounded bg-slate-400" />
          </div>
          <div className="h-5 w-14 rounded-full bg-slate-900" />
        </div>
        <div className="grid grid-cols-4 gap-2 flex-1">
          {['bg-slate-800', 'bg-stone-300', 'bg-slate-600', 'bg-zinc-800'].map((tone, i) => (
            <div key={i} className="rounded border border-slate-200 bg-white p-1.5 flex flex-col justify-between">
              <div className={`h-12 w-full rounded ${tone}`} />
              <div className="space-y-1 pt-1">
                <div className="h-1.5 w-full rounded bg-slate-300" />
                <div className="h-1.5 w-1/2 rounded bg-amber-500" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'kanban') {
    return (
      <div className="h-full w-full bg-[#11151F] p-3 flex flex-col gap-2.5 select-none">
        <div className="flex items-center justify-between border-b border-white/8 pb-2">
          <div className="h-2.5 w-24 rounded bg-white/15" />
          <div className="h-4 w-14 rounded bg-amber-500/80" />
        </div>
        <div className="grid grid-cols-3 gap-2 flex-1">
          {[0, 1, 2].map((col) => (
            <div key={col} className="rounded-lg bg-[#181D2A] p-2 space-y-2">
              <div className="flex items-center justify-between">
                <div className="h-1.5 w-12 rounded bg-slate-400/50" />
                <div className="h-1.5 w-3 rounded bg-amber-400/70" />
              </div>
              <div className="rounded bg-[#0F131C] p-1.5 space-y-1 border border-white/6">
                <div className="h-1.5 w-full rounded bg-slate-200/60" />
                <div className="h-1.5 w-2/3 rounded bg-slate-500/50" />
              </div>
              <div className="rounded bg-[#0F131C] p-1.5 space-y-1 border border-white/6">
                <div className="h-1.5 w-4/5 rounded bg-slate-200/60" />
                <div className="h-1.5 w-1/2 rounded bg-amber-500/50" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'gateway') {
    return (
      <div className="h-full w-full bg-[#0E131D] p-3 flex flex-col justify-between select-none">
        <div className="flex items-center justify-between border-b border-white/8 pb-2">
          <div className="h-2 w-24 rounded bg-emerald-400/70" />
          <div className="h-2 w-12 rounded bg-white/10" />
        </div>
        <div className="space-y-1.5">
          {[88, 94, 72, 97].map((width, i) => (
            <div key={i} className="flex items-center gap-2 rounded bg-[#151B28] px-2 py-1.5">
              <span className="h-2 w-2 rounded-sm bg-amber-400" />
              <div className="h-1.5 rounded bg-slate-400/50" style={{ width: `${width / 2}%` }} />
              <div className="ml-auto h-1.5 w-8 rounded bg-emerald-400/60" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'wallet') {
    return (
      <div className="h-full w-full bg-[#0F1420] p-3 flex flex-col gap-2 select-none">
        <div className="rounded-lg bg-gradient-to-r from-amber-500/20 to-orange-600/10 border border-amber-500/25 p-2.5 flex justify-between items-center">
          <div className="space-y-1">
            <div className="h-1.5 w-14 rounded bg-amber-300/60" />
            <div className="h-3 w-24 rounded bg-white/80" />
          </div>
          <div className="h-5 w-12 rounded bg-amber-500/80" />
        </div>
        <div className="space-y-1.5 flex-1">
          {[1, 2, 3].map((row) => (
            <div key={row} className="flex items-center justify-between rounded bg-[#161C29] px-2.5 py-2">
              <div className="h-1.5 w-20 rounded bg-slate-300/60" />
              <div className="h-1.5 w-12 rounded bg-emerald-400/70" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-[#0D111A] p-3 grid grid-cols-12 gap-2 select-none">
      <div className="col-span-4 rounded bg-[#151A26] p-2 space-y-2">
        <div className="h-2 w-full rounded bg-amber-400/70" />
        <div className="h-1.5 w-4/5 rounded bg-white/15" />
        <div className="h-1.5 w-3/4 rounded bg-white/15" />
        <div className="h-1.5 w-4/5 rounded bg-white/15" />
      </div>
      <div className="col-span-8 rounded bg-[#151A26] p-2.5 space-y-2">
        <div className="h-2.5 w-3/5 rounded bg-white/75" />
        <div className="h-1.5 w-full rounded bg-slate-500/50" />
        <div className="rounded bg-[#0B0D12] p-2 space-y-1 border border-white/6">
          <div className="h-1.5 w-2/3 rounded bg-sky-400/70" />
          <div className="h-1.5 w-1/2 rounded bg-amber-400/70" />
        </div>
      </div>
    </div>
  );
}

export function ProjectsSection({
  kicker,
  heading,
  projects,
  onSelectProject,
}: ProjectsSectionProps) {
  const [showAll, setShowAll] = useState(false);

  const featuredList = projects.filter((p) => p.featured);
  const initialProjects = featuredList.length > 0 ? featuredList : projects.slice(0, 3);
  const visibleProjects = showAll ? projects : initialProjects;

  return (
    <section id="projects" className="border-b border-white/6 bg-[#0E1118] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
              {kicker}
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {heading}
            </h2>
          </div>

          {projects.length > initialProjects.length && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-[#141822] px-5 py-2 text-xs font-semibold tracking-wide text-slate-200 transition-colors duration-150 hover:border-amber-500/50 hover:text-amber-300 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <span>{showAll ? 'Show Featured Only' : 'View All Projects'}</span>
              <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
            </button>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/8 bg-[#141822] transition-colors duration-200 hover:border-amber-500/35"
            >
              <button
                type="button"
                onClick={() => onSelectProject(project)}
                aria-label={`Inspect ${project.title} case study`}
                className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/8 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500"
              >
                <ProjectThumbnail
                  variant={project.previewVariant}
                  imageUrl={project.thumbnailImageUrl}
                  title={project.title}
                />
              </button>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold text-white">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="text-left transition-colors hover:text-amber-400 focus-visible:outline-none focus-visible:underline"
                      >
                        {project.title}
                      </button>
                    </h3>
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      aria-label={`Open ${project.title} details`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition-colors hover:border-amber-500/40 hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/6 text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                  {project.stack.map((tech, idx) => (
                    <span key={`${tech}-${idx}`} className="inline-flex items-center gap-2">
                      {idx > 0 && <span aria-hidden="true" className="text-slate-600">·</span>}
                      <span>{tech}</span>
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
