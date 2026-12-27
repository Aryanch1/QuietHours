import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import { addDaysISO, todayISO } from './quiet';
import type { BlockInput, HistoryEntry, QuietBlock } from './types';

const HISTORY_KEY = 'quiethours:history:v1';
const BLOCKS_KEY = 'quiethours:blocks:v1';
const HISTORY_LIMIT = 40;
const BLOCKS_LIMIT = 200;

/** Three seeded DEMO blocks, clearly labelled and removable. */
export function demoBlocks(): QuietBlock[] {
  const now = Date.now();
  const today = todayISO(now);
  const mk = (n: number, rest: Omit<QuietBlock, 'id' | 'demo' | 'savedAt'>): QuietBlock => ({
    ...rest, id: 'demo-' + n, demo: true, savedAt: now,
  });
  return [
    mk(1, { title: 'Demo: dinner without phones', dateISO: today, startMinutes: 20 * 60, durationMin: 60, members: ['Demo Alex', 'Demo Sam'], ritual: 'Tea and a card game', done: false, completedAt: null }),
    mk(2, { title: 'Demo: reading hour', dateISO: addDaysISO(today, 1) ?? today, startMinutes: 21 * 60, durationMin: 45, members: ['Demo Alex'], ritual: 'Read aloud, one chapter', done: false, completedAt: null }),
    mk(3, { title: 'Demo: Sunday board game', dateISO: addDaysISO(today, -1) ?? today, startMinutes: 19 * 60, durationMin: 90, members: ['Demo Alex', 'Demo Sam', 'Demo Jo'], ritual: 'Board game, loser washes up', done: true, completedAt: now - 86400000 }),
  ];
}

export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface AppState {
  history: HistoryEntry[]; blocks: QuietBlock[]; demoActive: boolean;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  addBlock: (input: BlockInput) => QuietBlock; updateBlock: (id: string, patch: Partial<BlockInput>) => void;
  deleteBlock: (id: string) => void; clearDemo: () => void; loadDemo: () => void;
  completeBlock: (id: string) => void; reopenBlock: (id: string) => void;
  recordHistory: (title: string, kind: HistoryEntry['kind'], detail?: string | null) => void;
  clearHistory: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  // Blocks persist on device (and under users/{uid} once Firebase
  // is configured). Form and coach selections are per visit and start fresh.
  const [blocks, setBlocks] = useState<QuietBlock[]>(() => demoBlocks());
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [hRaw, gRaw] = await Promise.all([
      AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(BLOCKS_KEY),
    ]);
    setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []);
    const saved = loadJson<QuietBlock[]>(gRaw);
    if (saved) setBlocks(saved);
    loadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(BLOCKS_KEY, JSON.stringify(blocks)).catch(() => undefined); }, [blocks]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const recordHistory = useCallback((title: string, kind: HistoryEntry['kind'], detail: string | null = null) => {
    setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, kind, detail }, ...prev].slice(0, HISTORY_LIMIT));
  }, []);
  const addBlock = useCallback((input: BlockInput): QuietBlock => {
    const block: QuietBlock = { ...input, id: uid('b'), savedAt: Date.now(), done: false, completedAt: null };
    setBlocks((prev) => [block, ...prev].slice(0, BLOCKS_LIMIT));
    return block;
  }, []);
  const updateBlock = useCallback((id: string, patch: Partial<BlockInput>) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }, []);
  const deleteBlock = useCallback((id: string) => { setBlocks((prev) => prev.filter((b) => b.id !== id)); }, []);
  const completeBlock = useCallback((id: string) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, done: true, completedAt: Date.now() } : b)));
  }, []);
  const reopenBlock = useCallback((id: string) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, done: false, completedAt: null } : b)));
  }, []);
  const clearDemo = useCallback(() => { setBlocks((prev) => prev.filter((b) => !b.demo)); }, []);
  const loadDemo = useCallback(() => {
    setBlocks((prev) => [...demoBlocks(), ...prev.filter((b) => !b.demo)]);
  }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const demoActive = blocks.some((b) => b.demo);
  const value: AppState = useMemo(() => ({ history, blocks, demoActive, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, addBlock, updateBlock, deleteBlock, completeBlock, reopenBlock, clearDemo, loadDemo, recordHistory, clearHistory }), [history, blocks, demoActive, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, addBlock, updateBlock, deleteBlock, completeBlock, reopenBlock, clearDemo, loadDemo, recordHistory, clearHistory]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
