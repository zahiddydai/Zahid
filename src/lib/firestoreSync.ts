import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_SITE_CONTENT } from '../types/cms';
import type { InquiryItem, SiteContent } from '../types/cms';
import {
  buildFirestoreErrorInfo,
  db,
  isOfflineError,
  isPermissionDeniedError,
  OperationType,
} from './firebase';

export const SITE_CONFIG_COLLECTION = 'siteConfig';
export const INQUIRIES_COLLECTION = 'inquiries';

export type SiteSectionKey = keyof SiteContent;

export const SITE_SECTION_KEYS: SiteSectionKey[] = [
  'brand',
  'hero',
  'about',
  'servicesSection',
  'skillsSection',
  'projectsSection',
  'postsSection',
  'testimonialsSection',
  'contact',
];

export type FirebaseSyncState =
  | 'connecting'
  | 'synced'
  | 'empty'
  | 'permission-denied'
  | 'offline'
  | 'error';

export interface FirebaseSyncStatus {
  state: FirebaseSyncState;
  message: string;
  lastSyncedAt: string | null;
}

function sanitizeImageDataUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\/[^\s"'<>]+$/i.test(trimmed)) return trimmed;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    // Guard against oversized inline images breaching Firestore's 1 MB document limit.
    return trimmed.length <= 450_000 ? trimmed : '';
  }
  return '';
}

function prepareSectionPayload<K extends SiteSectionKey>(
  key: K,
  value: SiteContent[K],
): Record<string, unknown> {
  if (key === 'brand') {
    const b = value as SiteContent['brand'];
    return {
      ...b,
      logoImageUrl: sanitizeImageDataUrl(b.logoImageUrl),
      updatedAt: serverTimestamp(),
    };
  }
  if (key === 'hero') {
    const h = value as SiteContent['hero'];
    return {
      ...h,
      portraitImageUrl: sanitizeImageDataUrl(h.portraitImageUrl),
      updatedAt: serverTimestamp(),
    };
  }
  if (key === 'projectsSection') {
    const ps = value as SiteContent['projectsSection'];
    return {
      ...ps,
      items: ps.items.map((item) => ({
        ...item,
        thumbnailImageUrl: sanitizeImageDataUrl(item.thumbnailImageUrl),
      })),
      updatedAt: serverTimestamp(),
    };
  }
  if (key === 'postsSection') {
    const posts = value as SiteContent['postsSection'];
    return {
      ...posts,
      items: posts.items.map((item) => ({
        ...item,
        coverImageUrl: sanitizeImageDataUrl(item.coverImageUrl),
      })),
      updatedAt: serverTimestamp(),
    };
  }
  if (key === 'testimonialsSection') {
    const ts = value as SiteContent['testimonialsSection'];
    return {
      ...ts,
      items: ts.items.map((item) => ({
        ...item,
        avatarImageUrl: sanitizeImageDataUrl(item.avatarImageUrl),
      })),
      updatedAt: serverTimestamp(),
    };
  }
  return {
    ...(value as unknown as Record<string, unknown>),
    updatedAt: serverTimestamp(),
  };
}

function stripMetadata<T>(raw: Record<string, unknown>): T {
  const copy = { ...raw };
  delete copy.updatedAt;
  return copy as T;
}

function mergeSiteContentFromDocs(docs: { id: string; data: Record<string, unknown> }[]): {
  merged: SiteContent;
  foundCount: number;
} {
  const merged: SiteContent = {
    brand: { ...DEFAULT_SITE_CONTENT.brand },
    hero: { ...DEFAULT_SITE_CONTENT.hero },
    about: { ...DEFAULT_SITE_CONTENT.about },
    servicesSection: { ...DEFAULT_SITE_CONTENT.servicesSection },
    skillsSection: { ...DEFAULT_SITE_CONTENT.skillsSection },
    projectsSection: { ...DEFAULT_SITE_CONTENT.projectsSection },
    postsSection: { ...DEFAULT_SITE_CONTENT.postsSection },
    testimonialsSection: { ...DEFAULT_SITE_CONTENT.testimonialsSection },
    contact: { ...DEFAULT_SITE_CONTENT.contact },
  };

  let foundCount = 0;

  for (const entry of docs) {
    if (SITE_SECTION_KEYS.includes(entry.id as SiteSectionKey)) {
      const key = entry.id as SiteSectionKey;
      const clean = stripMetadata<Record<string, unknown>>(entry.data);
      if (clean && Object.keys(clean).length > 0) {
        (merged as unknown as Record<string, unknown>)[key] = {
          ...(merged[key] as unknown as Record<string, unknown>),
          ...clean,
        };
        foundCount += 1;
      }
    }
  }

  return { merged, foundCount };
}

