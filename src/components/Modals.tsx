import { ArrowRight, CheckCircle2, Download, ExternalLink, Github, X } from 'lucide-react';
import { useEffect } from 'react';
import type { AboutConfig, PostItem, ProjectItem, ServiceItem } from '../types/cms';

interface ServiceModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  onRequestService: (serviceTitle: string) => void;
}

export function ServiceModal({ service, onClose, onRequestService }: ServiceModalProps) {
  useEffect(() => {
    if (!service) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [service, onClose]);

  if (!service) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-white/12 bg-[#131722] p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
              Service Overview
            </p>
            <h3 id="service-modal-title" className="font-display mt-1 text-2xl font-bold text-white">
              {service.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-slate-300">{service.shortDescription}</p>

        <div className="space-y-2.5">
          <div className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Key Deliverables
          </div>
          <ul className="space-y-2">
            {service.deliverables.map((item, idx) => (
              <li key={`${item}-${idx}`} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4 text-xs text-slate-400">
          <div>
            Typical timeline: <span className="font-semibold text-slate-200">{service.timeline}</span>
          </div>
          <div>
            {service.stack.join(' · ')}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/12 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onRequestService(service.title);
              onClose();
            }}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-2 text-xs font-bold text-[#0B0D12]"
          >
            <span>Request This Service</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-white/12 bg-[#131722] p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-amber-400">
              {project.category} · {project.client} · {project.year}
            </div>
            <h3 id="project-modal-title" className="font-display mt-1 text-2xl font-bold text-white">
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-slate-300">{project.summary}</p>

        <div className="space-y-3 rounded-xl border border-white/8 bg-[#0E1118] p-4 text-sm">
          <div>
            <div className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Challenge</div>
            <p className="mt-1 text-slate-300">{project.challenge}</p>
          </div>
          <div>
            <div className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Solution</div>
            <p className="mt-1 text-slate-300">{project.solution}</p>
          </div>
          <div>
            <div className="text-xs font-semibold tracking-wider text-amber-400 uppercase">Outcome</div>
            <p className="mt-1 font-medium text-white">{project.outcome}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/8">
          <div className="text-xs text-slate-400">{project.stack.join(' · ')}</div>
          <div className="flex items-center gap-2.5">
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/14 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-amber-500/40 hover:text-amber-300"
              >
                <Github className="h-3.5 w-3.5" />
                <span>Source</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2 text-xs font-bold text-[#0B0D12]"
              >
                <span>Live Demo</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface PostModalProps {
  post: PostItem | null;
  onClose: () => void;
}

export function PostModal({ post, onClose }: PostModalProps) {
  useEffect(() => {
    if (!post) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [post, onClose]);

  if (!post) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-white/12 bg-[#131722] p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/8 pb-4">
          <div>
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <span className="font-semibold text-amber-400">{post.category}</span>
              <span aria-hidden="true">·</span>
              <span>{post.publishedAt}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTime}</span>
            </div>
            <h3 id="post-modal-title" className="font-display mt-1.5 text-2xl font-bold text-white">
              {post.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1 text-sm leading-relaxed text-slate-300">
          {post.coverImageUrl && (
            <img
              src={post.coverImageUrl}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-60 rounded-xl object-cover border border-white/8"
            />
          )}
          <p className="font-medium text-slate-200">{post.excerpt}</p>
          {post.content.split('\n\n').map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <div className="flex justify-end border-t border-white/8 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/12 px-5 py-2 text-xs font-semibold text-slate-200 hover:text-white"
          >
            Close Article
          </button>
        </div>
      </div>
    </div>
  );
}

interface ResumeModalProps {
  open: boolean;
  about: AboutConfig;
  phone: string;
  onClose: () => void;
}

export function ResumeModal({ open, about, phone, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleDownloadText = () => {
    const resumeText = [
      about.name.toUpperCase(),
      `Full-Stack Developer | ${about.location}`,
      `Email: ${about.email} | Phone: ${phone}`,
      '',
      'SUMMARY',
      about.resumeSummary,
      '',
      'EXPERIENCE',
      ...about.experiences.flatMap((e) => [`${e.role}, ${e.company} (${e.period})`, `- ${e.description}`, '']),
      'EDUCATION',
      ...about.education.map((ed) => `${ed.degree}, ${ed.institution} (${ed.period})`),
    ].join('\n');

    const blob = new Blob([resumeText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${about.name.replace(/\s+/g, '_')}_Resume.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-white/12 bg-[#131722] p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/8 pb-4">
          <div>
            <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
              Curriculum Vitae
            </p>
            <h3 id="resume-modal-title" className="font-display mt-1 text-2xl font-bold text-white">
              {about.name}
            </h3>
            <p className="text-xs text-slate-400">
              Full-Stack Developer · {about.location} · {about.email}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resume preview"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-slate-300 max-h-[55vh] overflow-y-auto pr-1">
          <div>
            <h4 className="text-xs font-semibold tracking-wider text-amber-400 uppercase">
              Experience
            </h4>
            <div className="mt-2 space-y-3">
              {about.experiences.map((exp) => (
                <div key={exp.id} className="rounded-xl border border-white/8 bg-[#0E1118] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white">{exp.role}</span>
                    <span className="font-mono-num text-xs text-slate-400">{exp.period}</span>
                  </div>
                  <div className="text-xs text-slate-400">{exp.company}</div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wider text-amber-400 uppercase">
              Education
            </h4>
            <div className="mt-2 space-y-2">
              {about.education.map((edu) => (
                <div
                  key={edu.id}
                  className="rounded-xl border border-white/8 bg-[#0E1118] p-3.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-semibold text-white">{edu.degree}</div>
                    <div className="text-xs text-slate-400">{edu.institution}</div>
                  </div>
                  <span className="font-mono-num text-xs text-slate-400">{edu.period}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-white/8 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/12 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleDownloadText}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-2 text-xs font-bold text-[#0B0D12]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download File</span>
          </button>
        </div>
      </div>
    </div>
  );
}
