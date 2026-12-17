import { ArrowRight, Code2, Database, Monitor, Server } from 'lucide-react';
import type { ServiceItem } from '../types/cms';

interface ServicesSectionProps {
  kicker: string;
  heading: string;
  services: ServiceItem[];
  onSelectService: (service: ServiceItem) => void;
}

function ServiceIcon({ iconKey }: { iconKey: ServiceItem['iconKey'] }) {
  switch (iconKey) {
    case 'web':
      return <Code2 className="h-6 w-6 text-amber-400" />;
    case 'frontend':
      return <Monitor className="h-6 w-6 text-amber-400" />;
    case 'backend':
      return <Server className="h-6 w-6 text-amber-400" />;
    case 'database':
      return <Database className="h-6 w-6 text-amber-400" />;
  }
}

export function ServicesSection({
  kicker,
  heading,
  services,
  onSelectService,
}: ServicesSectionProps) {
  return (
    <section id="services" className="border-b border-white/6 bg-[#0E1118] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center space-y-2 mb-12">
          <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
            {kicker}
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {heading}
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <div
              key={service.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/8 bg-[#141822] p-6 transition-colors duration-200 hover:border-amber-500/35"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-500/8 blur-2xl transition-opacity duration-200 group-hover:bg-amber-500/14"
              />

              <div>
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/10">
                  <ServiceIcon iconKey={service.iconKey} />
                </div>

                <h3 className="font-display text-lg font-semibold text-white">
                  {service.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {service.shortDescription}
                </p>
              </div>

              <div className="mt-6 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectService(service)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-amber-400 transition-colors duration-150 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-sm"
                >
                  <span>Learn More</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