function classifyError(error: unknown): { state: FirebaseSyncState; message: string } {
  if (isPermissionDeniedError(error)) {
    return {
      state: 'permission-denied',
      message:
        'Firestore access denied. Update your Firestore Security Rules in Firebase Console for project zahidprotfolio.',
    };
  }
  if (isOfflineError(error)) {
    return {
      state: 'offline',
      message: 'Unable to reach Firebase Firestore right now. Check your connection or database status.',
    };
  }
  const rawMessage = error instanceof Error ? error.message : String(error);
  return {
    state: 'error',
    message: rawMessage || 'Unexpected Firebase sync error.',
  };
}

export function subscribeToSiteContent(
  onData: (content: SiteContent, hasRemoteDocs: boolean) => void,
  onStatus?: (status: FirebaseSyncStatus) => void,
): () => void {
  onStatus?.({
    state: 'connecting',
    message: 'Connecting to Firebase Firestore...',
    lastSyncedAt: null,
  });

  const q = query(collection(db, SITE_CONFIG_COLLECTION), limit(20));

  return onSnapshot(
    q,
    (snapshot) => {
      const docs = snapshot.docs.map((d) => ({
        id: d.id,
        data: d.data() as Record<string, unknown>,
      }));
      const { merged, foundCount } = mergeSiteContentFromDocs(docs);

      if (foundCount > 0) {
        onData(merged, true);
        onStatus?.({
          state: 'synced',
          message: `Synced with Firestore (${foundCount}/${SITE_SECTION_KEYS.length} sections live).`,
          lastSyncedAt: new Date().toISOString(),
        });
      } else {
        onData(merged, false);
        onStatus?.({
          state: 'empty',
          message: 'Connected to Firebase. Click "Sync to Firebase" to publish your site sections.',
          lastSyncedAt: new Date().toISOString(),
        });
      }
    },
    (error) => {
      const info = buildFirestoreErrorInfo(error, OperationType.LIST, SITE_CONFIG_COLLECTION);
      console.error('Firestore Error: ', JSON.stringify(info));
      const classified = classifyError(error);
      onStatus?.({
        state: classified.state,
        message: classified.message,
        lastSyncedAt: null,
      });
    },
  );
}

export async function saveSiteContentToFirestore(
  nextContent: SiteContent,
  previousContent?: SiteContent,
): Promise<{ ok: boolean; writtenSections: number; status: FirebaseSyncStatus }> {
  const changedKeys = previousContent
    ? SITE_SECTION_KEYS.filter(
        (key) => JSON.stringify(nextContent[key]) !== JSON.stringify(previousContent[key]),
      )
    : SITE_SECTION_KEYS;

  if (changedKeys.length === 0) {
    return {
      ok: true,
      writtenSections: 0,
      status: {
        state: 'synced',
        message: 'No changed sections to write.',
        lastSyncedAt: new Date().toISOString(),
      },
    };
  }

  try {
    const batch = writeBatch(db);
    for (const key of changedKeys) {
      const ref = doc(db, SITE_CONFIG_COLLECTION, key);
      batch.set(ref, prepareSectionPayload(key, nextContent[key]));
    }
    await batch.commit();

    return {
      ok: true,
      writtenSections: changedKeys.length,
      status: {
        state: 'synced',
        message: `Synced ${changedKeys.length} updated section${changedKeys.length === 1 ? '' : 's'} to Firebase.`,
        lastSyncedAt: new Date().toISOString(),
      },
    };
  } catch (error) {
    const info = buildFirestoreErrorInfo(error, OperationType.WRITE, SITE_CONFIG_COLLECTION);
    console.error('Firestore Error: ', JSON.stringify(info));
    const classified = classifyError(error);
    return {
      ok: false,
      writtenSections: 0,
      status: {
        state: classified.state,
        message: classified.message,
        lastSyncedAt: null,
      },
    };
  }
}

