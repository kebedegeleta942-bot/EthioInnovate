import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  clampString,
  sanitizeSkills,
} from '../lib/validation';
import {
  SEED_CHALLENGES,
  SEED_INNOVATIONS,
  SEED_MILESTONES,
  SEED_PROGRAMS,
  SEED_RESOURCES,
} from '../data/seedData';
import type {
  Challenge,
  Evaluation,
  Innovation,
  KnowledgeResource,
  Milestone,
  Partnership,
  Program,
  StakeholderType,
  UserProfile,
} from '../types/ethioinnovate';

interface PlatformContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  userProfile: UserProfile | null;
  profileLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  saveUserProfile: (data: {
    displayName: string;
    stakeholderType: StakeholderType;
    organization: string;
    region: string;
    bio: string;
    skills: string[];
    hetriilAffiliated: boolean;
  }) => Promise<void>;

  challenges: Challenge[];
  pendingChallenges: Challenge[];
  innovations: Innovation[];
  myInnovations: Innovation[];
  evaluations: Evaluation[];
  programs: Program[];
  milestones: Milestone[];
  partnerships: Partnership[];
  resources: KnowledgeResource[];
  allUsers: UserProfile[];
  hasLiveDatabaseRecords: boolean;
  loadingData: boolean;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminDocExists, setAdminDocExists] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [publicChallenges, setPublicChallenges] = useState<Challenge[]>([]);
  const [ownChallenges, setOwnChallenges] = useState<Challenge[]>([]);
  const [adminChallenges, setAdminChallenges] = useState<Challenge[]>([]);

  const [publicInnovations, setPublicInnovations] = useState<Innovation[]>([]);
  const [ownInnovations, setOwnInnovations] = useState<Innovation[]>([]);

  const [evaluatorEvals, setEvaluatorEvals] = useState<Evaluation[]>([]);
  const [authorEvals, setAuthorEvals] = useState<Evaluation[]>([]);
  const [adminEvals, setAdminEvals] = useState<Evaluation[]>([]);

  const [livePrograms, setLivePrograms] = useState<Program[]>([]);
  const [liveMilestones, setLiveMilestones] = useState<Milestone[]>([]);
  const [liveResources, setLiveResources] = useState<KnowledgeResource[]>([]);

  const [partnerShipsOut, setPartnerShipsOut] = useState<Partnership[]>([]);
  const [partnerShipsIn, setPartnerShipsIn] = useState<Partnership[]>([]);
  const [adminPartnerships, setAdminPartnerships] = useState<Partnership[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);

  const [loadingData, setLoadingData] = useState(true);

  const isBootstrappedAdmin =
    Boolean(user?.emailVerified) && user?.email === BOOTSTRAPPED_ADMIN_EMAIL;
  const isAdmin = isBootstrappedAdmin || adminDocExists;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setUserProfile(null);
        setAdminDocExists(false);
        setOwnChallenges([]);
        setOwnInnovations([]);
        setEvaluatorEvals([]);
        setAuthorEvals([]);
        setAdminEvals([]);
        setAdminChallenges([]);
        setPartnerShipsOut([]);
        setPartnerShipsIn([]);
        setAdminPartnerships([]);
        setAllUsers([]);
      }
    });
    return () => unsub();
  }, []);

  // Check /admins/{uid} and /users/{uid} when signed in
  useEffect(() => {
    if (!authReady || !user) return;
    setProfileLoading(true);

    const adminRef = doc(db, 'admins', user.uid);
    const unsubAdmin = onSnapshot(
      adminRef,
      (snap) => {
        setAdminDocExists(snap.exists());
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, `admins/${user.uid}`);
      }
    );

    const userRef = doc(db, 'users', user.uid);
    const unsubUser = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        } else {
          setUserProfile(null);
        }
        setProfileLoading(false);
      },
      (err) => {
        setProfileLoading(false);
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
      }
    );

    return () => {
      unsubAdmin();
      unsubUser();
    };
  }, [authReady, user]);

  // Public Firestore collections (safe query constraints matching firestore.rules)
  useEffect(() => {
    const qChallenges = query(
      collection(db, 'challenges'),
      where('approvalStatus', '==', 'approved')
    );
    const unsubChallenges = onSnapshot(
      qChallenges,
      (snap) => {
        setPublicChallenges(snap.docs.map((d) => d.data() as Challenge));
        setLoadingData(false);
      },
      (err) => {
        setLoadingData(false);
        handleFirestoreError(err, OperationType.LIST, 'challenges');
      }
    );

    const qInnovations = query(
      collection(db, 'innovations'),
      where('status', 'in', [
        'submitted',
        'under_evaluation',
        'selected',
        'in_development',
        'implemented',
      ])
    );
    const unsubInnovations = onSnapshot(
      qInnovations,
      (snap) => {
        setPublicInnovations(snap.docs.map((d) => d.data() as Innovation));
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'innovations');
      }
    );

    const qPrograms = query(
      collection(db, 'programs'),
      where('status', 'in', ['active', 'upcoming', 'completed'])
    );
    const unsubPrograms = onSnapshot(
      qPrograms,
      (snap) => {
        setLivePrograms(snap.docs.map((d) => d.data() as Program));
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'programs');
      }
    );

    const qMilestones = query(
      collection(db, 'milestones'),
      where('isPublic', '==', true)
    );
    const unsubMilestones = onSnapshot(
      qMilestones,
      (snap) => {
        setLiveMilestones(snap.docs.map((d) => d.data() as Milestone));
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'milestones');
      }
    );

    const qResources = query(
      collection(db, 'resources'),
      where('title', '>=', '')
    );
    const unsubResources = onSnapshot(
      qResources,
      (snap) => {
        setLiveResources(snap.docs.map((d) => d.data() as KnowledgeResource));
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'resources');
      }
    );

    return () => {
      unsubChallenges();
      unsubInnovations();
      unsubPrograms();
      unsubMilestones();
      unsubResources();
    };
  }, []);

  // User-scoped private & role-specific listeners
  useEffect(() => {
    if (!authReady || !user) return;

    const qOwnChallenges = query(
      collection(db, 'challenges'),
      where('ownerId', '==', user.uid)
    );
    const unsubOwnCh = onSnapshot(
      qOwnChallenges,
      (snap) => setOwnChallenges(snap.docs.map((d) => d.data() as Challenge)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'challenges/own')
    );

    const qOwnInnovations = query(
      collection(db, 'innovations'),
      where('authorId', '==', user.uid)
    );
    const unsubOwnInn = onSnapshot(
      qOwnInnovations,
      (snap) => setOwnInnovations(snap.docs.map((d) => d.data() as Innovation)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'innovations/own')
    );

    const qEvalByMe = query(
      collection(db, 'evaluations'),
      where('evaluatorId', '==', user.uid)
    );
    const unsubEvalMe = onSnapshot(
      qEvalByMe,
      (snap) => setEvaluatorEvals(snap.docs.map((d) => d.data() as Evaluation)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'evaluations/evaluator')
    );

    const qEvalForMe = query(
      collection(db, 'evaluations'),
      where('innovationAuthorId', '==', user.uid)
    );
    const unsubEvalAuthor = onSnapshot(
      qEvalForMe,
      (snap) => setAuthorEvals(snap.docs.map((d) => d.data() as Evaluation)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'evaluations/author')
    );

    const qPartnerOut = query(
      collection(db, 'partnerships'),
      where('partnerId', '==', user.uid)
    );
    const unsubPartnerOut = onSnapshot(
      qPartnerOut,
      (snap) => setPartnerShipsOut(snap.docs.map((d) => d.data() as Partnership)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'partnerships/partner')
    );

    const qPartnerIn = query(
      collection(db, 'partnerships'),
      where('innovationAuthorId', '==', user.uid)
    );
    const unsubPartnerIn = onSnapshot(
      qPartnerIn,
      (snap) => setPartnerShipsIn(snap.docs.map((d) => d.data() as Partnership)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'partnerships/author')
    );

    return () => {
      unsubOwnCh();
      unsubOwnInn();
      unsubEvalMe();
      unsubEvalAuthor();
      unsubPartnerOut();
      unsubPartnerIn();
    };
  }, [authReady, user]);

  // Admin-scoped full platform listeners
  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;

    const unsubAllCh = onSnapshot(
      collection(db, 'challenges'),
      (snap) => setAdminChallenges(snap.docs.map((d) => d.data() as Challenge)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'challenges/admin')
    );

    const unsubAllEval = onSnapshot(
      collection(db, 'evaluations'),
      (snap) => setAdminEvals(snap.docs.map((d) => d.data() as Evaluation)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'evaluations/admin')
    );

    const unsubAllPart = onSnapshot(
      collection(db, 'partnerships'),
      (snap) => setAdminPartnerships(snap.docs.map((d) => d.data() as Partnership)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'partnerships/admin')
    );

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => setAllUsers(snap.docs.map((d) => d.data() as UserProfile)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'users/admin')
    );

    return () => {
      unsubAllCh();
      unsubAllEval();
      unsubAllPart();
      unsubUsers();
    };
  }, [authReady, user, isAdmin]);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setAuthError(msg);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const saveUserProfile: PlatformContextValue['saveUserProfile'] = async (data) => {
    if (!user) return;
    const ref = doc(db, 'users', user.uid);
    const payload = {
      displayName: clampString(data.displayName || user.displayName || 'Ethiopian Innovator', 120),
      stakeholderType: data.stakeholderType,
      organization: clampString(data.organization, 160),
      region: clampString(data.region || 'Addis Ababa', 80),
      bio: clampString(data.bio, 1000),
      skills: sanitizeSkills(data.skills),
      hetriilAffiliated: Boolean(data.hetriilAffiliated),
      updatedAt: serverTimestamp(),
    };

    try {
      if (userProfile) {
        await updateDoc(ref, payload);
      } else {
        await setDoc(ref, {
          uid: user.uid,
          email: clampString(user.email || '', 180),
          verificationStatus: 'pending',
          createdAt: serverTimestamp(),
          ...payload,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
    }
  };

  const hasLiveDatabaseRecords =
    publicChallenges.length > 0 || publicInnovations.length > 0;

  const challenges = useMemo(() => {
    if (publicChallenges.length > 0) return publicChallenges;
    return SEED_CHALLENGES;
  }, [publicChallenges]);

  const pendingChallenges = useMemo(() => {
    const map = new Map<string, Challenge>();
    for (const ch of [...ownChallenges, ...adminChallenges]) {
      if (ch.approvalStatus !== 'approved') {
        map.set(ch.id, ch);
      }
    }
    return Array.from(map.values());
  }, [ownChallenges, adminChallenges]);

  const innovations = useMemo(() => {
    if (publicInnovations.length > 0) return publicInnovations;
    return SEED_INNOVATIONS;
  }, [publicInnovations]);

  const myInnovations = useMemo(() => ownInnovations, [ownInnovations]);

  const evaluations = useMemo(() => {
    const map = new Map<string, Evaluation>();
    for (const ev of [...evaluatorEvals, ...authorEvals, ...adminEvals]) {
      map.set(ev.id, ev);
    }
    return Array.from(map.values());
  }, [evaluatorEvals, authorEvals, adminEvals]);

  const programs = useMemo(() => {
    if (livePrograms.length > 0) return livePrograms;
    return SEED_PROGRAMS;
  }, [livePrograms]);

  const milestones = useMemo(() => {
    if (liveMilestones.length > 0) return liveMilestones;
    return SEED_MILESTONES;
  }, [liveMilestones]);

  const resources = useMemo(() => {
    if (liveResources.length > 0) return liveResources;
    return SEED_RESOURCES;
  }, [liveResources]);

  const partnerships = useMemo(() => {
    const map = new Map<string, Partnership>();
    for (const p of [...partnerShipsOut, ...partnerShipsIn, ...adminPartnerships]) {
      map.set(p.id, p);
    }
    return Array.from(map.values());
  }, [partnerShipsOut, partnerShipsIn, adminPartnerships]);

  const value: PlatformContextValue = {
    user,
    authReady,
    isAdmin,
    userProfile,
    profileLoading,
    authError,
    signInWithGoogle,
    signOutUser,
    saveUserProfile,
    challenges,
    pendingChallenges,
    innovations,
    myInnovations,
    evaluations,
    programs,
    milestones,
    partnerships,
    resources,
    allUsers,
    hasLiveDatabaseRecords,
    loadingData,
  };

  return (
    <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>
  );
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error('usePlatform must be used within a PlatformProvider');
  }
  return ctx;
}
