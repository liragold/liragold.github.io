import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from './lib/firebase';
import {
  AppTab,
  CartItem,
  CommissionLog,
  FranchiseApplication,
  FranchiseHub,
  FranchiseTier,
  JewelleryProduct,
  KycRecord,
  KycStatus,
  OrderRecord,
  OrderStatus,
  PlanLang,
  TeamNode,
  UserProfile,
} from './types';
import {
  DAILY_CAP_PCT,
  DEFAULT_FRANCHISE_HUBS,
  DIRECT_BONUS_PCT,
  MATCHING_PCT,
  MAX_LEVELS,
  computeProductPrice,
  findNextAutoPlacement,
} from './data/catalog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreView } from './components/StoreView';
import { PlanView } from './components/PlanView';
import { TeamView } from './components/TeamView';
import { FranchiseView } from './components/FranchiseView';
import { AccountView } from './components/AccountView';
import { ProductDetailDrawer } from './components/ProductDetailDrawer';
import { CartDrawer } from './components/CartDrawer';
import { OfflineBanner, PWAInstallButton } from './components/PWAInstallButton';

function generatePartnerId(uid: string): string {
  const clean = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);
  return `SK-${clean || '1001'}`;
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function LiraGoldApp() {
  const [activeTab, setActiveTab] = useState<AppTab>('store');
  const [planLang, setPlanLang] = useState<PlanLang>('hinglish');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [hubs, setHubs] = useState<FranchiseHub[]>(DEFAULT_FRANCHISE_HUBS);
  const [selectedHubId, setSelectedHubId] = useState(DEFAULT_FRANCHISE_HUBS[0].hubId);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [teamNodes, setTeamNodes] = useState<TeamNode[]>([]);
  const [commissionLogs, setCommissionLogs] = useState<CommissionLog[]>([]);
  const [applications, setApplications] = useState<FranchiseApplication[]>([]);
  const [userKyc, setUserKyc] = useState<KycRecord | null>(null);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [allKycRecords, setAllKycRecords] = useState<KycRecord[]>([]);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<JewelleryProduct | null>(null);
  const [toast, setToast] = useState('');

  const isAdmin = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  // Load public franchise hubs once on mount
  useEffect(() => {
    let cancelled = false;
    async function loadHubs() {
      try {
        const snap = await getDocs(query(collection(db, 'franchises'), limit(50)));
        if (!cancelled && !snap.empty) {
          const loaded = snap.docs.map((d) => d.data() as FranchiseHub);
          setHubs(loaded);
          setSelectedHubId((prev) =>
            loaded.some((h) => h.hubId === prev) ? prev : loaded[0].hubId
          );
        }
      } catch {
        // Fallback smoothly to bundled reference hubs before admin sync
      }
    }
    loadHubs();
    return () => {
      cancelled = true;
    };
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Fetch user profile and scoped records after auth
  useEffect(() => {
    if (!authReady || !user) {
      setUserProfile(null);
      setOrders([]);
      setTeamNodes([]);
      setCommissionLogs([]);
      setApplications([]);
      setUserKyc(null);
      setAllUsers([]);
      setAllKycRecords([]);
      return;
    }

    const uid = user.uid;
    const verifiedAdmin = user.email === ADMIN_EMAIL && user.emailVerified;
    let cancelled = false;

    async function loadUserData() {
      // 1. User profile
      const profileRef = doc(db, 'users', uid);
      try {
        const profileSnap = await getDoc(profileRef);
        if (profileSnap.exists()) {
          const data = profileSnap.data() as UserProfile;
          if (!cancelled) {
            setUserProfile(data);
            if (data.selectedHubId) setSelectedHubId(data.selectedHubId);
          }
        } else if (user?.emailVerified) {
          const newProfile = {
            uid,
            partnerId: generatePartnerId(uid),
            displayName: (user.displayName || 'Lira Gold Partner').slice(0, 100),
            email: (user.email || '').slice(0, 160),
            sponsorCode: '',
            placementLeg: 'left' as const,
            selfBuyTotal: 0,
            lifetimeCap: 0,
            dailyCap: 0,
            earnedToday: 0,
            totalEarned: 0,
            leftBV: 0,
            rightBV: 0,
            carryLeftBV: 0,
            carryRightBV: 0,
            directCount: 0,
            selectedHubId: DEFAULT_FRANCHISE_HUBS[0].hubId,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(profileRef, newProfile);
          if (!cancelled) {
            setUserProfile(newProfile);
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }

      // 2. Orders
      try {
        const q = verifiedAdmin
          ? query(collection(db, 'orders'), limit(50))
          : query(collection(db, 'orders'), where('userId', '==', uid), limit(50));
        const snap = await getDocs(q);
        if (!cancelled) {
          setOrders(snap.docs.map((d) => d.data() as OrderRecord));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }

      // 3. Team Nodes
      try {
        const q = verifiedAdmin
          ? query(collection(db, 'teamNodes'), limit(100))
          : query(collection(db, 'teamNodes'), where('ownerId', '==', uid), limit(100));
        const snap = await getDocs(q);
        if (!cancelled) {
          setTeamNodes(snap.docs.map((d) => d.data() as TeamNode));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'teamNodes');
      }

      // 4. Commission Logs
      try {
        const q = verifiedAdmin
          ? query(collection(db, 'commissionLogs'), limit(100))
          : query(collection(db, 'commissionLogs'), where('ownerId', '==', uid), limit(100));
        const snap = await getDocs(q);
        if (!cancelled) {
          setCommissionLogs(snap.docs.map((d) => d.data() as CommissionLog));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'commissionLogs');
      }

      // 5. Franchise Applications
      try {
        const q = verifiedAdmin
          ? query(collection(db, 'franchiseApplications'), limit(50))
          : query(collection(db, 'franchiseApplications'), where('applicantId', '==', uid), limit(50));
        const snap = await getDocs(q);
        if (!cancelled) {
          setApplications(snap.docs.map((d) => d.data() as FranchiseApplication));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'franchiseApplications');
      }

      // 6. Current User KYC record
      try {
        const kycSnap = await getDoc(doc(db, 'kycRecords', uid));
        if (!cancelled) {
          setUserKyc(kycSnap.exists() ? (kycSnap.data() as KycRecord) : null);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `kycRecords/${uid}`);
      }

      // 7. Admin-only: All Users & All KYC Records for verification & reports
      if (verifiedAdmin) {
        try {
          const usersSnap = await getDocs(query(collection(db, 'users'), limit(100)));
          if (!cancelled) {
            setAllUsers(usersSnap.docs.map((d) => d.data() as UserProfile));
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'users');
        }
        try {
          const allKycSnap = await getDocs(query(collection(db, 'kycRecords'), limit(100)));
          if (!cancelled) {
            setAllKycRecords(allKycSnap.docs.map((d) => d.data() as KycRecord));
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'kycRecords');
        }
      } else if (!cancelled) {
        setAllUsers([]);
        setAllKycRecords([]);
      }
    }

    loadUserData();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showNotice('Signed in successfully.');
    } catch (err) {
      console.error('Sign-in error:', err);
      showNotice('Sign-in was cancelled or blocked.');
    }
  };

  const handleAdminSignIn = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user.email === ADMIN_EMAIL && cred.user.emailVerified) {
        showNotice('Admin panel unlocked.');
      } else {
        await signOut(auth);
        showNotice(`Access denied. Sign in with ${ADMIN_EMAIL} for Admin Panel.`);
      }
    } catch (err) {
      console.error('Admin sign-in error:', err);
      showNotice('Admin sign-in was cancelled or blocked.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveTab('store');
    showNotice('Signed out.');
  };

  const handleAddToBag = (product: JewelleryProduct) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showNotice(`${product.name} added to bag.`);
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleSelectHub = async (hubId: string) => {
    setSelectedHubId(hubId);
    if (user && userProfile && user.emailVerified) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          selectedHubId: hubId,
          updatedAt: serverTimestamp(),
        });
        setUserProfile((p) => (p ? { ...p, selectedHubId: hubId } : p));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
    showNotice('Delivery hub updated.');
  };

  const handlePlaceOrder = async (payload: {
    customerName: string;
    phone: string;
    address: string;
    city: string;
    pincode: string;
    hubId: string;
    paymentMethod: 'cod_hub' | 'upi_verified' | 'gateway_online';
    sponsorCode: string;
    placementLeg: 'left' | 'right';
    paymentRef?: string;
  }): Promise<OrderRecord> => {
    if (!user || !userProfile) {
      throw new Error('Please sign in first.');
    }
    const cleanUtr = (payload.paymentRef || '').trim().toUpperCase().replace(/\s+/g, '');
    if (cleanUtr && !/^[A-Z0-9-]{6,32}$/.test(cleanUtr)) {
      throw new Error('Enter a valid 6–32 character alphanumeric UTR / Reference number.');
    }
    if (cleanUtr) {
      const refSnap = await getDoc(doc(db, 'paymentRefs', cleanUtr));
      if (refSnap.exists()) {
        throw new Error('Duplicate UTR blocked: this reference number is already registered on another order.');
      }
    }
    const hub = hubs.find((h) => h.hubId === payload.hubId) || hubs[0];
    const subtotal = cart.reduce(
      (s, i) => s + computeProductPrice(i.product).preTaxPrice * i.quantity,
      0
    );
    const gstAmount = cart.reduce(
      (s, i) => s + computeProductPrice(i.product).gstAmount * i.quantity,
      0
    );
    const capAdded = cart.reduce(
      (s, i) => s + computeProductPrice(i.product).capAdded * i.quantity,
      0
    );
    const bvAdded = cart.reduce(
      (s, i) => s + computeProductPrice(i.product).bvValue * i.quantity,
      0
    );
    const deliveryFee = subtotal >= 25000 ? 0 : 250;
    const totalAmount = subtotal + gstAmount + deliveryFee;
    const orderId = makeDocId('ord');
    const orderNumber = `SK-${String(Math.floor(100000 + Math.random() * 900000))}`;
    const itemsSummary = cart
      .slice(0, 20)
      .map((i) => `${i.product.name} ×${i.quantity}`);

    const orderDoc: OrderRecord = {
      orderId,
      orderNumber,
      userId: user.uid,
      customerName: payload.customerName,
      phone: payload.phone,
      address: payload.address,
      city: payload.city,
      pincode: payload.pincode,
      hubId: hub.hubId,
      hubName: hub.name,
      paymentMethod: payload.paymentMethod,
      sponsorCode: payload.sponsorCode,
      placementLeg: payload.placementLeg,
      subtotal,
      gstAmount,
      deliveryFee,
      totalAmount,
      capAdded,
      bvAdded,
      itemsSummary,
      status: 'confirmed',
      deliveryCode: '',
      deliveryVerified: false,
      paymentRef: cleanUtr,
      paymentVerified: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const nextSelfBuy = userProfile.selfBuyTotal + subtotal;
    const nextLifetimeCap = userProfile.lifetimeCap + capAdded; // +2× Making Charge
    const nextDailyCap = Math.round(nextLifetimeCap * DAILY_CAP_PCT);

    const logId = makeDocId('log');
    const logDoc: CommissionLog = {
      logId,
      ownerId: user.uid,
      type: 'self_cap',
      note: `Order ${orderNumber}: +${capAdded} Life Cap (2× Making), +${bvAdded} Making BV`,
      rawAmount: bvAdded,
      capApplied: nextDailyCap,
      paidAmount: 0,
      carryForwardBV: 0,
      createdAt: serverTimestamp(),
    };

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'orders', orderId), orderDoc);
      if (cleanUtr) {
        batch.set(doc(db, 'paymentRefs', cleanUtr), {
          ownerId: user.uid,
          orderId,
          createdAt: serverTimestamp(),
        });
      }
      batch.update(doc(db, 'users', user.uid), {
        selfBuyTotal: nextSelfBuy,
        lifetimeCap: nextLifetimeCap,
        dailyCap: nextDailyCap,
        sponsorCode: payload.sponsorCode,
        placementLeg: payload.placementLeg,
        selectedHubId: hub.hubId,
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'commissionLogs', logId), logDoc);
      await batch.commit();

      setOrders((prev) => [orderDoc, ...prev]);
      setCommissionLogs((prev) => [logDoc, ...prev]);
      setUserProfile((prev) =>
        prev
          ? {
              ...prev,
              selfBuyTotal: nextSelfBuy,
              lifetimeCap: nextLifetimeCap,
              dailyCap: nextDailyCap,
              sponsorCode: payload.sponsorCode,
              placementLeg: payload.placementLeg,
              selectedHubId: hub.hubId,
            }
          : prev
      );
      setCart([]);
      return orderDoc;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
    }
  };

  const handleAddPartner = async (payload: {
    partnerName: string;
    orderValue: number;
    isDirect: boolean;
  }) => {
    if (!user || !userProfile) {
      throw new Error('Please sign in first.');
    }

    // Automatic Top-to-Bottom, Left-to-Right team matching placement (BFS spillover)
    const chronological = [...teamNodes].sort((a, b) => a.nodeId.localeCompare(b.nodeId));
    const slot = findNextAutoPlacement(chronological, userProfile.partnerId);

    const nodeId = makeDocId('node');
    const partnerCode = `SK-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const nodeDoc: TeamNode = {
      nodeId,
      ownerId: user.uid,
      partnerName: payload.partnerName,
      partnerCode,
      parentCode: slot.parentCode,
      leg: slot.leg,
      depth: slot.depth,
      orderValue: payload.orderValue,
      bvValue: payload.orderValue,
      createdAt: serverTimestamp(),
    };

    const nextLeftBV = userProfile.leftBV + (slot.rootLeg === 'left' ? payload.orderValue : 0);
    const nextRightBV = userProfile.rightBV + (slot.rootLeg === 'right' ? payload.orderValue : 0);
    const nextDirectCount = userProfile.directCount + (payload.isDirect ? 1 : 0);

    // Sigma Six income logic: ONLY Direct 5% + Team Matching 5% (tracked up to MAX_LEVELS = 20).
    // NO separate 12% level pool.
    const within20Levels = slot.depth <= MAX_LEVELS;
    const prevMatched = Math.min(userProfile.leftBV, userProfile.rightBV);
    const newMatched = Math.min(nextLeftBV, nextRightBV);
    const deltaMatched = within20Levels ? Math.max(0, newMatched - prevMatched) : 0;
    const carryLeftBV = Math.max(0, nextLeftBV - newMatched);
    const carryRightBV = Math.max(0, nextRightBV - newMatched);

    const matchingRaw = Math.round(deltaMatched * MATCHING_PCT);
    const directRaw = payload.isDirect ? Math.round(payload.orderValue * DIRECT_BONUS_PCT) : 0;

    // Enforce active 10% daily & 100% lifetime caps; excess matching bonus is flushed (not banked).
    const totalRaw = matchingRaw + directRaw;
    const remainingDaily = Math.max(0, userProfile.dailyCap - userProfile.earnedToday);
    const remainingLife = Math.max(0, userProfile.lifetimeCap - userProfile.totalEarned);
    const capCeiling = Math.min(remainingDaily, remainingLife);
    const paidAmount = Math.min(totalRaw, capCeiling);
    const overflowFlushed = Math.max(0, totalRaw - paidAmount);

    const nextEarnedToday = userProfile.earnedToday + paidAmount;
    const nextTotalEarned = userProfile.totalEarned + paidAmount;

    const logId = makeDocId('log');
    const logType: CommissionLog['type'] = directRaw > 0 ? 'direct' : 'matching';
    const noteText = `${payload.partnerName} (Auto ${slot.leg.toUpperCase()} L${slot.depth}) · Direct 5%: ${directRaw} / Match 5%: ${matchingRaw} / Flush: ${overflowFlushed}`;
    const logDoc: CommissionLog = {
      logId,
      ownerId: user.uid,
      type: logType,
      note: noteText.slice(0, 200),
      rawAmount: totalRaw,
      capApplied: userProfile.dailyCap,
      paidAmount,
      carryForwardBV: Math.max(carryLeftBV, carryRightBV),
      createdAt: serverTimestamp(),
    };

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'teamNodes', nodeId), nodeDoc);
      batch.update(doc(db, 'users', user.uid), {
        leftBV: nextLeftBV,
        rightBV: nextRightBV,
        carryLeftBV,
        carryRightBV,
        directCount: nextDirectCount,
        earnedToday: nextEarnedToday,
        totalEarned: nextTotalEarned,
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'commissionLogs', logId), logDoc);
      await batch.commit();

      setTeamNodes((prev) => [nodeDoc, ...prev]);
      setCommissionLogs((prev) => [logDoc, ...prev]);
      setUserProfile((prev) =>
        prev
          ? {
              ...prev,
              leftBV: nextLeftBV,
              rightBV: nextRightBV,
              carryLeftBV,
              carryRightBV,
              directCount: nextDirectCount,
              earnedToday: nextEarnedToday,
              totalEarned: nextTotalEarned,
            }
          : prev
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `teamNodes/${nodeId}`);
    }
  };

  const handleSubmitFranchiseApp = async (payload: {
    applicantName: string;
    phone: string;
    email: string;
    city: string;
    state: string;
    pincode: string;
    tier: FranchiseTier;
    investmentReady: number;
    notes: string;
  }) => {
    if (!user) throw new Error('Please sign in first.');
    const appId = makeDocId('fapp');
    const appDoc: FranchiseApplication = {
      appId,
      applicantId: user.uid,
      ...payload,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'franchiseApplications', appId), appDoc);
      setApplications((prev) => [appDoc, ...prev]);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `franchiseApplications/${appId}`);
    }
  };

  const handleSeedHubs = async () => {
    if (!isAdmin) return;
    try {
      const batch = writeBatch(db);
      for (const hub of DEFAULT_FRANCHISE_HUBS) {
        batch.set(doc(db, 'franchises', hub.hubId), hub);
      }
      await batch.commit();
      setHubs(DEFAULT_FRANCHISE_HUBS);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'franchises');
    }
  };

  const handleGenerateDeliveryCode = async (orderId: string): Promise<string> => {
    if (!user) throw new Error('Please sign in first.');
    const code = String(Math.floor(100000 + Math.random() * 900000));
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'ready_pickup',
        deliveryCode: code,
        deliveryVerified: false,
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === orderId
            ? { ...o, status: 'ready_pickup', deliveryCode: code, deliveryVerified: false }
            : o
        )
      );
      return code;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleVerifyDeliveryCode = async (orderId: string, enteredCode: string) => {
    if (!user) throw new Error('Please sign in first.');
    const target = orders.find((o) => o.orderId === orderId);
    if (!target || !target.deliveryCode) {
      throw new Error('Generate a delivery code first.');
    }
    if (target.deliveryCode !== enteredCode.trim()) {
      throw new Error('Invalid delivery code. Check the 6-digit code shown on the user Account panel.');
    }
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'delivered',
        deliveryVerified: true,
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === orderId
            ? { ...o, status: 'delivered', deliveryVerified: true }
            : o
        )
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleSubmitPaymentRef = async (orderId: string, rawUtr: string) => {
    if (!user) throw new Error('Please sign in first.');
    const cleanUtr = rawUtr.trim().toUpperCase().replace(/\s+/g, '');
    if (!/^[A-Z0-9-]{6,32}$/.test(cleanUtr)) {
      throw new Error('Enter a valid 6–32 character alphanumeric UTR / Reference number (IMPS/NEFT/RTGS/UPI).');
    }
    const existingRef = await getDoc(doc(db, 'paymentRefs', cleanUtr));
    if (existingRef.exists()) {
      throw new Error('Duplicate UTR blocked: this reference number has already been submitted on an order.');
    }
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'paymentRefs', cleanUtr), {
        ownerId: user.uid,
        orderId,
        createdAt: serverTimestamp(),
      });
      batch.update(doc(db, 'orders', orderId), {
        paymentRef: cleanUtr,
        paymentVerified: false,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === orderId ? { ...o, paymentRef: cleanUtr, paymentVerified: false } : o
        )
      );
      showNotice(`UTR ${cleanUtr} submitted for admin verification.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
    }
  };

  const handleVerifyPaymentRef = async (orderId: string) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        paymentVerified: true,
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, paymentVerified: true } : o))
      );
      showNotice('Payment verified against bank statement.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleSubmitKyc = async (payload: {
    fullName: string;
    phone: string;
    panNumber: string;
    aadhaarLast4: string;
    bankAccount: string;
    ifscCode: string;
    upiId: string;
    city: string;
  }) => {
    if (!user || !userProfile) throw new Error('Please sign in first.');
    const pan = payload.panNumber.trim().toUpperCase();
    const aadhaar4 = payload.aadhaarLast4.replace(/\D/g, '').slice(0, 4);
    const ifsc = payload.ifscCode.trim().toUpperCase();
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan)) {
      throw new Error('Enter a valid 10-character PAN number (e.g. ABCDE1234F).');
    }
    if (!/^[0-9]{4}$/.test(aadhaar4)) {
      throw new Error('Enter only the last 4 digits of your Aadhaar card.');
    }
    if (ifsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) {
      throw new Error('Enter a valid 11-character IFSC code (e.g. HDFC0001234).');
    }
    const kycRef = doc(db, 'kycRecords', user.uid);
    const docData: KycRecord = {
      uid: user.uid,
      partnerId: userProfile.partnerId,
      fullName: payload.fullName.trim().slice(0, 100),
      email: (user.email || '').slice(0, 160),
      phone: payload.phone.trim().slice(0, 20),
      panNumber: pan,
      aadhaarLast4: aadhaar4,
      bankAccount: payload.bankAccount.trim().slice(0, 24),
      ifscCode: ifsc,
      upiId: payload.upiId.trim().slice(0, 80),
      city: payload.city.trim().slice(0, 80),
      status: 'pending',
      adminNote: '',
      createdAt: userKyc?.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      if (userKyc) {
        await updateDoc(kycRef, {
          fullName: docData.fullName,
          phone: docData.phone,
          panNumber: docData.panNumber,
          aadhaarLast4: docData.aadhaarLast4,
          bankAccount: docData.bankAccount,
          ifscCode: docData.ifscCode,
          upiId: docData.upiId,
          city: docData.city,
          status: 'pending',
          adminNote: '',
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(kycRef, {
          ...docData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setUserKyc(docData);
      setAllKycRecords((prev) => {
        const exists = prev.some((k) => k.uid === docData.uid);
        return exists ? prev.map((k) => (k.uid === docData.uid ? docData : k)) : [docData, ...prev];
      });
      showNotice('KYC submitted for Admin verification.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `kycRecords/${user.uid}`);
    }
  };

  const handleVerifyKyc = async (uid: string, status: KycStatus, adminNote: string) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'kycRecords', uid), {
        status,
        adminNote: adminNote.trim().slice(0, 240),
        updatedAt: serverTimestamp(),
      });
      setAllKycRecords((prev) =>
        prev.map((k) => (k.uid === uid ? { ...k, status, adminNote: adminNote.trim() } : k))
      );
      if (user && uid === user.uid) {
        setUserKyc((prev) => (prev ? { ...prev, status, adminNote: adminNote.trim() } : prev));
      }
      showNotice(`User KYC marked ${status}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `kycRecords/${uid}`);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status } : o))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleUpdateApplicationStatus = async (
    appId: string,
    status: 'reviewing' | 'approved' | 'rejected'
  ) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'franchiseApplications', appId), {
        status,
        updatedAt: serverTimestamp(),
      });
      setApplications((prev) =>
        prev.map((a) => (a.appId === appId ? { ...a, status } : a))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `franchiseApplications/${appId}`);
    }
  };

  const totalCartItems = cart.reduce((s, i) => s + i.quantity, 0);
  const selectedHub = hubs.find((h) => h.hubId === selectedHubId) || hubs[0] || null;

  const isSignedIn = Boolean(user);

  // Redirect Plan & Team tabs back to Store if user signs out
  useEffect(() => {
    if (authReady && !user && (activeTab === 'plan' || activeTab === 'team')) {
      setActiveTab('store');
    }
  }, [authReady, user, activeTab]);

  const navItems: { key: AppTab; label: string }[] = isSignedIn
    ? [
        { key: 'store', label: 'Store' },
        { key: 'plan', label: 'Plan' },
        { key: 'team', label: 'Team' },
        { key: 'franchise', label: 'Franchise' },
        { key: 'account', label: 'Account' },
      ]
    : [
        { key: 'store', label: 'Store' },
        { key: 'franchise', label: 'Franchise' },
        { key: 'account', label: 'Sign In' },
      ];

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4] text-[#1c1a17]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#faf8f4]/95 backdrop-blur-sm border-b border-[#e4ddd0]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-2xl font-semibold tracking-tight text-[#1c1a17] whitespace-nowrap shrink-0"
          >
            Lira Gold
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5c564b]">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => {
                  setActiveTab(item.key);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 cursor-pointer ${
                  activeTab === item.key
                    ? 'text-[#1c1a17] border-b border-[#8c661c]'
                    : 'hover:text-[#1c1a17]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton variant="header" />
            <button
              onClick={() => setCartOpen(true)}
              className="px-4 py-2 text-xs font-medium bg-[#1c1a17] text-white hover:bg-[#35312b] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              Bag ({totalCartItems})
            </button>
          </div>
        </div>

        {/* Compact mobile navigation row */}
        <nav className="flex md:hidden items-center justify-between px-4 py-2 border-t border-[#e4ddd0] overflow-x-auto gap-4 text-xs font-medium text-[#5c564b]">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => {
                setActiveTab(item.key);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`whitespace-nowrap shrink-0 pb-0.5 cursor-pointer ${
                activeTab === item.key
                  ? 'text-[#1c1a17] border-b border-[#8c661c]'
                  : 'hover:text-[#1c1a17]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        {activeTab === 'store' && (
          <StoreView
            onOpenProduct={setActiveProduct}
            onAddToBag={handleAddToBag}
            onNavigateFranchise={() => {
              setActiveTab('franchise');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
        {activeTab === 'plan' && isSignedIn && (
          <PlanView
            lang={planLang}
            onLangChange={setPlanLang}
            onNavigateStore={() => {
              setActiveTab('store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateTeam={() => {
              setActiveTab('team');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
        {activeTab === 'team' && isSignedIn && (
          <TeamView
            isSignedIn={Boolean(user)}
            userProfile={userProfile}
            teamNodes={teamNodes}
            commissionLogs={commissionLogs}
            onSignIn={handleSignIn}
            onAddPartner={handleAddPartner}
            onNavigateStore={() => {
              setActiveTab('store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
        {activeTab === 'franchise' && (
          <FranchiseView
            hubs={hubs}
            selectedHubId={selectedHubId}
            onSelectHub={handleSelectHub}
            isSignedIn={Boolean(user)}
            userProfile={userProfile}
            orders={orders}
            onSignIn={handleSignIn}
            onGenerateDeliveryCode={handleGenerateDeliveryCode}
            onVerifyDeliveryCode={handleVerifyDeliveryCode}
            onSubmitApplication={handleSubmitFranchiseApp}
          />
        )}
        {activeTab === 'account' && (
          <AccountView
            isSignedIn={Boolean(user)}
            isAdmin={isAdmin}
            userProfile={userProfile}
            userKyc={userKyc}
            allUsers={allUsers}
            allKycRecords={allKycRecords}
            orders={orders}
            applications={applications}
            onSignIn={handleSignIn}
            onAdminSignIn={handleAdminSignIn}
            onSignOut={handleSignOut}
            onSeedHubs={handleSeedHubs}
            onSubmitKyc={handleSubmitKyc}
            onVerifyKyc={handleVerifyKyc}
            onSubmitPaymentRef={handleSubmitPaymentRef}
            onVerifyPaymentRef={handleVerifyPaymentRef}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onUpdateApplicationStatus={handleUpdateApplicationStatus}
          />
        )}
      </main>

      <footer className="border-t border-[#e4ddd0] bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5c564b]">
          <div>
            <span className="font-display text-lg font-semibold text-[#1c1a17]">Lira Gold</span>
            <span className="ml-3">BIS Hallmarked Gold &amp; 925 Sterling Silver</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button onClick={() => setActiveTab('store')} className="hover:text-[#1c1a17] cursor-pointer">
              Store
            </button>
            {isSignedIn && (
              <button onClick={() => setActiveTab('plan')} className="hover:text-[#1c1a17] cursor-pointer">
                Team Matching Plan
              </button>
            )}
            <button onClick={() => setActiveTab('franchise')} className="hover:text-[#1c1a17] cursor-pointer">
              Franchise Hubs
            </button>
            <PWAInstallButton variant="footer" />
            <span>© 2026 Lira Gold</span>
          </div>
        </div>
      </footer>

      <ProductDetailDrawer
        product={activeProduct}
        selectedHub={selectedHub}
        isSignedIn={isSignedIn}
        onClose={() => setActiveProduct(null)}
        onAddToBag={handleAddToBag}
        onChangeHub={() => {
          setActiveProduct(null);
          setActiveTab('franchise');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        hubs={hubs}
        selectedHubId={selectedHubId}
        onSelectHub={handleSelectHub}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        isSignedIn={Boolean(user)}
        userProfile={userProfile}
        onSignIn={handleSignIn}
        onPlaceOrder={handlePlaceOrder}
        onViewOrders={() => {
          setActiveTab('account');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <OfflineBanner />
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#1c1a17] text-[#faf8f4] text-xs px-4 py-2.5 shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LiraGoldApp />
    </ErrorBoundary>
  );
}
