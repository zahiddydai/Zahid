import { ArrowRight, Check, Code2, Github, Globe, Layers, Linkedin, Mail, Terminal } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { HeroBadge, HeroConfig } from '../types/cms';

interface HeroSectionProps {
  hero: HeroConfig;
  onHireClick: () => void;
  onWorkClick: () => void;
}

function renderBadgeIcon(tone: HeroBadge['tone'], label: string) {
  if (tone === 'sky') return <Code2 className="h-4 w-4 text-sky-400" />;
  if (tone === 'emerald') return <Terminal className="h-4 w-4 text-emerald-400" />;
  if (tone === 'blue') {
    return (
      <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-blue-600 text-[9px] font-bold text-white">
        {label.slice(0, 2).toUpperCase()}
      </span>
    );
  }
  return <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-500" />;
}

export function HeroSection({ hero, onHireClick, onWorkClick }: HeroSectionProps) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const roles = hero.roles.length > 0 ? hero.roles : ['Full-Stack Developer'];

  useEffect(() => {
    setRoleIndex(0);
  }, [roles.length]);

  useEffect(() => {
    if (roles.length <= 1) return;
    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 3200);
    return () => window.clearInterval(interval);
  }, [roles.length]);

  const handleCopyEmail = () => {
    if (navigator.clipboard && hero.email) {
      navigator.clipboard.writeText(hero.email).catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const badgePositions = [
    'right-0 top-10',
    'left-2 top-28',
    'bottom-14 left-0',
    'bottom-10 right-2',
  ];

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-white/6 bg-gradient-to-b from-[#0E121B] via-[#0B0D12] to-[#0B0D12] py-16 md:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[8%] top-12 h-[420px] w-[420px] rounded-full bg-amber-500/8 blur-3xl"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center gap-3 text-xs font-medium tracking-widest text-amber-400/90 uppercase">
            <span className="h-px w-6 bg-amber-500/60" aria-hidden="true" />
            <span>{hero.greeting}</span>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] leading-[1.08] text-balance">
              {hero.firstName} <span className="text-amber-500">{hero.lastName}</span>
            </h1>

            <p className="font-display text-xl font-medium text-slate-200 sm:text-2xl flex items-center gap-2">
              <span>{roles[roleIndex % roles.length]}</span>
              <span
                aria-hidden="true"
                className="inline-block h-6 w-0.5 bg-amber-500 animate-pulse"
              />
            </p>
          </div>

          <p className="max-w-xl text-base leading-relaxed text-slate-400">
            {hero.bio}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={onHireClick}
              className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-3 text-sm font-semibold text-[#0B0D12] shadow-lg shadow-amber-500/15 transition-transform duration-150 hover:-translate-y-0.5 hover:from-amber-400 hover:to-orange-500 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <span>{hero.primaryCtaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onWorkClick}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/14 bg-[#141821] px-6 py-3 text-sm font-medium text-slate-100 transition-colors duration-150 hover:border-amber-500/50 hover:text-amber-300 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <Layers className="h-4 w-4 text-amber-400" />
              <span>{hero.secondaryCtaLabel}</span>
            </button>
          </div>

          {hero.availabilityText && (
            <div className="pt-1 text-xs font-medium tracking-wide text-slate-400">
              {hero.availabilityText}
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            {hero.githubUrl && (
              <a
                href={hero.githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#141821] text-slate-300 transition-colors duration-150 hover:border-amber-500/40 hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <Github className="h-4 w-4" />
              </a>
            )}
            {hero.linkedinUrl && (
              <a
                href={hero.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#141821] text-slate-300 transition-colors duration-150 hover:border-amber-500/40 hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            )}
            {hero.websiteUrl && (
              <a
                href={hero.websiteUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Website profile"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#141821] text-slate-300 transition-colors duration-150 hover:border-amber-500/40 hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <Globe className="h-4 w-4" />
              </a>
            )}
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              title={`Copy ${hero.email}`}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-[#141821] px-3 text-slate-300 transition-colors duration-150 hover:border-amber-500/40 hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              {copiedEmail ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span className="text-xs text-emerald-300">Copied</span>
                </>
              ) : (
                <Mail className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="relative flex items-center justify-center lg:col-span-6">
          <div className="relative flex h-[360px] w-full max-w-[440px] items-center justify-center sm:h-[420px]">
            <svg
              viewBox="0 0 420 420"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="ringAmber" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.95" />
                  <stop offset="50%" stopColor="#EA580C" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.85" />
                </linearGradient>
                <radialGradient id="studioCore" cx="50%" cy="45%" r="50%">
                  <stop offset="0%" stopColor="#1E2432" />
                  <stop offset="70%" stopColor="#11151E" />
                  <stop offset="100%" stopColor="#0B0D12" />
                </radialGradient>
              </defs>

              <circle
                cx="210"
                cy="210"
                r="176"
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              <circle
                cx="210"
                cy="210"
                r="145"
                fill="url(#studioCore)"
                stroke="url(#ringAmber)"
                strokeWidth="2.5"
              />
              <circle
                cx="210"
                cy="210"
                r="130"
                fill="none"
                stroke="rgba(245,158,11,0.18)"
                strokeWidth="1"
              />
            </svg>

            {hero.portraitImageUrl ? (
              <img
                src={hero.portraitImageUrl}
                alt={`${hero.firstName} ${hero.lastName}`}
                referrerPolicy="no-referrer"
                className="relative z-10 h-[252px] w-[252px] rounded-full object-cover border-2 border-amber-500/40 sm:h-[268px] sm:w-[268px]"
              />
            ) : (
              <svg
                viewBox="0 0 320 340"
                className="relative z-10 h-[300px] w-[280px] sm:h-[340px] sm:w-[310px]"
                role="img"
                aria-label={`Stylized studio portrait of ${hero.firstName} ${hero.lastName}`}
              >
                <defs>
                  <linearGradient id="hoodieGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#232A38" />
                    <stop offset="100%" stopColor="#121620" />
                  </linearGradient>
                  <linearGradient id="skinTone" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E6B997" />
                    <stop offset="100%" stopColor="#C99471" />
                  </linearGradient>
                  <linearGradient id="hairGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#2B211B" />
                    <stop offset="100%" stopColor="#15110E" />
                  </linearGradient>
                  <clipPath id="circleClip">
                    <circle cx="160" cy="175" r="126" />
                  </clipPath>
                </defs>

                <g clipPath="url(#circleClip)">
                  <circle cx="160" cy="175" r="126" fill="#121620" />
                  <ellipse cx="160" cy="145" rx="95" ry="95" fill="#F59E0B" opacity="0.11" />
                  <path
                    d="M52 330 C54 252, 94 224, 160 224 C226 224, 266 252, 268 330 Z"
                    fill="url(#hoodieGrad)"
                    stroke="#323B4E"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M114 226 C125 256, 195 256, 206 226 C192 212, 128 212, 114 226 Z"
                    fill="#171C26"
                    stroke="#2C3446"
                    strokeWidth="1.5"
                  />
                  <line x1="142" y1="248" x2="140" y2="286" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="178" y1="248" x2="180" y2="286" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
                  <path
                    d="M78 292 C98 268, 134 265, 168 274 C202 282, 232 282, 242 296 L236 328 L82 328 Z"
                    fill="#1A202C"
                    stroke="#2F384A"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M95 280 C128 276, 180 286, 224 274"
                    fill="none"
                    stroke="#3B465C"
                    strokeWidth="1.5"
                  />
                  <rect x="142" y="186" width="36" height="44" rx="14" fill="#BA8665" />
                  <path
                    d="M116 124 C116 86, 204 86, 204 124 L202 162 C200 189, 182 204, 160 204 C138 204, 120 189, 118 162 Z"
                    fill="url(#skinTone)"
                  />
                  <ellipse cx="114" cy="148" rx="7" ry="12" fill="#C99471" />
                  <ellipse cx="206" cy="148" rx="7" ry="12" fill="#C99471" />
                  <path
                    d="M112 132 C108 92, 132 66, 164 66 C198 66, 214 92, 208 132 C202 106, 188 98, 164 98 C142 98, 122 108, 112 132 Z"
                    fill="url(#hairGrad)"
                  />
                  <path
                    d="M132 82 C152 68, 184 70, 198 88"
                    fill="none"
                    stroke="#4B3B31"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M118 156 C120 188, 138 205, 160 205 C182 205, 200 188, 202 156 C196 174, 182 184, 160 184 C138 184, 124 174, 118 156 Z"
                    fill="#261D18"
                    opacity="0.72"
                  />
                  <path d="M128 131 Q139 126 150 130" fill="none" stroke="#241B16" strokeWidth="3" strokeLinecap="round" />
                  <path d="M170 130 Q181 126 192 131" fill="none" stroke="#241B16" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="140" cy="142" r="3.2" fill="#1E1815" />
                  <circle cx="180" cy="142" r="3.2" fill="#1E1815" />
                  <rect x="123" y="132" width="32" height="21" rx="6" fill="rgba(255,255,255,0.04)" stroke="#0F172A" strokeWidth="2.8" />
                  <rect x="165" y="132" width="32" height="21" rx="6" fill="rgba(255,255,255,0.04)" stroke="#0F172A" strokeWidth="2.8" />
                  <line x1="155" y1="141" x2="165" y2="141" stroke="#0F172A" strokeWidth="2.6" />
                  <path d="M160 144 L158 162 L164 164" fill="none" stroke="#9F6D4E" strokeWidth="2" strokeLinecap="round" />
                  <path d="M148 175 Q160 181 172 175" fill="none" stroke="#915E43" strokeWidth="2.2" strokeLinecap="round" />
                </g>
              </svg>
            )}

            {hero.floatingBadges.slice(0, 4).map((badge, idx) => (
              <div
                key={badge.id}
                className={`absolute ${badgePositions[idx]} z-20 flex items-center gap-2 rounded-xl border border-white/12 bg-[#141822]/95 px-3.5 py-2 shadow-lg backdrop-blur-sm`}
              >
                {renderBadgeIcon(badge.tone, badge.label)}
                <span className="text-xs font-semibold text-slate-100 whitespace-nowrap">
                  {badge.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
