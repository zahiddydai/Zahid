import { useState } from 'react';
import type { SkillBar, TechTile } from '../types/cms';

type TechFilter = 'All' | TechTile['category'];

const TECH_FILTERS: TechFilter[] = ['All', 'Frontend', 'Backend', 'Database', 'DevOps'];

interface SkillsSectionProps {
  kicker: string;
  heading: string;
  bars: SkillBar[];
  techStack: TechTile[];
}

export function SkillsSection({ kicker, heading, bars, techStack }: SkillsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<TechFilter>('All');
  const [selectedTech, setSelectedTech] = useState<TechTile | null>(null);

  const visibleTech =
    activeFilter === 'All'
      ? techStack
      : techStack.filter((item) => item.category === activeFilter);

  return (
    <section id="skills" className="border-b border-white/6 bg-[#0B0D12] py-20">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
              {kicker}
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white">
              {heading}
            </h2>
          </div>

          <div className="space-y-5 pt-2">
            {bars.map((skill) => (
              <div key={skill.id} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-200">{skill.name}</span>
                  <span className="font-mono-num text-xs font-semibold text-amber-400">
                    {skill.percentage}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500"
                    style={{ width: `${skill.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/8 bg-[#121620] p-1"
              role="tablist"
              aria-label="Filter technologies by discipline"
            >
              {TECH_FILTERS.map((filter) => {
                const isActive = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveFilter(filter);
                      setSelectedTech(null);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                      isActive
                        ? 'bg-amber-500 text-[#0B0D12] font-semibold'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>

            {selectedTech && (
              <div className="text-xs text-slate-300">
                <span className="font-semibold text-amber-400">{selectedTech.name}</span>
                <span className="mx-1.5 text-slate-500" aria-hidden="true">/</span>
                <span>{selectedTech.category}</span>
                <span className="mx-1.5 text-slate-500" aria-hidden="true">/</span>
                <span className="font-mono-num">{selectedTech.experience} production use</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {visibleTech.map((tech) => {
              const isSelected = selectedTech?.id === tech.id;
              return (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => setSelectedTech(isSelected ? null : tech)}
                  className={`flex flex-col items-center justify-center gap-2.5 rounded-xl border p-4 text-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    isSelected
                      ? 'border-amber-500/60 bg-[#19202E]'
                      : 'border-white/8 bg-[#131720] hover:border-white/20 hover:bg-[#171C27]'
                  }`}
                >
                  <span
                    className="font-mono-num inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#0D1017] text-xs font-bold"
                    style={{ color: tech.accentColor }}
                  >
                    {tech.shortMark}
                  </span>
                  <span className="text-xs font-medium text-slate-200 truncate w-full">
                    {tech.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