export async function pushFullSiteContentToFirestore(
  content: SiteContent,
): Promise<{ ok: boolean; status: FirebaseSyncStatus }> {
  const result = await saveSiteContentToFirestore(content);
  return { ok: result.ok, status: result.status };
}

export async function submitInquiryToFirestore(
  inquiry: Omit<InquiryItem, 'status' | 'createdAt'> & { id?: string },
): Promise<{ ok: boolean; id: string; error?: string }> {
  const id = inquiry.id || `inq-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `${INQUIRIES_COLLECTION}/${id}`;
  try {
    await setDoc(doc(db, INQUIRIES_COLLECTION, id), {
      id,
      name: inquiry.name.trim().slice(0, 100),
      email: inquiry.email.trim().slice(0, 140),
      projectType: (inquiry.projectType || 'General Inquiry').trim().slice(0, 80),
      budgetRange: (inquiry.budgetRange || 'Unspecified').trim().slice(0, 80),
      message: inquiry.message.trim().slice(0, 2000),
      status: 'new',
      createdAt: new Date().toISOString(),
    });
    return { ok: true, id };
  } catch (error) {
    const info = buildFirestoreErrorInfo(error, OperationType.CREATE, path);
    console.error('Firestore Error: ', JSON.stringify(info));
    const classified = classifyError(error);
    return { ok: false, id, error: classified.message };
  }
}

export async function loadInquiriesFromFirestore(): Promise<{
  ok: boolean;
  items: InquiryItem[];
  error?: string;
}> {
  try {
    const q = query(collection(db, INQUIRIES_COLLECTION), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs
      .map((d) => {
        const data = d.data() as Partial<InquiryItem>;
        return {
          id: data.id || d.id,
          name: String(data.name ?? 'Visitor'),
          email: String(data.email ?? ''),
          projectType: String(data.projectType ?? 'General Inquiry'),
          budgetRange: String(data.budgetRange ?? 'Unspecified'),
          message: String(data.message ?? ''),
          status:
            data.status === 'new' || data.status === 'read' || data.status === 'replied'
              ? data.status
              : 'new',
          createdAt: String(data.createdAt ?? new Date().toISOString()),
        } satisfies InquiryItem;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return { ok: true, items };
  } catch (error) {
    const info = buildFirestoreErrorInfo(error, OperationType.LIST, INQUIRIES_COLLECTION);
    console.error('Firestore Error: ', JSON.stringify(info));
    const classified = classifyError(error);
    return { ok: false, items: [], error: classified.message };
  }
}

export async function updateInquiryStatusInFirestore(
  id: string,
  status: InquiryItem['status'],
): Promise<boolean> {
  const path = `${INQUIRIES_COLLECTION}/${id}`;
  try {
    await updateDoc(doc(db, INQUIRIES_COLLECTION, id), { status });
    return true;
  } catch (error) {
    const info = buildFirestoreErrorInfo(error, OperationType.UPDATE, path);
    console.error('Firestore Error: ', JSON.stringify(info));
    return false;
  }
}

export async function deleteInquiryFromFirestore(id: string): Promise<boolean> {
  const path = `${INQUIRIES_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, INQUIRIES_COLLECTION, id));
    return true;
  } catch (error) {
    const info = buildFirestoreErrorInfo(error, OperationType.DELETE, path);
    console.error('Firestore Error: ', JSON.stringify(info));
    return false;
  }
}
