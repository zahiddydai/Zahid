import { Calendar, Download, Mail, MapPin, User } from 'lucide-react';
import type { AboutConfig } from '../types/cms';

interface AboutSectionProps {
  about: AboutConfig;
  onOpenResume: () => void;
}

export function AboutSection({ about, onOpenResume }: AboutSectionProps) {
  return (
    <section id="about" className="border-b border-white/6 bg-[#0B0D12] py-20">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center gap-3 text-xs font-semibold tracking-widest text-amber-400 uppercase">
            <span>{about.kicker}</span>
            <span className="h-px w-8 bg-amber-500/50" aria-hidden="true" />
          </div>

          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl text-balance">
            {about.headline}
          </h2>

          <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
            {about.bio}
          </p>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pt-2">
            {about.metrics.map((metric) => (
              <div
                key={metric.id}
                className="rounded-xl border border-white/8 bg-[#131720] px-4 py-4 text-center"
              >
                <div className="font-mono-num text-2xl font-bold text-amber-400">
                  {metric.value}
                </div>
                <div className="mt-1 text-xs text-slate-400">{metric.label}</div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#131720] px-6 py-2.5 text-xs font-semibold tracking-wide text-slate-100 transition-colors duration-150 hover:border-amber-500/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <span>Download Resume</span>
              <Download className="h-3.5 w-3.5 text-amber-400" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="grid gap-6 sm:grid-cols-12 items-center">
            <div className="sm:col-span-7 rounded-2xl border border-white/8 bg-[#131720] p-5 space-y-3.5">
              <div className="flex items-center gap-3 text-sm">
                <User className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="w-20 shrink-0 text-xs text-slate-400">Name:</span>
                <span className="font-medium text-slate-100 truncate">{about.name}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="w-20 shrink-0 text-xs text-slate-400">Email:</span>
                <span className="font-medium text-slate-100 truncate">{about.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="w-20 shrink-0 text-xs text-slate-400">Location:</span>
                <span className="font-medium text-slate-100 truncate">{about.location}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="w-20 shrink-0 text-xs text-slate-400">Availability:</span>
                <span className="font-medium text-slate-100 truncate">{about.availability}</span>
              </div>
            </div>

            <div className="sm:col-span-5 flex items-center justify-center rounded-2xl border border-white/6 bg-[#10141C] p-4">
              <svg
                viewBox="0 0 220 120"
                className="h-28 w-full"
                role="img"
                aria-label={`World map highlighting ${about.location}`}
              >
                {[
                  [30, 32], [38, 30], [46, 30], [54, 34], [62, 36],
                  [32, 40], [40, 40], [48, 40], [56, 42],
                  [36, 48], [44, 48], [52, 50],
                  [44, 56],
                  [62, 68], [70, 68], [66, 76], [74, 76], [70, 84], [68, 92],
                  [104, 28], [112, 26], [120, 28], [108, 36], [116, 36],
                  [106, 52], [114, 52], [122, 54], [110, 62], [118, 62], [114, 72], [116, 80],
                  [132, 30], [140, 28], [148, 28], [156, 30], [164, 34],
                  [136, 38], [144, 38], [152, 40], [160, 40], [168, 42],
                  [148, 48], [156, 48], [164, 50],
                  [170, 74], [178, 74], [174, 82], [182, 82],
                ].map(([cx, cy], idx) => (
                  <circle key={idx} cx={cx} cy={cy} r="2" fill="#334155" />
                ))}
                <circle cx="34" cy="42" r="7" fill="#F59E0B" opacity="0.22" />
                <circle cx="34" cy="42" r="3.2" fill="#F59E0B" />
              </svg>
            </div>
          </div>

          <div className="pt-2">
            <svg
              viewBox="0 0 210 52"
              className="h-11 w-44"
              aria-label={`${about.name} signature`}
            >
              <path
                d="M12 18 L34 16 L14 38 L36 36 M42 30 C46 25, 52 26, 50 32 C48 37, 42 35, 45 30 M56 16 L54 36 M55 28 C60 24, 66 26, 65 36 M72 26 L72 36 M72 20 L72 21 M84 26 C78 26, 76 34, 82 36 C86 36, 88 28, 86 22 L86 36 M102 18 L100 38 M116 18 L114 38 M101 28 L115 27 M122 30 C126 25, 132 26, 130 32 C128 37, 122 35, 125 30 M138 26 C134 28, 142 31, 138 36 C135 37, 133 35, 134 34 M146 30 C150 25, 156 26, 154 32 C152 37, 146 35, 149 30 M162 27 L161 36 C164 26, 170 26, 172 36"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
