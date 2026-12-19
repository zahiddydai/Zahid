import { ArrowRight, Check, Clock, Copy, Mail, MapPin, Phone } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import type { ContactConfig } from '../types/cms';
import { submitInquiryToFirestore } from '../lib/firestoreSync';

interface ContactSectionProps {
  contact: ContactConfig;
  preselectedProjectType?: string;
}

export function ContactSection({ contact, preselectedProjectType }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  useEffect(() => {
    if (preselectedProjectType) {
      setProjectType(preselectedProjectType);
    }
  }, [preselectedProjectType]);

  const handleCopy = (field: 'email' | 'phone', value: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please enter your name, email address, and project summary.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please provide a valid email address.');
      return;
    }

    setError('');
    setSubmitting(true);
    const inquiryId = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const payload = {
      id: inquiryId,
      name: name.trim(),
      email: email.trim(),
      projectType,
      budgetRange,
      message: message.trim(),
    };

    try {
      const [firebaseResult, apiResult] = await Promise.allSettled([
        submitInquiryToFirestore(payload),
        fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }),
      ]);

      const firebaseOk = firebaseResult.status === 'fulfilled' && firebaseResult.value.ok;
      const apiOk = apiResult.status === 'fulfilled' && apiResult.value.ok;

      if (!firebaseOk && !apiOk) {
        const fbErr =
          firebaseResult.status === 'fulfilled' ? firebaseResult.value.error : undefined;
        throw new Error(fbErr || 'Could not submit inquiry right now.');
      }

      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="border-b border-white/6 bg-[#0B0D12] py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-4 space-y-4">
          <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
            {contact.kicker}
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white text-balance">
            {contact.headline}
          </h2>
          <p className="text-sm leading-relaxed text-slate-400">
            {contact.description}
          </p>
        </div>

        <div className="lg:col-span-5">
          {submitted ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-[#131822] p-6 space-y-4">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                <Check className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-white">
                Inquiry Received
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Thanks, {name}. Your message regarding {projectType || 'your project'} has been saved to the inbox. I typically reply within {contact.responseTime.toLowerCase()}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/14 px-5 py-2 text-xs font-semibold text-slate-200 hover:border-amber-500/50 hover:text-amber-300"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="sr-only">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full rounded-xl border border-white/10 bg-[#141822] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="sr-only">
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your Email"
                    className="w-full rounded-xl border border-white/10 bg-[#141822] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-type" className="sr-only">
                    Project Type
                  </label>
                  <select
                    id="contact-type"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#141822] px-4 py-3 text-sm text-slate-200 focus:border-amber-500 focus:outline-none"
                  >
                    <option value="">Project Type</option>
                    {contact.projectTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="contact-budget" className="sr-only">
                    Budget Range
                  </label>
                  <select
                    id="contact-budget"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#141822] px-4 py-3 text-sm text-slate-200 focus:border-amber-500 focus:outline-none"
                  >
                    <option value="">Budget Range</option>
                    {contact.budgetRanges.map((range) => (
                      <option key={range} value={range}>
                        {range}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="sr-only">
                  Tell me about your project
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your project..."
                  className="w-full rounded-xl border border-white/10 bg-[#141822] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none resize-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-rose-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-3 text-xs font-bold tracking-wide text-[#0B0D12] transition-transform duration-150 hover:-translate-y-0.5 hover:from-amber-400 hover:to-orange-500 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-3 rounded-2xl border border-white/8 bg-[#141822] p-5 space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-3 min-w-0">
              <div className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-400">
                <Mail className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-slate-400">Email</div>
                <div className="text-xs font-medium text-slate-100 truncate">
                  {contact.email}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('email', contact.email)}
              aria-label="Copy email address"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-white/5 hover:text-amber-400"
            >
              {copiedField === 'email' ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-3 min-w-0">
              <div className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-400">
                <Phone className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-slate-400">Phone</div>
                <div className="font-mono-num text-xs font-medium text-slate-100">
                  {contact.phone}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('phone', contact.phone)}
              aria-label="Copy phone number"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-white/5 hover:text-amber-400"
            >
              {copiedField === 'phone' ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-400">
              <MapPin className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs text-slate-400">Location</div>
              <div className="text-xs font-medium text-slate-100">
                {contact.location}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-400">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs text-slate-400">Response Time</div>
              <div className="text-xs font-medium text-slate-100">
                {contact.responseTime}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
