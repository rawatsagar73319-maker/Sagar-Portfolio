import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';

export type ModelTier = 'fast' | 'general' | 'complex' | 'deep';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface PersistedChatMessage {
  role: 'user' | 'model';
  text: string;
  modeLabel?: string;
  modelUsed?: string;
  sources?: GroundingSource[];
}

export interface SavedChatSession {
  sessionId: string;
  ownerId: string;
  title: string;
  modeId: string;
  modelTier: ModelTier;
  messages: PersistedChatMessage[];
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

const VALID_MODES = new Set([
  'content',
  'presentation',
  'research',
  'design',
  'development',
  'business',
  'data',
  'prompt_engineering',
]);

const VALID_TIERS = new Set<ModelTier>(['fast', 'general', 'complex', 'deep']);

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned || `sess-${Date.now()}`;
}

export async function syncUserProfile(user: User): Promise<void> {
  if (!user.uid || !user.emailVerified) return;

  const userPath = `users/${user.uid}`;
  const privatePath = `users/${user.uid}/private/info`;

  const displayName = (user.displayName || user.email?.split('@')[0] || 'Creator').slice(0, 120);
  const photoURL = user.photoURL ? user.photoURL.slice(0, 512) : undefined;

  try {
    const profilePayload: Record<string, unknown> = {
      uid: user.uid,
      displayName,
      updatedAt: serverTimestamp(),
    };
    if (photoURL) {
      profilePayload.photoURL = photoURL;
    }

    const userRef = doc(db, 'users', user.uid);
    const existingSnap = await getDoc(userRef);
    if (existingSnap.exists()) {
      const updatePayload: Record<string, unknown> = {
        displayName,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) {
        updatePayload.photoURL = photoURL;
      }
      await updateDoc(userRef, updatePayload);
    } else {
      await setDoc(userRef, profilePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  if (user.email) {
    try {
      const privateRef = doc(db, 'users', user.uid, 'private', 'info');
      const existingPrivate = await getDoc(privateRef);
      if (existingPrivate.exists()) {
        await updateDoc(privateRef, {
          email: user.email.slice(0, 254),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(privateRef, {
          uid: user.uid,
          email: user.email.slice(0, 254),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, privatePath);
    }
  }
}

export async function saveChatSession(params: {
  uid: string;
  sessionId: string;
  title: string;
  modeId: string;
  modelTier: ModelTier;
  messages: PersistedChatMessage[];
  isNew: boolean;
}): Promise<void> {
  const safeUid = sanitizeId(params.uid);
  const safeSessionId = sanitizeId(params.sessionId);
  const path = `users/${safeUid}/chats/${safeSessionId}`;

  const safeModeId = VALID_MODES.has(params.modeId) ? params.modeId : 'content';
  const safeTier: ModelTier = VALID_TIERS.has(params.modelTier) ? params.modelTier : 'general';
  const safeTitle = (params.title.trim() || 'AI Studio Session').slice(0, 160);
  const boundedMessages = params.messages.slice(-40).map((m) => ({
    role: m.role === 'model' ? 'model' : 'user',
    text: m.text.slice(0, 16000),
    ...(m.modeLabel ? { modeLabel: m.modeLabel.slice(0, 60) } : {}),
    ...(m.modelUsed ? { modelUsed: m.modelUsed.slice(0, 48) } : {}),
    ...(m.sources && m.sources.length > 0
      ? {
          sources: m.sources.slice(0, 8).map((s) => ({
            title: s.title.slice(0, 160),
            uri: s.uri.slice(0, 512),
          })),
        }
      : {}),
  }));

  try {
    const ref = doc(db, 'users', safeUid, 'chats', safeSessionId);
    if (params.isNew) {
      await setDoc(ref, {
        sessionId: safeSessionId,
        ownerId: safeUid,
        title: safeTitle,
        modeId: safeModeId,
        modelTier: safeTier,
        messages: boundedMessages,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        title: safeTitle,
        modeId: safeModeId,
        modelTier: safeTier,
        messages: boundedMessages,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      params.isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function listUserChatSessions(uid: string): Promise<SavedChatSession[]> {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}/chats`;
  try {
    const q = query(
      collection(db, 'users', safeUid, 'chats'),
      where('ownerId', '==', safeUid),
      orderBy('updatedAt', 'desc'),
      limit(12)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SavedChatSession);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteChatSession(uid: string, sessionId: string): Promise<void> {
  const safeUid = sanitizeId(uid);
  const safeSessionId = sanitizeId(sessionId);
  const path = `users/${safeUid}/chats/${safeSessionId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'chats', safeSessionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitInquiryRecord(params: {
  uid: string;
  name: string;
  email: string;
  topic: string;
  services: string[];
  message: string;
}): Promise<string> {
  const inquiryId = sanitizeId(`inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const path = `inquiries/${inquiryId}`;

  const payload: Record<string, unknown> = {
    inquiryId,
    ownerId: params.uid,
    name: params.name.trim().slice(0, 120),
    email: params.email.trim().slice(0, 254),
    services: params.services.slice(0, 8).map((s) => s.slice(0, 60)),
    message: params.message.trim().slice(0, 4000),
    status: 'submitted',
    createdAt: serverTimestamp(),
  };

  if (params.topic.trim()) {
    payload.topic = params.topic.trim().slice(0, 160);
  }

  try {
    await setDoc(doc(db, 'inquiries', inquiryId), payload);
    return inquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
