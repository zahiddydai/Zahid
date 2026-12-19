import {
  Briefcase,
  Check,
  Code2,
  Database,
  ExternalLink,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import type {
  InquiryItem,
  PostItem,
  ProjectItem,
  ServiceItem,
  SiteContent,
  SkillBar,
  TechTile,
  TestimonialItem,
} from '../../types/cms';
import { FIREBASE_PROJECT_ID } from '../../lib/firebase';
import {
  deleteInquiryFromFirestore,
  loadInquiriesFromFirestore,
  pushFullSiteContentToFirestore,
  saveSiteContentToFirestore,
  updateInquiryStatusInFirestore,
} from '../../lib/firestoreSync';
import type { FirebaseSyncStatus } from '../../lib/firestoreSync';
import type { AdminSession } from './AdminAuthView';
import { ImageUploadField } from './ImageUploadField';

type AdminTab =
  | 'overview'
  | 'brand'
  | 'hero'
  | 'about'
  | 'services'
  | 'skills'
  | 'projects'
  | 'posts'
  | 'testimonials'
  | 'contact'
  | 'inquiries'
  | 'security';

interface AdminPanelProps {
  session: AdminSession;
  siteContent: SiteContent;
  firebaseStatus: FirebaseSyncStatus;
  onFirebaseStatusChange: (status: FirebaseSyncStatus) => void;
  onContentSaved: (updated: SiteContent) => void;
  onSessionUpdate: (session: AdminSession) => void;
  onSignOut: () => void;
  onViewSite: () => void;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-white/10 bg-[#0B0D12] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none';
const LABEL_CLASS = 'block text-xs font-medium text-slate-300 mb-1.5';

export function AdminPanel({
  session,
  siteContent,
  firebaseStatus,
  onFirebaseStatusChange,
  onContentSaved,
  onSessionUpdate,
  onSignOut,
  onViewSite,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [draft, setDraft] = useState<SiteContent>(siteContent);
  const [saving, setSaving] = useState(false);
  const [syncingFirebase, setSyncingFirebase] = useState(false);
  const [saveBanner, setSaveBanner] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiryFilter, setInquiryFilter] = useState<'all' | 'new' | 'read' | 'replied'>('all');

  // Security password form state
  const [newUsername, setNewUsername] = useState(session.username);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [securityMessage, setSecurityMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setDraft(siteContent);
  }, [siteContent]);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(siteContent);

  const loadInquiries = useCallback(async () => {
    setInquiriesLoading(true);
    try {
      const [fbResult, apiResult] = await Promise.allSettled([
        loadInquiriesFromFirestore(),
        fetch('/api/inquiries', {
          headers: { Authorization: `Bearer ${session.token}` },
        }),
      ]);

      let apiItems: InquiryItem[] = [];
      if (apiResult.status === 'fulfilled') {
        if (apiResult.value.status === 401) {
          onSignOut();
          return;
        }
        if (apiResult.value.ok) {
          apiItems = (await apiResult.value.json()) as InquiryItem[];
        }
      }

      const fbItems =
        fbResult.status === 'fulfilled' && fbResult.value.ok ? fbResult.value.items : [];

      // Merge Firestore and local backup inquiries by id, newest first.
      const byId = new Map<string, InquiryItem>();
      for (const item of apiItems) {
        byId.set(item.id, item);
      }
      for (const item of fbItems) {
        byId.set(item.id, item);
      }
      const merged = Array.from(byId.values()).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt),
      );
      setInquiries(merged);
    } finally {
      setInquiriesLoading(false);
    }
  }, [session.token, onSignOut]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const handleSaveContent = async () => {
    setSaving(true);
    setSaveBanner(null);
    try {
      const res = await fetch('/api/site-content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify(draft),
      });
      if (res.status === 401) {
        onSignOut();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as SiteContent & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save website changes.');
      }

      const fbSave = await saveSiteContentToFirestore(data, siteContent);
      onFirebaseStatusChange(fbSave.status);
      onContentSaved(data);

      if (fbSave.ok) {
        setSaveBanner({
          type: 'success',
          text: 'All website changes saved and synced live to Firebase Firestore.',
        });
      } else {
        setSaveBanner({
          type: 'warning',
          text: `Saved locally, but Firebase sync paused: ${fbSave.status.message}`,
        });
      }
    } catch (err) {
      setSaveBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save changes.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleManualFirebaseSync = async () => {
    setSyncingFirebase(true);
    setSaveBanner(null);
    try {
      const result = await pushFullSiteContentToFirestore(draft);
      onFirebaseStatusChange(result.status);
      if (result.ok) {
        setSaveBanner({
          type: 'success',
          text: `All site sections pushed to Firebase project ${FIREBASE_PROJECT_ID}.`,
        });
      } else {
        setSaveBanner({
          type: 'error',
          text: result.status.message,
        });
      }
    } finally {
      setSyncingFirebase(false);
    }
  };

  const handleResetDefaults = async () => {
    setSaving(true);
    setSaveBanner(null);
    try {
      const res = await fetch('/api/site-content/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.token}` },
      });
      if (!res.ok) {
        throw new Error('Could not reset site content.');
      }
      const data = (await res.json()) as SiteContent;
      setDraft(data);
      onContentSaved(data);

      const fbReset = await pushFullSiteContentToFirestore(data);
      onFirebaseStatusChange(fbReset.status);

      setSaveBanner({
        type: fbReset.ok ? 'success' : 'warning',
        text: fbReset.ok
          ? 'Website content restored to defaults and synced to Firebase.'
          : `Restored locally. Firebase sync paused: ${fbReset.status.message}`,
      });
    } catch (err) {
      setSaveBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Reset failed.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleInquiryStatus = async (id: string, status: InquiryItem['status']) => {
    const [fbOk, apiRes] = await Promise.all([
      updateInquiryStatusInFirestore(id, status),
      fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({ status }),
      }).catch(() => null),
    ]);
    if (fbOk || (apiRes && apiRes.ok)) {
      setInquiries((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    const [fbOk, apiRes] = await Promise.all([
      deleteInquiryFromFirestore(id),
      fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${session.token}` },
      }).catch(() => null),
    ]);
    if (fbOk || (apiRes && apiRes.ok)) {
      setInquiries((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setSecurityMessage(null);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          newUsername: newUsername.trim(),
          currentPassword,
          newPassword,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        username?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Could not update credentials.');
      }
      onSessionUpdate({
        ...session,
        token: data.token,
        username: data.username || newUsername.trim(),
      });
      setCurrentPassword('');
      setNewPassword('');
      setSecurityMessage({ type: 'success', text: 'Admin credentials updated.' });
    } catch (err) {
      setSecurityMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Update failed.',
      });
    }
  };

  const unreadInquiriesCount = inquiries.filter((i) => i.status === 'new').length;

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'brand', label: 'Brand & Logo', icon: Palette },
    { id: 'hero', label: 'Hero & Profile', icon: Sparkles },
    { id: 'about', label: 'About & Resume', icon: UserCheck },
    { id: 'services', label: 'Services', icon: Briefcase },
    { id: 'skills', label: 'Skills & Tech', icon: Code2 },
    { id: 'projects', label: 'Portfolio Projects', icon: FolderKanban },
    { id: 'posts', label: 'Blog Posts', icon: FileText },
    { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
    { id: 'contact', label: 'Contact Info', icon: Mail },
    { id: 'inquiries', label: 'Client Inquiries', icon: Inbox, badge: unreadInquiriesCount },
    { id: 'security', label: 'Account Security', icon: Shield },
  ];

  const activeNavLabel = navItems.find((n) => n.id === activeTab)?.label ?? 'Overview';

  const filteredInquiries =
    inquiryFilter === 'all' ? inquiries : inquiries.filter((i) => i.status === inquiryFilter);

  return (
    <div className="min-h-screen bg-[#0B0D12] text-[#F8FAFC] flex">
      {/* Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-white/8 bg-[#10131B]">
        <div className="flex items-center gap-2.5 border-b border-white/8 px-5 py-4">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-amber-400 to-orange-600 text-xs font-extrabold text-[#0B0D12]">
            {draft.brand.logoLetter || 'D'}
          </span>
          <div className="min-w-0">
            <div className="font-display text-sm font-bold text-white truncate">
              {draft.brand.name}
            </div>
            <div className="text-[11px] text-slate-400 truncate">CMS Workspace</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Admin sections">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-amber-500/12 text-amber-400'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="font-mono-num rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-[#0B0D12]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/8 p-4 space-y-3">
          <div className="text-xs text-slate-400 truncate">
            Signed in as <span className="font-semibold text-slate-200">{session.username}</span>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#151923] px-3 py-2 text-xs font-medium text-slate-300 hover:border-rose-500/40 hover:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col border-r border-white/8 bg-[#10131B]">
            <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
              <span className="font-display text-sm font-bold text-white">CMS Menu</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-xs font-medium ${
                      isActive
                        ? 'bg-amber-500/12 text-amber-400'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="font-mono-num rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-[#0B0D12]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-white/8 p-4">
              <button
                type="button"
                onClick={onSignOut}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb on left, 2 action buttons on right */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-white/8 bg-[#0B0D12]/95 px-6 py-3.5 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-300 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="text-xs sm:text-sm text-slate-400 truncate">
              <span>Admin Console</span>
              <span className="mx-2 text-slate-600">/</span>
              <span className="font-semibold text-white">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onViewSite}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#131722] px-4 py-2 text-xs font-medium text-slate-200 hover:border-amber-500/40 hover:text-amber-300 whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Live Site</span>
              <span className="sm:hidden">Site</span>
            </button>

            <button
              type="button"
              onClick={handleSaveContent}
              disabled={saving || !isDirty}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2 text-xs font-bold text-[#0B0D12] disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : isDirty ? 'Save Changes' : 'Saved'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-5xl w-full mx-auto space-y-6">
          {saveBanner && (
            <div
              role="status"
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium ${
                saveBanner.type === 'success'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : saveBanner.type === 'warning'
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
              }`}
            >
              <span>{saveBanner.text}</span>
              <button type="button" onClick={() => setSaveBanner(null)}>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-white/8 bg-[#121620] p-4">
                  <div className="text-xs text-slate-400">Portfolio Projects</div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-white">
                    {draft.projectsSection.items.length}
                  </div>
                </div>
                <div className="rounded-xl border border-white/8 bg-[#121620] p-4">
                  <div className="text-xs text-slate-400">Published Posts</div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-white">
                    {draft.postsSection.items.filter((p) => p.published).length}
                  </div>
                </div>
                <div className="rounded-xl border border-white/8 bg-[#121620] p-4">
                  <div className="text-xs text-slate-400">Client Testimonials</div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-white">
                    {draft.testimonialsSection.items.length}
                  </div>
                </div>
                <div className="rounded-xl border border-white/8 bg-[#121620] p-4">
                  <div className="text-xs text-slate-400">Unread Inquiries</div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-amber-400">
                    {unreadInquiriesCount}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/8 bg-[#121620] p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/10 text-amber-400">
                    <Database className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-white">
                        Firebase Database Sync
                      </span>
                      <span className="text-xs text-slate-400">· {FIREBASE_PROJECT_ID}</span>
                    </div>
                    <p
                      className={`text-xs leading-relaxed ${
                        firebaseStatus.state === 'synced'
                          ? 'text-emerald-300'
                          : firebaseStatus.state === 'permission-denied' ||
                              firebaseStatus.state === 'error'
                            ? 'text-amber-300'
                            : 'text-slate-400'
                      }`}
                    >
                      {firebaseStatus.message}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleManualFirebaseSync}
                  disabled={syncingFirebase}
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncingFirebase ? 'animate-spin' : ''}`} />
                  <span>{syncingFirebase ? 'Syncing...' : 'Sync to Firebase'}</span>
                </button>
              </div>

              <div className="rounded-2xl border border-white/8 bg-[#121620] p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-white">
                  Quick Manage Sections
                </h2>
                <p className="text-xs leading-relaxed text-slate-400">
                  Edit any section on the website using the sidebar tabs. Changes stay in draft until you click Save Changes in the top bar.
                </p>
                <div className="grid gap-3 sm:grid-cols-3 pt-1">
                  {[
                    { tab: 'brand' as AdminTab, title: 'Update Brand & Logo', desc: 'Logo image, wordmark, footer copy' },
                    { tab: 'projects' as AdminTab, title: 'Manage Portfolio', desc: 'Add projects, edit case studies' },
                    { tab: 'posts' as AdminTab, title: 'Write Blog Posts', desc: 'Publish engineering notes & guides' },
                    { tab: 'testimonials' as AdminTab, title: 'Edit Testimonials', desc: 'Client quotes, ratings, avatars' },
                    { tab: 'hero' as AdminTab, title: 'Hero & Portrait', desc: 'Name, headline roles, photo' },
                    { tab: 'inquiries' as AdminTab, title: 'Read Client Inbox', desc: 'Review contact form submissions' },
                  ].map((card) => (
                    <button
                      key={card.tab}
                      type="button"
                      onClick={() => setActiveTab(card.tab)}
                      className="rounded-xl border border-white/8 bg-[#0E1118] p-4 text-left transition-colors hover:border-amber-500/40"
                    >
                      <div className="text-sm font-semibold text-white">{card.title}</div>
                      <div className="mt-1 text-xs text-slate-400">{card.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/8 bg-[#121620] p-5">
                <div>
                  <div className="text-sm font-semibold text-white">Restore Default Content</div>
                  <div className="text-xs text-slate-400">
                    Reset all sections back to the initial Zahid Hasan portfolio template.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Site Content</span>
                </button>
              </div>
            </div>
          )}

          {/* BRAND & LOGO TAB */}
          {activeTab === 'brand' && (
            <div className="rounded-2xl border border-white/8 bg-[#121620] p-6 space-y-5">
              <h2 className="font-display text-lg font-semibold text-white">Brand, Logo &amp; Footer</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Brand Name</label>
                  <input
                    type="text"
                    value={draft.brand.name}
                    onChange={(e) =>
                      setDraft({ ...draft, brand: { ...draft.brand, name: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Fallback Logo Letter (1-2 chars)</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={draft.brand.logoLetter}
                    onChange={(e) =>
                      setDraft({ ...draft, brand: { ...draft.brand, logoLetter: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <ImageUploadField
                label="Custom Logo Image (optional)"
                value={draft.brand.logoImageUrl}
                onChange={(val) =>
                  setDraft({ ...draft, brand: { ...draft.brand, logoImageUrl: val } })
                }
                helperText="Square PNG, JPG, or WebP works best. Leave blank to use the amber monogram badge."
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Header Action Button Label</label>
                  <input
                    type="text"
                    value={draft.brand.ctaLabel}
                    onChange={(e) =>
                      setDraft({ ...draft, brand: { ...draft.brand, ctaLabel: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Footer Location Note</label>
                  <input
                    type="text"
                    value={draft.brand.footerLocation}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        brand: { ...draft.brand, footerLocation: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Footer Brand Summary</label>
                <textarea
                  rows={2}
                  value={draft.brand.footerSummary}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brand: { ...draft.brand, footerSummary: e.target.value },
                    })
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Copyright Text</label>
                <input
                  type="text"
                  value={draft.brand.copyrightText}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brand: { ...draft.brand, copyrightText: e.target.value },
                    })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          )}

          {/* HERO & PROFILE TAB */}
          {activeTab === 'hero' && (
            <div className="rounded-2xl border border-white/8 bg-[#121620] p-6 space-y-5">
              <h2 className="font-display text-lg font-semibold text-white">Hero &amp; Profile Details</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Greeting Kicker</label>
                  <input
                    type="text"
                    value={draft.hero.greeting}
                    onChange={(e) =>
                      setDraft({ ...draft, hero: { ...draft.hero, greeting: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>First Name</label>
                  <input
                    type="text"
                    value={draft.hero.firstName}
                    onChange={(e) =>
                      setDraft({ ...draft, hero: { ...draft.hero, firstName: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Last Name (Amber Highlight)</label>
                  <input
                    type="text"
                    value={draft.hero.lastName}
                    onChange={(e) =>
                      setDraft({ ...draft, hero: { ...draft.hero, lastName: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Animated Role Titles (comma-separated)</label>
                <input
                  type="text"
                  value={draft.hero.roles.join(', ')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: {
                        ...draft.hero,
                        roles: e.target.value
                          .split(',')
                          .map((r) => r.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Hero Bio</label>
                <textarea
                  rows={3}
                  value={draft.hero.bio}
                  onChange={(e) =>
                    setDraft({ ...draft, hero: { ...draft.hero, bio: e.target.value } })
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Primary Button</label>
                  <input
                    type="text"
                    value={draft.hero.primaryCtaLabel}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, primaryCtaLabel: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Secondary Button</label>
                  <input
                    type="text"
                    value={draft.hero.secondaryCtaLabel}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, secondaryCtaLabel: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Availability Note</label>
                  <input
                    type="text"
                    value={draft.hero.availabilityText}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, availabilityText: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <ImageUploadField
                label="Hero Portrait Photo (optional)"
                value={draft.hero.portraitImageUrl}
                onChange={(val) =>
                  setDraft({ ...draft, hero: { ...draft.hero, portraitImageUrl: val } })
                }
                helperText="Leave blank to keep the stylized dark studio illustration."
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>GitHub URL</label>
                  <input
                    type="url"
                    value={draft.hero.githubUrl}
                    onChange={(e) =>
                      setDraft({ ...draft, hero: { ...draft.hero, githubUrl: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>LinkedIn URL</label>
                  <input
                    type="url"
                    value={draft.hero.linkedinUrl}
                    onChange={(e) =>
                      setDraft({ ...draft, hero: { ...draft.hero, linkedinUrl: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Website / X URL</label>
                  <input
                    type="url"
                    value={draft.hero.websiteUrl}
                    onChange={(e) =>
                      setDraft({ ...draft, hero: { ...draft.hero, websiteUrl: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Hero Copy-Email Address</label>
                  <input
                    type="email"
                    value={draft.hero.email}
                    onChange={(e) =>
                      setDraft({ ...draft, hero: { ...draft.hero, email: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-white/8">
                <div className="text-xs font-semibold text-slate-300">Floating Tech Badges (4 slots)</div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {draft.hero.floatingBadges.map((badge, idx) => (
                    <div key={badge.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={badge.label}
                        onChange={(e) => {
                          const next = [...draft.hero.floatingBadges];
                          next[idx] = { ...badge, label: e.target.value };
                          setDraft({ ...draft, hero: { ...draft.hero, floatingBadges: next } });
                        }}
                        className={INPUT_CLASS}
                      />
                      <select
                        value={badge.tone}
                        onChange={(e) => {
                          const next = [...draft.hero.floatingBadges];
                          next[idx] = {
                            ...badge,
                            tone: e.target.value as 'sky' | 'emerald' | 'blue' | 'amber',
                          };
                          setDraft({ ...draft, hero: { ...draft.hero, floatingBadges: next } });
                        }}
                        className="rounded-lg border border-white/10 bg-[#0B0D12] px-2.5 py-2.5 text-xs text-white"
                      >
                        <option value="sky">Sky</option>
                        <option value="emerald">Emerald</option>
                        <option value="blue">Blue</option>
                        <option value="amber">Amber</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ABOUT & RESUME TAB */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-white/8 bg-[#121620] p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-white">About Section &amp; Metrics</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS}>Section Kicker</label>
                    <input
                      type="text"
                      value={draft.about.kicker}
                      onChange={(e) =>
                        setDraft({ ...draft, about: { ...draft.about, kicker: e.target.value } })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Headline</label>
                    <input
                      type="text"
                      value={draft.about.headline}
                      onChange={(e) =>
                        setDraft({ ...draft, about: { ...draft.about, headline: e.target.value } })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLASS}>About Bio</label>
                  <textarea
                    rows={3}
                    value={draft.about.bio}
                    onChange={(e) =>
                      setDraft({ ...draft, about: { ...draft.about, bio: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-4">
                  {draft.about.metrics.map((m, idx) => (
                    <div key={m.id} className="rounded-xl border border-white/8 bg-[#0E1118] p-3 space-y-2">
                      <input
                        type="text"
                        value={m.value}
                        onChange={(e) => {
                          const next = [...draft.about.metrics];
                          next[idx] = { ...m, value: e.target.value };
                          setDraft({ ...draft, about: { ...draft.about, metrics: next } });
                        }}
                        placeholder="6+"
                        className={INPUT_CLASS}
                      />
                      <input
                        type="text"
                        value={m.label}
                        onChange={(e) => {
                          const next = [...draft.about.metrics];
                          next[idx] = { ...m, label: e.target.value };
                          setDraft({ ...draft, about: { ...draft.about, metrics: next } });
                        }}
                        placeholder="Years Experience"
                        className={INPUT_CLASS}
                      />
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 pt-2">
                  <div>
                    <label className={LABEL_CLASS}>Display Name</label>
                    <input
                      type="text"
                      value={draft.about.name}
                      onChange={(e) =>
                        setDraft({ ...draft, about: { ...draft.about, name: e.target.value } })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Email</label>
                    <input
                      type="email"
                      value={draft.about.email}
                      onChange={(e) =>
                        setDraft({ ...draft, about: { ...draft.about, email: e.target.value } })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Location</label>
                    <input
                      type="text"
                      value={draft.about.location}
                      onChange={(e) =>
                        setDraft({ ...draft, about: { ...draft.about, location: e.target.value } })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Availability Status</label>
                    <input
                      type="text"
                      value={draft.about.availability}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          about: { ...draft.about, availability: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/8 bg-[#121620] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-white">Resume Experience</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        about: {
                          ...draft.about,
                          experiences: [
                            ...draft.about.experiences,
                            {
                              id: `exp-${Date.now()}`,
                              role: 'Software Engineer',
                              company: 'Company Name',
                              period: '2024 to Present',
                              description: 'Key engineering accomplishments.',
                            },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-[#0B0D12]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Experience</span>
                  </button>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Resume Summary (Downloadable CV)</label>
                  <textarea
                    rows={2}
                    value={draft.about.resumeSummary}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        about: { ...draft.about, resumeSummary: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="space-y-3">
                  {draft.about.experiences.map((exp, idx) => (
                    <div key={exp.id} className="rounded-xl border border-white/8 bg-[#0E1118] p-4 space-y-3">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) => {
                            const next = [...draft.about.experiences];
                            next[idx] = { ...exp, role: e.target.value };
                            setDraft({ ...draft, about: { ...draft.about, experiences: next } });
                          }}
                          placeholder="Role"
                          className={INPUT_CLASS}
                        />
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => {
                            const next = [...draft.about.experiences];
                            next[idx] = { ...exp, company: e.target.value };
                            setDraft({ ...draft, about: { ...draft.about, experiences: next } });
                          }}
                          placeholder="Company"
                          className={INPUT_CLASS}
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={exp.period}
                            onChange={(e) => {
                              const next = [...draft.about.experiences];
                              next[idx] = { ...exp, period: e.target.value };
                              setDraft({ ...draft, about: { ...draft.about, experiences: next } });
                            }}
                            placeholder="2022 to Present"
                            className={INPUT_CLASS}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                about: {
                                  ...draft.about,
                                  experiences: draft.about.experiences.filter((x) => x.id !== exp.id),
                                },
                              })
                            }
                            aria-label="Remove experience"
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-rose-500/25 text-rose-400 hover:bg-rose-500/15"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        value={exp.description}
                        onChange={(e) => {
                          const next = [...draft.about.experiences];
                          next[idx] = { ...exp, description: e.target.value };
                          setDraft({ ...draft, about: { ...draft.about, experiences: next } });
                        }}
                        className={INPUT_CLASS}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SERVICES TAB */}
          {activeTab === 'services' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-white/8 bg-[#121620] p-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Section Kicker</label>
                  <input
                    type="text"
                    value={draft.servicesSection.kicker}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        servicesSection: { ...draft.servicesSection, kicker: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Section Heading</label>
                  <input
                    type="text"
                    value={draft.servicesSection.heading}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        servicesSection: { ...draft.servicesSection, heading: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">
                  Services ({draft.servicesSection.items.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const newSrv: ServiceItem = {
                      id: `srv-${Date.now()}`,
                      title: 'New Service',
                      shortDescription: 'Describe the service outcome and engineering scope.',
                      iconKey: 'web',
                      deliverables: ['Architecture planning', 'Implementation and testing'],
                      timeline: '2 to 4 weeks',
                      stack: ['React', 'TypeScript'],
                    };
                    setDraft({
                      ...draft,
                      servicesSection: {
                        ...draft.servicesSection,
                        items: [...draft.servicesSection.items, newSrv],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-[#0B0D12]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Service</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.servicesSection.items.map((srv, idx) => (
                  <div key={srv.id} className="rounded-2xl border border-white/8 bg-[#121620] p-5 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-amber-400">{srv.title || 'Service'}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            servicesSection: {
                              ...draft.servicesSection,
                              items: draft.servicesSection.items.filter((x) => x.id !== srv.id),
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className={LABEL_CLASS}>Title</label>
                        <input
                          type="text"
                          value={srv.title}
                          onChange={(e) => {
                            const next = [...draft.servicesSection.items];
                            next[idx] = { ...srv, title: e.target.value };
                            setDraft({
                              ...draft,
                              servicesSection: { ...draft.servicesSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Icon</label>
                        <select
                          value={srv.iconKey}
                          onChange={(e) => {
                            const next = [...draft.servicesSection.items];
                            next[idx] = {
                              ...srv,
                              iconKey: e.target.value as ServiceItem['iconKey'],
                            };
                            setDraft({
                              ...draft,
                              servicesSection: { ...draft.servicesSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        >
                          <option value="web">Code / Web</option>
                          <option value="frontend">Monitor / Frontend</option>
                          <option value="backend">Server / Backend</option>
                          <option value="database">Database</option>
                        </select>
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Typical Timeline</label>
                        <input
                          type="text"
                          value={srv.timeline}
                          onChange={(e) => {
                            const next = [...draft.servicesSection.items];
                            next[idx] = { ...srv, timeline: e.target.value };
                            setDraft({
                              ...draft,
                              servicesSection: { ...draft.servicesSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Short Description</label>
                      <textarea
                        rows={2}
                        value={srv.shortDescription}
                        onChange={(e) => {
                          const next = [...draft.servicesSection.items];
                          next[idx] = { ...srv, shortDescription: e.target.value };
                          setDraft({
                            ...draft,
                            servicesSection: { ...draft.servicesSection, items: next },
                          });
                        }}
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={LABEL_CLASS}>Deliverables (one per line)</label>
                        <textarea
                          rows={3}
                          value={srv.deliverables.join('\n')}
                          onChange={(e) => {
                            const next = [...draft.servicesSection.items];
                            next[idx] = {
                              ...srv,
                              deliverables: e.target.value.split('\n').filter(Boolean),
                            };
                            setDraft({
                              ...draft,
                              servicesSection: { ...draft.servicesSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Tech Stack (comma-separated)</label>
                        <input
                          type="text"
                          value={srv.stack.join(', ')}
                          onChange={(e) => {
                            const next = [...draft.servicesSection.items];
                            next[idx] = {
                              ...srv,
                              stack: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            };
                            setDraft({
                              ...draft,
                              servicesSection: { ...draft.servicesSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SKILLS & TECH TAB */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-white/8 bg-[#121620] p-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Section Kicker</label>
                  <input
                    type="text"
                    value={draft.skillsSection.kicker}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        skillsSection: { ...draft.skillsSection, kicker: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Section Heading</label>
                  <input
                    type="text"
                    value={draft.skillsSection.heading}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        skillsSection: { ...draft.skillsSection, heading: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Proficiency Bars */}
              <div className="rounded-2xl border border-white/8 bg-[#121620] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-white">Proficiency Bars</h3>
                  <button
                    type="button"
                    onClick={() => {
                      const bar: SkillBar = {
                        id: `sb-${Date.now()}`,
                        name: 'New Skill',
                        percentage: 85,
                        category: 'Core',
                      };
                      setDraft({
                        ...draft,
                        skillsSection: {
                          ...draft.skillsSection,
                          bars: [...draft.skillsSection.bars, bar],
                        },
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-[#0B0D12]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Skill Bar</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {draft.skillsSection.bars.map((bar, idx) => (
                    <div key={bar.id} className="grid gap-3 sm:grid-cols-12 items-center">
                      <div className="sm:col-span-6">
                        <input
                          type="text"
                          value={bar.name}
                          onChange={(e) => {
                            const next = [...draft.skillsSection.bars];
                            next[idx] = { ...bar, name: e.target.value };
                            setDraft({
                              ...draft,
                              skillsSection: { ...draft.skillsSection, bars: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-4 flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={bar.percentage}
                          onChange={(e) => {
                            const next = [...draft.skillsSection.bars];
                            next[idx] = { ...bar, percentage: Number(e.target.value) };
                            setDraft({
                              ...draft,
                              skillsSection: { ...draft.skillsSection, bars: next },
                            });
                          }}
                          className="flex-1 accent-amber-500"
                        />
                        <span className="font-mono-num w-10 text-right text-xs text-amber-400">
                          {bar.percentage}%
                        </span>
                      </div>
                      <div className="sm:col-span-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              skillsSection: {
                                ...draft.skillsSection,
                                bars: draft.skillsSection.bars.filter((x) => x.id !== bar.id),
                              },
                            })
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-500/25 text-rose-400 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech Grid */}
              <div className="rounded-2xl border border-white/8 bg-[#121620] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-white">Technology Tiles</h3>
                  <button
                    type="button"
                    onClick={() => {
                      const tile: TechTile = {
                        id: `tech-${Date.now()}`,
                        name: 'New Tool',
                        category: 'Frontend',
                        experience: '2 yrs',
                        accentColor: '#F59E0B',
                        shortMark: 'NT',
                      };
                      setDraft({
                        ...draft,
                        skillsSection: {
                          ...draft.skillsSection,
                          techStack: [...draft.skillsSection.techStack, tile],
                        },
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-[#0B0D12]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Tech Tile</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {draft.skillsSection.techStack.map((tech, idx) => (
                    <div key={tech.id} className="grid gap-2 sm:grid-cols-12 items-center">
                      <input
                        type="text"
                        value={tech.name}
                        onChange={(e) => {
                          const next = [...draft.skillsSection.techStack];
                          next[idx] = { ...tech, name: e.target.value };
                          setDraft({
                            ...draft,
                            skillsSection: { ...draft.skillsSection, techStack: next },
                          });
                        }}
                        placeholder="Name"
                        className={`${INPUT_CLASS} sm:col-span-3`}
                      />
                      <select
                        value={tech.category}
                        onChange={(e) => {
                          const next = [...draft.skillsSection.techStack];
                          next[idx] = {
                            ...tech,
                            category: e.target.value as TechTile['category'],
                          };
                          setDraft({
                            ...draft,
                            skillsSection: { ...draft.skillsSection, techStack: next },
                          });
                        }}
                        className={`${INPUT_CLASS} sm:col-span-3`}
                      >
                        <option value="Frontend">Frontend</option>
                        <option value="Backend">Backend</option>
                        <option value="Database">Database</option>
                        <option value="DevOps">DevOps</option>
                      </select>
                      <input
                        type="text"
                        value={tech.experience}
                        onChange={(e) => {
                          const next = [...draft.skillsSection.techStack];
                          next[idx] = { ...tech, experience: e.target.value };
                          setDraft({
                            ...draft,
                            skillsSection: { ...draft.skillsSection, techStack: next },
                          });
                        }}
                        placeholder="4 yrs"
                        className={`${INPUT_CLASS} sm:col-span-2`}
                      />
                      <input
                        type="text"
                        maxLength={4}
                        value={tech.shortMark}
                        onChange={(e) => {
                          const next = [...draft.skillsSection.techStack];
                          next[idx] = { ...tech, shortMark: e.target.value };
                          setDraft({
                            ...draft,
                            skillsSection: { ...draft.skillsSection, techStack: next },
                          });
                        }}
                        placeholder="TS"
                        className={`${INPUT_CLASS} sm:col-span-2`}
                      />
                      <input
                        type="color"
                        value={tech.accentColor}
                        onChange={(e) => {
                          const next = [...draft.skillsSection.techStack];
                          next[idx] = { ...tech, accentColor: e.target.value };
                          setDraft({
                            ...draft,
                            skillsSection: { ...draft.skillsSection, techStack: next },
                          });
                        }}
                        className="h-9 w-full rounded-lg border border-white/10 bg-[#0B0D12] p-1 sm:col-span-1"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            skillsSection: {
                              ...draft.skillsSection,
                              techStack: draft.skillsSection.techStack.filter((x) => x.id !== tech.id),
                            },
                          })
                        }
                        className="inline-flex h-9 w-full items-center justify-center rounded-lg border border-rose-500/25 text-rose-400 hover:bg-rose-500/15 sm:col-span-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PORTFOLIO PROJECTS TAB */}
          {activeTab === 'projects' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-white/8 bg-[#121620] p-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Section Kicker</label>
                  <input
                    type="text"
                    value={draft.projectsSection.kicker}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        projectsSection: { ...draft.projectsSection, kicker: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Section Heading</label>
                  <input
                    type="text"
                    value={draft.projectsSection.heading}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        projectsSection: { ...draft.projectsSection, heading: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">
                  Portfolio Projects ({draft.projectsSection.items.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const proj: ProjectItem = {
                      id: `proj-${Date.now()}`,
                      title: 'New Portfolio Project',
                      category: 'Full-Stack',
                      year: '2026',
                      client: 'Client Name',
                      summary: 'Brief summary of the software product built.',
                      challenge: 'Core problem solved for the business.',
                      solution: 'Architecture and engineering approach.',
                      outcome: 'Measurable result delivered.',
                      stack: ['React', 'TypeScript', 'Node.js'],
                      previewVariant: 'analytics',
                      thumbnailImageUrl: '',
                      liveUrl: 'https://github.com',
                      repoUrl: 'https://github.com',
                      featured: true,
                    };
                    setDraft({
                      ...draft,
                      projectsSection: {
                        ...draft.projectsSection,
                        items: [proj, ...draft.projectsSection.items],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-[#0B0D12]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Project</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.projectsSection.items.map((proj, idx) => (
                  <div key={proj.id} className="rounded-2xl border border-white/8 bg-[#121620] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-display text-base font-semibold text-amber-400">
                        {proj.title || 'Untitled Project'}
                      </span>
                      <div className="flex items-center gap-4">
                        <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                          <input
                            type="checkbox"
                            checked={proj.featured}
                            onChange={(e) => {
                              const next = [...draft.projectsSection.items];
                              next[idx] = { ...proj, featured: e.target.checked };
                              setDraft({
                                ...draft,
                                projectsSection: { ...draft.projectsSection, items: next },
                              });
                            }}
                            className="accent-amber-500"
                          />
                          <span>Featured</span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              projectsSection: {
                                ...draft.projectsSection,
                                items: draft.projectsSection.items.filter((x) => x.id !== proj.id),
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-4">
                      <div className="sm:col-span-2">
                        <label className={LABEL_CLASS}>Project Title</label>
                        <input
                          type="text"
                          value={proj.title}
                          onChange={(e) => {
                            const next = [...draft.projectsSection.items];
                            next[idx] = { ...proj, title: e.target.value };
                            setDraft({
                              ...draft,
                              projectsSection: { ...draft.projectsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Category</label>
                        <select
                          value={proj.category}
                          onChange={(e) => {
                            const next = [...draft.projectsSection.items];
                            next[idx] = {
                              ...proj,
                              category: e.target.value as ProjectItem['category'],
                            };
                            setDraft({
                              ...draft,
                              projectsSection: { ...draft.projectsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        >
                          <option value="Full-Stack">Full-Stack</option>
                          <option value="Frontend">Frontend</option>
                          <option value="Backend">Backend</option>
                        </select>
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Year</label>
                        <input
                          type="text"
                          value={proj.year}
                          onChange={(e) => {
                            const next = [...draft.projectsSection.items];
                            next[idx] = { ...proj, year: e.target.value };
                            setDraft({
                              ...draft,
                              projectsSection: { ...draft.projectsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className={LABEL_CLASS}>Client</label>
                        <input
                          type="text"
                          value={proj.client}
                          onChange={(e) => {
                            const next = [...draft.projectsSection.items];
                            next[idx] = { ...proj, client: e.target.value };
                            setDraft({
                              ...draft,
                              projectsSection: { ...draft.projectsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Tech Stack (comma-separated)</label>
                        <input
                          type="text"
                          value={proj.stack.join(', ')}
                          onChange={(e) => {
                            const next = [...draft.projectsSection.items];
                            next[idx] = {
                              ...proj,
                              stack: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            };
                            setDraft({
                              ...draft,
                              projectsSection: { ...draft.projectsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Fallback Preview Theme</label>
                        <select
                          value={proj.previewVariant}
                          onChange={(e) => {
                            const next = [...draft.projectsSection.items];
                            next[idx] = {
                              ...proj,
                              previewVariant: e.target.value as ProjectItem['previewVariant'],
                            };
                            setDraft({
                              ...draft,
                              projectsSection: { ...draft.projectsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        >
                          <option value="analytics">Analytics Dashboard</option>
                          <option value="ecommerce">E-Commerce Storefront</option>
                          <option value="kanban">Kanban Task Board</option>
                          <option value="gateway">API Gateway Logs</option>
                          <option value="wallet">Fintech Wallet</option>
                          <option value="docs">Developer Docs</option>
                        </select>
                      </div>
                    </div>

                    <ImageUploadField
                      label="Custom Thumbnail Screenshot (optional)"
                      value={proj.thumbnailImageUrl}
                      onChange={(val) => {
                        const next = [...draft.projectsSection.items];
                        next[idx] = { ...proj, thumbnailImageUrl: val };
                        setDraft({
                          ...draft,
                          projectsSection: { ...draft.projectsSection, items: next },
                        });
                      }}
                      helperText="Leave empty to display the built-in interactive UI preview."
                    />

                    <div>
                      <label className={LABEL_CLASS}>Summary</label>
                      <textarea
                        rows={2}
                        value={proj.summary}
                        onChange={(e) => {
                          const next = [...draft.projectsSection.items];
                          next[idx] = { ...proj, summary: e.target.value };
                          setDraft({
                            ...draft,
                            projectsSection: { ...draft.projectsSection, items: next },
                          });
                        }}
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className={LABEL_CLASS}>Challenge</label>
                        <textarea
                          rows={2}
                          value={proj.challenge}
                          onChange={(e) => {
                            const next = [...draft.projectsSection.items];
                            next[idx] = { ...proj, challenge: e.target.value };
                            setDraft({
                              ...draft,
                              projectsSection: { ...draft.projectsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Solution</label>
                        <textarea
                          rows={2}
                          value={proj.solution}
                          onChange={(e) => {
                            const next = [...draft.projectsSection.items];
                            next[idx] = { ...proj, solution: e.target.value };
                            setDraft({
                              ...draft,
                              projectsSection: { ...draft.projectsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Outcome</label>
                        <textarea
                          rows={2}
                          value={proj.outcome}
                          onChange={(e) => {
                            const next = [...draft.projectsSection.items];
                            next[idx] = { ...proj, outcome: e.target.value };
                            setDraft({
                              ...draft,
                              projectsSection: { ...draft.projectsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={LABEL_CLASS}>Live Demo URL</label>
                        <input
                          type="url"
                          value={proj.liveUrl}
                          onChange={(e) => {
                            const next = [...draft.projectsSection.items];
                            next[idx] = { ...proj, liveUrl: e.target.value };
                            setDraft({
                              ...draft,
                              projectsSection: { ...draft.projectsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Repository URL</label>
                        <input
                          type="url"
                          value={proj.repoUrl}
                          onChange={(e) => {
                            const next = [...draft.projectsSection.items];
                            next[idx] = { ...proj, repoUrl: e.target.value };
                            setDraft({
                              ...draft,
                              projectsSection: { ...draft.projectsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BLOG POSTS TAB */}
          {activeTab === 'posts' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-white/8 bg-[#121620] p-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Section Kicker</label>
                  <input
                    type="text"
                    value={draft.postsSection.kicker}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        postsSection: { ...draft.postsSection, kicker: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Section Heading</label>
                  <input
                    type="text"
                    value={draft.postsSection.heading}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        postsSection: { ...draft.postsSection, heading: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">
                  Posts &amp; Articles ({draft.postsSection.items.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const post: PostItem = {
                      id: `post-${Date.now()}`,
                      title: 'New Engineering Article',
                      category: 'Full-Stack',
                      publishedAt: 'December 2026',
                      readTime: '4 min read',
                      excerpt: 'Concise overview of what readers will learn.',
                      content: 'Write your full article paragraphs here.',
                      coverImageUrl: '',
                      published: true,
                    };
                    setDraft({
                      ...draft,
                      postsSection: {
                        ...draft.postsSection,
                        items: [post, ...draft.postsSection.items],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-[#0B0D12]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Post</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.postsSection.items.map((post, idx) => (
                  <div key={post.id} className="rounded-2xl border border-white/8 bg-[#121620] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-display text-base font-semibold text-amber-400">
                        {post.title || 'Untitled Post'}
                      </span>
                      <div className="flex items-center gap-4">
                        <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                          <input
                            type="checkbox"
                            checked={post.published}
                            onChange={(e) => {
                              const next = [...draft.postsSection.items];
                              next[idx] = { ...post, published: e.target.checked };
                              setDraft({
                                ...draft,
                                postsSection: { ...draft.postsSection, items: next },
                              });
                            }}
                            className="accent-amber-500"
                          />
                          <span>Published</span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              postsSection: {
                                ...draft.postsSection,
                                items: draft.postsSection.items.filter((x) => x.id !== post.id),
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-4">
                      <div className="sm:col-span-2">
                        <label className={LABEL_CLASS}>Post Title</label>
                        <input
                          type="text"
                          value={post.title}
                          onChange={(e) => {
                            const next = [...draft.postsSection.items];
                            next[idx] = { ...post, title: e.target.value };
                            setDraft({
                              ...draft,
                              postsSection: { ...draft.postsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Category</label>
                        <input
                          type="text"
                          value={post.category}
                          onChange={(e) => {
                            const next = [...draft.postsSection.items];
                            next[idx] = { ...post, category: e.target.value };
                            setDraft({
                              ...draft,
                              postsSection: { ...draft.postsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Date &amp; Read Time</label>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={post.publishedAt}
                            onChange={(e) => {
                              const next = [...draft.postsSection.items];
                              next[idx] = { ...post, publishedAt: e.target.value };
                              setDraft({
                                ...draft,
                                postsSection: { ...draft.postsSection, items: next },
                              });
                            }}
                            className={INPUT_CLASS}
                          />
                          <input
                            type="text"
                            value={post.readTime}
                            onChange={(e) => {
                              const next = [...draft.postsSection.items];
                              next[idx] = { ...post, readTime: e.target.value };
                              setDraft({
                                ...draft,
                                postsSection: { ...draft.postsSection, items: next },
                              });
                            }}
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>
                    </div>

                    <ImageUploadField
                      label="Cover Image (optional)"
                      value={post.coverImageUrl}
                      onChange={(val) => {
                        const next = [...draft.postsSection.items];
                        next[idx] = { ...post, coverImageUrl: val };
                        setDraft({
                          ...draft,
                          postsSection: { ...draft.postsSection, items: next },
                        });
                      }}
                    />

                    <div>
                      <label className={LABEL_CLASS}>Excerpt</label>
                      <textarea
                        rows={2}
                        value={post.excerpt}
                        onChange={(e) => {
                          const next = [...draft.postsSection.items];
                          next[idx] = { ...post, excerpt: e.target.value };
                          setDraft({
                            ...draft,
                            postsSection: { ...draft.postsSection, items: next },
                          });
                        }}
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Full Article Body (separate paragraphs with blank line)</label>
                      <textarea
                        rows={5}
                        value={post.content}
                        onChange={(e) => {
                          const next = [...draft.postsSection.items];
                          next[idx] = { ...post, content: e.target.value };
                          setDraft({
                            ...draft,
                            postsSection: { ...draft.postsSection, items: next },
                          });
                        }}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TESTIMONIALS TAB */}
          {activeTab === 'testimonials' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-white/8 bg-[#121620] p-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Section Kicker</label>
                  <input
                    type="text"
                    value={draft.testimonialsSection.kicker}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        testimonialsSection: {
                          ...draft.testimonialsSection,
                          kicker: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Section Heading</label>
                  <input
                    type="text"
                    value={draft.testimonialsSection.heading}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        testimonialsSection: {
                          ...draft.testimonialsSection,
                          heading: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">
                  Client Testimonials ({draft.testimonialsSection.items.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const item: TestimonialItem = {
                      id: `test-${Date.now()}`,
                      name: 'New Client',
                      role: 'Founder',
                      company: 'Company Ltd.',
                      quote: 'Great engineering work delivered smoothly and ahead of schedule.',
                      rating: 5,
                      initials: 'NC',
                      avatarHue: 'from-amber-500/30 to-orange-600/20',
                      avatarImageUrl: '',
                    };
                    setDraft({
                      ...draft,
                      testimonialsSection: {
                        ...draft.testimonialsSection,
                        items: [item, ...draft.testimonialsSection.items],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-[#0B0D12]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Testimonial</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.testimonialsSection.items.map((item, idx) => (
                  <div key={item.id} className="rounded-2xl border border-white/8 bg-[#121620] p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-amber-400">
                        {item.name} ({item.company})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            testimonialsSection: {
                              ...draft.testimonialsSection,
                              items: draft.testimonialsSection.items.filter((x) => x.id !== item.id),
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-4">
                      <div>
                        <label className={LABEL_CLASS}>Client Name</label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => {
                            const next = [...draft.testimonialsSection.items];
                            next[idx] = { ...item, name: e.target.value };
                            setDraft({
                              ...draft,
                              testimonialsSection: { ...draft.testimonialsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Role</label>
                        <input
                          type="text"
                          value={item.role}
                          onChange={(e) => {
                            const next = [...draft.testimonialsSection.items];
                            next[idx] = { ...item, role: e.target.value };
                            setDraft({
                              ...draft,
                              testimonialsSection: { ...draft.testimonialsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Company</label>
                        <input
                          type="text"
                          value={item.company}
                          onChange={(e) => {
                            const next = [...draft.testimonialsSection.items];
                            next[idx] = { ...item, company: e.target.value };
                            setDraft({
                              ...draft,
                              testimonialsSection: { ...draft.testimonialsSection, items: next },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Rating (1-5)</label>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            min={1}
                            max={5}
                            value={item.rating}
                            onChange={(e) => {
                              const next = [...draft.testimonialsSection.items];
                              next[idx] = {
                                ...item,
                                rating: Math.max(1, Math.min(5, Number(e.target.value) || 5)),
                              };
                              setDraft({
                                ...draft,
                                testimonialsSection: { ...draft.testimonialsSection, items: next },
                              });
                            }}
                            className={INPUT_CLASS}
                          />
                          <input
                            type="text"
                            maxLength={3}
                            value={item.initials}
                            onChange={(e) => {
                              const next = [...draft.testimonialsSection.items];
                              next[idx] = { ...item, initials: e.target.value };
                              setDraft({
                                ...draft,
                                testimonialsSection: { ...draft.testimonialsSection, items: next },
                              });
                            }}
                            placeholder="SJ"
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>
                    </div>

                    <ImageUploadField
                      label="Client Avatar Photo (optional)"
                      value={item.avatarImageUrl}
                      onChange={(val) => {
                        const next = [...draft.testimonialsSection.items];
                        next[idx] = { ...item, avatarImageUrl: val };
                        setDraft({
                          ...draft,
                          testimonialsSection: { ...draft.testimonialsSection, items: next },
                        });
                      }}
                    />

                    <div>
                      <label className={LABEL_CLASS}>Client Quote</label>
                      <textarea
                        rows={2}
                        value={item.quote}
                        onChange={(e) => {
                          const next = [...draft.testimonialsSection.items];
                          next[idx] = { ...item, quote: e.target.value };
                          setDraft({
                            ...draft,
                            testimonialsSection: { ...draft.testimonialsSection, items: next },
                          });
                        }}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CONTACT INFO TAB */}
          {activeTab === 'contact' && (
            <div className="rounded-2xl border border-white/8 bg-[#121620] p-6 space-y-5">
              <h2 className="font-display text-lg font-semibold text-white">Contact Section &amp; Form Options</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Section Kicker</label>
                  <input
                    type="text"
                    value={draft.contact.kicker}
                    onChange={(e) =>
                      setDraft({ ...draft, contact: { ...draft.contact, kicker: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Headline</label>
                  <input
                    type="text"
                    value={draft.contact.headline}
                    onChange={(e) =>
                      setDraft({ ...draft, contact: { ...draft.contact, headline: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Intro Description</label>
                <textarea
                  rows={2}
                  value={draft.contact.description}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      contact: { ...draft.contact, description: e.target.value },
                    })
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Contact Email</label>
                  <input
                    type="email"
                    value={draft.contact.email}
                    onChange={(e) =>
                      setDraft({ ...draft, contact: { ...draft.contact, email: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Phone Number</label>
                  <input
                    type="text"
                    value={draft.contact.phone}
                    onChange={(e) =>
                      setDraft({ ...draft, contact: { ...draft.contact, phone: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Location</label>
                  <input
                    type="text"
                    value={draft.contact.location}
                    onChange={(e) =>
                      setDraft({ ...draft, contact: { ...draft.contact, location: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Response Time</label>
                  <input
                    type="text"
                    value={draft.contact.responseTime}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: { ...draft.contact, responseTime: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Project Type Dropdown Options (comma-separated)</label>
                  <input
                    type="text"
                    value={draft.contact.projectTypes.join(', ')}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: {
                          ...draft.contact,
                          projectTypes: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Budget Dropdown Options (comma-separated)</label>
                  <input
                    type="text"
                    value={draft.contact.budgetRanges.join(', ')}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: {
                          ...draft.contact,
                          budgetRanges: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {/* INQUIRIES INBOX TAB */}
          {activeTab === 'inquiries' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 rounded-xl border border-white/8 bg-[#121620] p-1">
                  {(['all', 'new', 'read', 'replied'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setInquiryFilter(status)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                        inquiryFilter === status
                          ? 'bg-amber-500 text-[#0B0D12] font-semibold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={loadInquiries}
                  className="rounded-lg border border-white/12 bg-[#121620] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
                >
                  Refresh Inbox
                </button>
              </div>

              {inquiriesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-24 rounded-2xl bg-white/5 animate-pulse" />
                  ))}
                </div>
              ) : filteredInquiries.length === 0 ? (
                <div className="rounded-2xl border border-white/8 bg-[#121620] p-10 text-center space-y-2">
                  <Inbox className="mx-auto h-7 w-7 text-slate-500" />
                  <div className="text-sm font-semibold text-white">No inquiries in this view</div>
                  <p className="text-xs text-slate-400">
                    Submissions from the website contact form will appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredInquiries.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-white/8 bg-[#121620] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white">{item.name}</span>
                            <span className="text-xs text-slate-400">· {item.email}</span>
                          </div>
                          <div className="mt-1 text-xs text-slate-400">
                            <span>{item.projectType}</span>
                            <span className="mx-1.5">·</span>
                            <span>{item.budgetRange}</span>
                            <span className="mx-1.5">·</span>
                            <span className="font-mono-num">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={item.status}
                            onChange={(e) =>
                              handleInquiryStatus(
                                item.id,
                                e.target.value as InquiryItem['status'],
                              )
                            }
                            className="rounded-lg border border-white/10 bg-[#0B0D12] px-2.5 py-1.5 text-xs text-slate-200"
                          >
                            <option value="new">New</option>
                            <option value="read">Read</option>
                            <option value="replied">Replied</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleDeleteInquiry(item.id)}
                            aria-label="Delete inquiry"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/25 text-rose-400 hover:bg-rose-500/15"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="rounded-xl border border-white/6 bg-[#0B0D12] p-3.5 text-sm text-slate-300 leading-relaxed">
                        {item.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ACCOUNT SECURITY TAB */}
          {activeTab === 'security' && (
            <div className="rounded-2xl border border-white/8 bg-[#121620] p-6 max-w-lg space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-semibold text-white">Account Security</h2>
                <p className="text-xs text-slate-400">
                  Manage your administrator login credentials.
                </p>
              </div>

              {session.envControlled ? (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200 leading-relaxed">
                  Admin credentials are currently managed via environment secrets (ADMIN_USERNAME and ADMIN_PASSWORD). Update them in your project Secrets panel to rotate access.
                </div>
              ) : (
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label className={LABEL_CLASS}>Admin Username</label>
                    <input
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Current Password</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>New Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>

                  {securityMessage && (
                    <div
                      className={`flex items-center gap-2 text-xs font-medium ${
                        securityMessage.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {securityMessage.type === 'success' && <Check className="h-3.5 w-3.5" />}
                      <span>{securityMessage.text}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-2.5 text-xs font-bold text-[#0B0D12]"
                  >
                    <span>Update Admin Credentials</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
