import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import { DEFAULT_SITE_CONTENT } from './src/types/cms.ts';
import type { InquiryItem, SiteContent } from './src/types/cms.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const CONTENT_FILE = path.resolve(DATA_DIR, 'site-content.json');
const INQUIRIES_FILE = path.resolve(DATA_DIR, 'inquiries.json');
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

if (!CONTENT_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid content file path');
}

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

interface StoredAdminAuth {
  username: string;
  salt: string;
  passwordHash: string;
  updatedAt: string;
}

interface TokenPayload {
  sub: string;
  exp: number;
}

interface AuthedRequest extends Request {
  adminUser?: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) {
      return fallback;
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath: string, value: unknown): void {
  ensureDataDir();
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Path traversal blocked');
  }
  const tmpFile = `${resolved}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(value, null, 2), 'utf8');
  fs.renameSync(tmpFile, resolved);
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(username: string): string {
  const payload: TokenPayload = {
    sub: username,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!safeEqualStrings(sig, expectedSig)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.sub || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (!envPass) {
    return null;
  }
  const envUser = process.env.ADMIN_USERNAME?.trim() || 'Zahid Hasan';
  return { username: envUser, password: envPass };
}

function getStoredAuth(): StoredAdminAuth | null {
  const stored = readJsonFile<StoredAdminAuth | null>(AUTH_FILE, null);
  if (!stored || !stored.username || !stored.salt || !stored.passwordHash) {
    return null;
  }
  return stored;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }
  req.adminUser = payload.sub;
  next();
}

function sanitizeImageUrl(url: unknown): string {
  if (typeof url !== 'string') {
    return '';
  }
  const trimmed = url.trim();
  if (!trimmed) {
    return '';
  }
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  if (/^https?:\/\/[^\s"'<>]+$/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

function sanitizeLinkUrl(url: unknown): string {
  if (typeof url !== 'string') {
    return 'https://github.com';
  }
  const trimmed = url.trim();
  if (!trimmed) {
    return '';
  }
  if (/^https?:\/\/[^\s"'<>]+$/i.test(trimmed)) {
    return trimmed;
  }
  return 'https://github.com';
}

function sanitizeSiteContent(raw: unknown): SiteContent | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const input = raw as Partial<SiteContent>;
  if (!input.brand || !input.hero || !input.about || !input.contact) {
    return null;
  }

  return {
    brand: {
      name: String(input.brand.name ?? DEFAULT_SITE_CONTENT.brand.name).slice(0, 60),
      logoLetter: String(input.brand.logoLetter ?? 'D').slice(0, 2),
      logoImageUrl: sanitizeImageUrl(input.brand.logoImageUrl),
      ctaLabel: String(input.brand.ctaLabel ?? "Let's Talk").slice(0, 30),
      footerSummary: String(input.brand.footerSummary ?? '').slice(0, 280),
      copyrightText: String(input.brand.copyrightText ?? '').slice(0, 120),
      footerLocation: String(input.brand.footerLocation ?? '').slice(0, 80),
    },
    hero: {
      greeting: String(input.hero.greeting ?? "Hello, I'm").slice(0, 40),
      firstName: String(input.hero.firstName ?? 'Zahid').slice(0, 40),
      lastName: String(input.hero.lastName ?? 'Hasan').slice(0, 40),
      roles: Array.isArray(input.hero.roles)
        ? input.hero.roles.map((r) => String(r).slice(0, 60)).filter(Boolean).slice(0, 8)
        : DEFAULT_SITE_CONTENT.hero.roles,
      bio: String(input.hero.bio ?? '').slice(0, 500),
      primaryCtaLabel: String(input.hero.primaryCtaLabel ?? 'Hire Me').slice(0, 30),
      secondaryCtaLabel: String(input.hero.secondaryCtaLabel ?? 'View My Work').slice(0, 30),
      availabilityText: String(input.hero.availabilityText ?? '').slice(0, 120),
      portraitImageUrl: sanitizeImageUrl(input.hero.portraitImageUrl),
      githubUrl: sanitizeLinkUrl(input.hero.githubUrl),
      linkedinUrl: sanitizeLinkUrl(input.hero.linkedinUrl),
      websiteUrl: sanitizeLinkUrl(input.hero.websiteUrl),
      email: String(input.hero.email ?? '').slice(0, 120),
      floatingBadges: Array.isArray(input.hero.floatingBadges)
        ? input.hero.floatingBadges.slice(0, 4).map((b, idx) => ({
            id: String(b?.id ?? `badge-${idx}`),
            label: String(b?.label ?? '').slice(0, 24),
            tone:
              b?.tone === 'sky' || b?.tone === 'emerald' || b?.tone === 'blue' || b?.tone === 'amber'
                ? b.tone
                : 'amber',
          }))
        : DEFAULT_SITE_CONTENT.hero.floatingBadges,
    },
    about: {
      kicker: String(input.about.kicker ?? 'About Me').slice(0, 40),
      headline: String(input.about.headline ?? '').slice(0, 140),
      bio: String(input.about.bio ?? '').slice(0, 800),
      metrics: Array.isArray(input.about.metrics)
        ? input.about.metrics.slice(0, 4).map((m, idx) => ({
            id: String(m?.id ?? `m-${idx}`),
            value: String(m?.value ?? '').slice(0, 16),
            label: String(m?.label ?? '').slice(0, 40),
          }))
        : DEFAULT_SITE_CONTENT.about.metrics,
      name: String(input.about.name ?? '').slice(0, 80),
      email: String(input.about.email ?? '').slice(0, 120),
      location: String(input.about.location ?? '').slice(0, 80),
      availability: String(input.about.availability ?? '').slice(0, 80),
      resumeSummary: String(input.about.resumeSummary ?? '').slice(0, 600),
      experiences: Array.isArray(input.about.experiences)
        ? input.about.experiences.slice(0, 12).map((exp, idx) => ({
            id: String(exp?.id ?? `exp-${idx}`),
            role: String(exp?.role ?? '').slice(0, 80),
            company: String(exp?.company ?? '').slice(0, 80),
            period: String(exp?.period ?? '').slice(0, 40),
            description: String(exp?.description ?? '').slice(0, 400),
          }))
        : DEFAULT_SITE_CONTENT.about.experiences,
      education: Array.isArray(input.about.education)
        ? input.about.education.slice(0, 8).map((edu, idx) => ({
            id: String(edu?.id ?? `edu-${idx}`),
            degree: String(edu?.degree ?? '').slice(0, 100),
            institution: String(edu?.institution ?? '').slice(0, 100),
            period: String(edu?.period ?? '').slice(0, 40),
          }))
        : DEFAULT_SITE_CONTENT.about.education,
    },
    servicesSection: {
      kicker: String(input.servicesSection?.kicker ?? 'What I Do').slice(0, 40),
      heading: String(input.servicesSection?.heading ?? 'My Services').slice(0, 80),
      items: Array.isArray(input.servicesSection?.items)
        ? input.servicesSection.items.slice(0, 12).map((s, idx) => ({
            id: String(s?.id ?? `srv-${idx}`),
            title: String(s?.title ?? '').slice(0, 60),
            shortDescription: String(s?.shortDescription ?? '').slice(0, 240),
            iconKey:
              s?.iconKey === 'web' ||
              s?.iconKey === 'frontend' ||
              s?.iconKey === 'backend' ||
              s?.iconKey === 'database'
                ? s.iconKey
                : 'web',
            deliverables: Array.isArray(s?.deliverables)
              ? s.deliverables.map((d) => String(d).slice(0, 140)).filter(Boolean).slice(0, 8)
              : [],
            timeline: String(s?.timeline ?? '2 to 4 weeks').slice(0, 40),
            stack: Array.isArray(s?.stack)
              ? s.stack.map((st) => String(st).slice(0, 30)).filter(Boolean).slice(0, 8)
              : [],
          }))
        : DEFAULT_SITE_CONTENT.servicesSection.items,
    },
    skillsSection: {
      kicker: String(input.skillsSection?.kicker ?? 'My Expertise').slice(0, 40),
      heading: String(input.skillsSection?.heading ?? 'Skills & Technologies').slice(0, 80),
      bars: Array.isArray(input.skillsSection?.bars)
        ? input.skillsSection.bars.slice(0, 15).map((b, idx) => ({
            id: String(b?.id ?? `bar-${idx}`),
            name: String(b?.name ?? '').slice(0, 60),
            percentage: Math.max(0, Math.min(100, Number(b?.percentage) || 0)),
            category: String(b?.category ?? 'Core').slice(0, 30),
          }))
        : DEFAULT_SITE_CONTENT.skillsSection.bars,
      techStack: Array.isArray(input.skillsSection?.techStack)
        ? input.skillsSection.techStack.slice(0, 30).map((t, idx) => ({
            id: String(t?.id ?? `tech-${idx}`),
            name: String(t?.name ?? '').slice(0, 40),
            category:
              t?.category === 'Frontend' ||
              t?.category === 'Backend' ||
              t?.category === 'Database' ||
              t?.category === 'DevOps'
                ? t.category
                : 'Frontend',
            experience: String(t?.experience ?? '1 yr').slice(0, 20),
            accentColor: /^#[0-9A-Fa-f]{6}$/.test(String(t?.accentColor ?? ''))
              ? String(t.accentColor)
              : '#F59E0B',
            shortMark: String(t?.shortMark ?? 'TX').slice(0, 4),
          }))
        : DEFAULT_SITE_CONTENT.skillsSection.techStack,
    },
    projectsSection: {
      kicker: String(input.projectsSection?.kicker ?? 'Featured Projects').slice(0, 40),
      heading: String(input.projectsSection?.heading ?? 'Some of My Recent Work').slice(0, 80),
      items: Array.isArray(input.projectsSection?.items)
        ? input.projectsSection.items.slice(0, 30).map((p, idx) => ({
            id: String(p?.id ?? `proj-${idx}`),
            title: String(p?.title ?? '').slice(0, 80),
            category:
              p?.category === 'Full-Stack' || p?.category === 'Frontend' || p?.category === 'Backend'
                ? p.category
                : 'Full-Stack',
            year: String(p?.year ?? '2026').slice(0, 10),
            client: String(p?.client ?? '').slice(0, 80),
            summary: String(p?.summary ?? '').slice(0, 320),
            challenge: String(p?.challenge ?? '').slice(0, 400),
            solution: String(p?.solution ?? '').slice(0, 400),
            outcome: String(p?.outcome ?? '').slice(0, 300),
            stack: Array.isArray(p?.stack)
              ? p.stack.map((st) => String(st).slice(0, 30)).filter(Boolean).slice(0, 8)
              : [],
            previewVariant:
              p?.previewVariant === 'analytics' ||
              p?.previewVariant === 'ecommerce' ||
              p?.previewVariant === 'kanban' ||
              p?.previewVariant === 'gateway' ||
              p?.previewVariant === 'wallet' ||
              p?.previewVariant === 'docs'
                ? p.previewVariant
                : 'analytics',
            thumbnailImageUrl: sanitizeImageUrl(p?.thumbnailImageUrl),
            liveUrl: sanitizeLinkUrl(p?.liveUrl),
            repoUrl: sanitizeLinkUrl(p?.repoUrl),
            featured: Boolean(p?.featured),
          }))
        : DEFAULT_SITE_CONTENT.projectsSection.items,
    },
    postsSection: {
      kicker: String(input.postsSection?.kicker ?? 'Engineering Notes').slice(0, 40),
      heading: String(input.postsSection?.heading ?? 'Recent Posts & Insights').slice(0, 80),
      items: Array.isArray(input.postsSection?.items)
        ? input.postsSection.items.slice(0, 40).map((post, idx) => ({
            id: String(post?.id ?? `post-${idx}`),
            title: String(post?.title ?? '').slice(0, 140),
            category: String(post?.category ?? 'Engineering').slice(0, 40),
            publishedAt: String(post?.publishedAt ?? 'December 2026').slice(0, 40),
            readTime: String(post?.readTime ?? '4 min read').slice(0, 24),
            excerpt: String(post?.excerpt ?? '').slice(0, 360),
            content: String(post?.content ?? '').slice(0, 8000),
            coverImageUrl: sanitizeImageUrl(post?.coverImageUrl),
            published: Boolean(post?.published ?? true),
          }))
        : DEFAULT_SITE_CONTENT.postsSection.items,
    },
    testimonialsSection: {
      kicker: String(input.testimonialsSection?.kicker ?? 'Testimonials').slice(0, 40),
      heading: String(input.testimonialsSection?.heading ?? 'What Clients Say').slice(0, 80),
      items: Array.isArray(input.testimonialsSection?.items)
        ? input.testimonialsSection.items.slice(0, 30).map((t, idx) => ({
            id: String(t?.id ?? `test-${idx}`),
            name: String(t?.name ?? '').slice(0, 80),
            role: String(t?.role ?? '').slice(0, 60),
            company: String(t?.company ?? '').slice(0, 80),
            quote: String(t?.quote ?? '').slice(0, 500),
            rating: Math.max(1, Math.min(5, Number(t?.rating) || 5)),
            initials: String(t?.initials ?? 'ZH').slice(0, 3),
            avatarHue: String(t?.avatarHue ?? 'from-amber-500/30 to-orange-600/20').slice(0, 80),
            avatarImageUrl: sanitizeImageUrl(t?.avatarImageUrl),
          }))
        : DEFAULT_SITE_CONTENT.testimonialsSection.items,
    },
    contact: {
      kicker: String(input.contact.kicker ?? 'Get In Touch').slice(0, 40),
      headline: String(input.contact.headline ?? '').slice(0, 120),
      description: String(input.contact.description ?? '').slice(0, 320),
      email: String(input.contact.email ?? '').slice(0, 120),
      phone: String(input.contact.phone ?? '').slice(0, 40),
      location: String(input.contact.location ?? '').slice(0, 80),
      responseTime: String(input.contact.responseTime ?? '').slice(0, 60),
      projectTypes: Array.isArray(input.contact.projectTypes)
        ? input.contact.projectTypes.map((p) => String(p).slice(0, 60)).filter(Boolean).slice(0, 12)
        : DEFAULT_SITE_CONTENT.contact.projectTypes,
      budgetRanges: Array.isArray(input.contact.budgetRanges)
        ? input.contact.budgetRanges.map((b) => String(b).slice(0, 60)).filter(Boolean).slice(0, 12)
        : DEFAULT_SITE_CONTENT.contact.budgetRanges,
    },
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/site-content', (_req: Request, res: Response) => {
    const content = readJsonFile<SiteContent>(CONTENT_FILE, DEFAULT_SITE_CONTENT);
    res.json(content);
  });

  app.put('/api/site-content', requireAdmin, (req: AuthedRequest, res: Response) => {
    const sanitized = sanitizeSiteContent(req.body);
    if (!sanitized) {
      res.status(400).json({ error: 'Invalid site content payload' });
      return;
    }
    writeJsonAtomic(CONTENT_FILE, sanitized);
    res.json(sanitized);
  });

  app.post('/api/site-content/reset', requireAdmin, (_req: AuthedRequest, res: Response) => {
    writeJsonAtomic(CONTENT_FILE, DEFAULT_SITE_CONTENT);
    res.json(DEFAULT_SITE_CONTENT);
  });

  app.post('/api/inquiries', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 100) : '';
    const email = typeof body?.email === 'string' ? body.email.trim().slice(0, 140) : '';
    const projectType = typeof body?.projectType === 'string' ? body.projectType.trim().slice(0, 80) : '';
    const budgetRange = typeof body?.budgetRange === 'string' ? body.budgetRange.trim().slice(0, 80) : '';
    const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 2000) : '';

    if (!name || !email || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid name, email, and project message.' });
      return;
    }

    const inquiry: InquiryItem = {
      id: `inq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name,
      email,
      projectType: projectType || 'General Inquiry',
      budgetRange: budgetRange || 'Unspecified',
      message,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    const existing = readJsonFile<InquiryItem[]>(INQUIRIES_FILE, []);
    const updated = [inquiry, ...existing].slice(0, 200);
    writeJsonAtomic(INQUIRIES_FILE, updated);
    res.status(201).json({ ok: true, id: inquiry.id });
  });

  app.get('/api/inquiries', requireAdmin, (_req: AuthedRequest, res: Response) => {
    const inquiries = readJsonFile<InquiryItem[]>(INQUIRIES_FILE, []);
    res.json(inquiries);
  });

  app.patch('/api/inquiries/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const id = String(req.params.id ?? '');
    const status = (req.body as { status?: unknown })?.status;
    if (status !== 'new' && status !== 'read' && status !== 'replied') {
      res.status(400).json({ error: 'Invalid inquiry status' });
      return;
    }
    const existing = readJsonFile<InquiryItem[]>(INQUIRIES_FILE, []);
    let found = false;
    const updated = existing.map((item) => {
      if (item.id === id) {
        found = true;
        return { ...item, status };
      }
      return item;
    });
    if (!found) {
      res.status(404).json({ error: 'Inquiry not found' });
      return;
    }
    writeJsonAtomic(INQUIRIES_FILE, updated);
    res.json({ ok: true });
  });

  app.delete('/api/inquiries/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const id = String(req.params.id ?? '');
    const existing = readJsonFile<InquiryItem[]>(INQUIRIES_FILE, []);
    const updated = existing.filter((item) => item.id !== id);
    writeJsonAtomic(INQUIRIES_FILE, updated);
    res.json({ ok: true });
  });

  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envCreds = getEnvAdminCredentials();
    if (envCreds) {
      res.json({
        setupRequired: false,
        envControlled: true,
      });
      return;
    }
    const stored = getStoredAuth();
    res.json({
      setupRequired: stored === null,
      envControlled: false,
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (getEnvAdminCredentials() || getStoredAuth()) {
      res.status(409).json({ error: 'Admin account is already configured.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const username = typeof body?.username === 'string' ? body.username.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    if (username.length < 2 || password.length < 4) {
      res.status(400).json({ error: 'Username (min 2 chars) and password (min 4 chars) are required.' });
      return;
    }
    const { salt, hash } = hashPassword(password);
    const authRecord: StoredAdminAuth = {
      username,
      salt,
      passwordHash: hash,
      updatedAt: new Date().toISOString(),
    };
    writeJsonAtomic(AUTH_FILE, authRecord);
    const token = signToken(username);
    res.status(201).json({ token, username, envControlled: false });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const username = typeof body?.username === 'string' ? body.username.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    const envCreds = getEnvAdminCredentials();
    if (envCreds) {
      const userMatch = safeEqualStrings(username.toLowerCase(), envCreds.username.toLowerCase());
      const passMatch = safeEqualStrings(password, envCreds.password);
      if (!userMatch || !passMatch) {
        res.status(401).json({ error: 'Invalid admin username or password.' });
        return;
      }
      res.json({ token: signToken(envCreds.username), username: envCreds.username, envControlled: true });
      return;
    }

    const stored = getStoredAuth();
    if (!stored) {
      res.status(409).json({ error: 'Admin account has not been set up yet.' });
      return;
    }

    const userMatch = safeEqualStrings(username.toLowerCase(), stored.username.toLowerCase());
    const passMatch = verifyPassword(password, stored.salt, stored.passwordHash);
    if (!userMatch || !passMatch) {
      res.status(401).json({ error: 'Invalid admin username or password.' });
      return;
    }
    res.json({ token: signToken(stored.username), username: stored.username, envControlled: false });
  });

  app.get('/api/admin/me', requireAdmin, (req: AuthedRequest, res: Response) => {
    res.json({
      username: req.adminUser,
      envControlled: Boolean(getEnvAdminCredentials()),
    });
  });

  app.post('/api/admin/change-password', requireAdmin, (req: AuthedRequest, res: Response) => {
    if (getEnvAdminCredentials()) {
      res.status(400).json({ error: 'Admin credentials are managed via environment secrets.' });
      return;
    }
    const stored = getStoredAuth();
    if (!stored) {
      res.status(404).json({ error: 'Admin record not found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
    const newUsername = typeof body?.newUsername === 'string' ? body.newUsername.trim() : stored.username;

    if (!verifyPassword(currentPassword, stored.salt, stored.passwordHash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 4 || newUsername.length < 2) {
      res.status(400).json({ error: 'Provide a valid username (2+ chars) and new password (4+ chars).' });
      return;
    }

    const { salt, hash } = hashPassword(newPassword);
    writeJsonAtomic(AUTH_FILE, {
      username: newUsername,
      salt,
      passwordHash: hash,
      updatedAt: new Date().toISOString(),
    } satisfies StoredAdminAuth);

    res.json({ ok: true, username: newUsername, token: signToken(newUsername) });
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: hmrDisabled ? false : { server: httpServer },
        hmr: hmrDisabled ? false : { server: httpServer },
        watch: hmrDisabled ? null : {},
      },
      appType: 'spa',
    });

    if (hmrDisabled) {
      app.get('/@vite/client', async (_req: Request, res: Response, next: NextFunction) => {
        try {
          const result = await vite.transformRequest('/@vite/client');
          if (!result) {
            next();
            return;
          }
          const patched = result.code.replace(
            'transport.connect(createHMRHandler(handleMessage));',
            'void 0;',
          );
          res.status(200).type('application/javascript').send(patched);
        } catch (err) {
          next(err);
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
