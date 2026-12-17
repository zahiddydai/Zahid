import { Github, Globe, Linkedin, Mail } from 'lucide-react';
import type { BrandConfig, HeroConfig, ServiceItem } from '../types/cms';

interface FooterProps {
  brand: BrandConfig;
  hero: HeroConfig;
  services: ServiceItem[];
  onOpenAdmin: () => void;
}

export function Footer({ brand, hero, services, onOpenAdmin }: FooterProps) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#090B10] py-12 text-slate-400">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-10 pb-10 border-b border-white/8 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-3">
            <div className="font-display flex items-center gap-2.5 text-base font-bold text-white">
              {brand.logoImageUrl ? (
                <img
                  src={brand.logoImageUrl}
                  alt={`${brand.name} logo`}
                  referrerPolicy="no-referrer"
                  className="h-6 w-6 rounded object-cover border border-white/10"
                />
              ) : (
                <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-gradient-to-br from-amber-400 to-orange-600 text-[11px] font-extrabold text-[#0B0D12]">
                  {brand.logoLetter || 'D'}
                </span>
              )}
              <span>{brand.name}</span>
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-slate-400">
              {brand.footerSummary}
            </p>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-slate-200 uppercase">
              Quick Links
            </h3>
            <ul className="grid grid-cols-2 gap-y-2 text-xs">
              {[
                { id: 'about', label: 'About' },
                { id: 'skills', label: 'Skills' },
                { id: 'services', label: 'Services' },
                { id: 'posts', label: 'Posts' },
                { id: 'projects', label: 'Projects' },
                { id: 'testimonials', label: 'Testimonials' },
                { id: 'contact', label: 'Contact' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => scrollTo(link.id)}
                    className="transition-colors hover:text-amber-400"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="transition-colors text-amber-400/90 hover:text-amber-300"
                >
                  Admin Panel
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-slate-200 uppercase">
              Services
            </h3>
            <ul className="space-y-2 text-xs">
              {services.slice(0, 4).map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() => scrollTo('services')}
                    className="hover:text-amber-400 text-left"
                  >
                    {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-slate-200 uppercase">
              Follow Me
            </h3>
            <div className="flex items-center gap-2.5">
              {hero.githubUrl && (
                <a
                  href={hero.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#121620] text-slate-300 hover:border-amber-500/40 hover:text-amber-400"
                >
                  <Github className="h-4 w-4" />
                </a>
              )}
              {hero.linkedinUrl && (
                <a
                  href={hero.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#121620] text-slate-300 hover:border-amber-500/40 hover:text-amber-400"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
              {hero.websiteUrl && (
                <a
                  href={hero.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Website"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#121620] text-slate-300 hover:border-amber-500/40 hover:text-amber-400"
                >
                  <Globe className="h-4 w-4" />
                </a>
              )}
              <button
                type="button"
                onClick={() => scrollTo('contact')}
                aria-label="Contact form"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#121620] text-slate-300 hover:border-amber-500/40 hover:text-amber-400"
              >
                <Mail className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 text-xs text-slate-500">
          <p>{brand.copyrightText}</p>
          <p>{brand.footerLocation}</p>
        </div>
      </div>
    </footer>
  );
}
