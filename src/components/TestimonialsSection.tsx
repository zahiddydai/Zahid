import { Star } from 'lucide-react';
import { useState } from 'react';
import type { TestimonialItem } from '../types/cms';

interface TestimonialsSectionProps {
  kicker: string;
  heading: string;
  testimonials: TestimonialItem[];
}

export function TestimonialsSection({
  kicker,
  heading,
  testimonials,
}: TestimonialsSectionProps) {
  const [page, setPage] = useState(0);
  const pageSize = 3;
  const totalPages = Math.max(1, Math.ceil(testimonials.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const visibleItems = testimonials.slice(safePage * pageSize, safePage * pageSize + pageSize);

  return (
    <section id="testimonials" className="border-b border-white/6 bg-[#0E1118] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center space-y-2 mb-12">
          <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
            {kicker}
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {heading}
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {visibleItems.map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#141822] p-6"
            >
              <p className="text-sm leading-relaxed text-slate-300">
                &ldquo;{item.quote}&rdquo;
              </p>

              <footer className="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-white/6">
                <div className="flex items-center gap-3 min-w-0">
                  {item.avatarImageUrl ? (
                    <img
                      src={item.avatarImageUrl}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 shrink-0 rounded-full object-cover border border-white/12"
                    />
                  ) : (
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/12 bg-gradient-to-br ${item.avatarHue} text-xs font-bold text-white`}
                      aria-hidden="true"
                    >
                      {item.initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {item.name}
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      {item.role}, {item.company}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 shrink-0" aria-label={`${item.rating} out of 5 stars`}>
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
              </footer>
            </blockquote>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2" role="tablist" aria-label="Testimonial pages">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const isActive = idx === safePage;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show testimonial page ${idx + 1}`}
                  onClick={() => setPage(idx)}
                  className={`h-2 rounded-full transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    isActive ? 'w-6 bg-amber-500' : 'w-2 bg-slate-600 hover:bg-slate-400'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
